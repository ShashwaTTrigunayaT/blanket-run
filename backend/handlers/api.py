import json
import os
import uuid
from datetime import datetime, timezone
import boto3
from boto3.dynamodb.conditions import Key
from botocore.exceptions import ClientError
from shared.auth import (
    authorize_action,
    decode_jwt_payload,
    error_response,
    get_header,
    is_coordinator_authorized,
    json_response,
    require_coordinator,
)
from shared.db import log_update, now_epoch, now_iso, seed_demo_data, table, to_decimal
from shared.geo import haversine_m
from planner.solver import trigger_replan
from handlers.pickups import cancel_pickup_atomic, claim_pickup, join_pickup, transition_pickup


def _parse_body(event: dict) -> dict:
    raw = event.get("body") or ""
    if not raw:
        return {}
    if isinstance(raw, dict):
        return raw
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        return {}


def _iso_to_epoch(iso_str: str | None) -> int | None:
    if not iso_str:
        return None
    s = iso_str.strip()
    if s.endswith("Z"):
        s = s[:-1] + "+00:00"
    return int(datetime.fromisoformat(s).timestamp())


def _upsert_stock(site_id: str, item_type: str, delta: int, expires_at_epoch: int | None, actor: str) -> dict:
    ts = now_iso()
    if item_type == "food":
        batch = datetime.now(timezone.utc).strftime("%Y%m%dT%H%MZ") + "_" + uuid.uuid4().hex[:4]
        stock_key = f"food#{batch}"
    else:
        stock_key = f"{item_type}#default"

    tbl = table("STOCK_TABLE")
    existing = tbl.get_item(Key={"siteId": site_id, "stockKey": stock_key}).get("Item")
    new_avail = (int(existing["available"]) if existing else 0) + int(delta)
    if new_avail < 0:
        raise ValueError("Resulting stock cannot be negative")

    item = {
        "siteId": site_id,
        "stockKey": stock_key,
        "itemType": item_type,
        "available": new_avail,
        "expiresAtEpoch": expires_at_epoch,
        "updatedAt": ts,
    }
    tbl.put_item(Item=item)
    log_update(actor, "APPROVE_DRAFT", f"{actor} updated stock at {site_id}: {item_type} ({delta:+d})")
    return item


def _upsert_need(site_id: str, item_type: str, target_group: str, qty: int, change: str, urgency: int, note: str | None, actor: str) -> tuple[dict, int]:
    ts = now_iso()
    epoch_now = now_epoch()
    need_key = f"{item_type}#{target_group}"
    tbl = table("NEEDS_TABLE")
    existing = tbl.get_item(Key={"siteId": site_id, "needKey": need_key}).get("Item")

    claimed_items = [
        p for p in table("PICKUPS_TABLE").scan().get("Items", [])
        if p.get("toSiteId") == site_id and p.get("needKey") == need_key and p.get("status") in ("claimed", "collected")
    ]
    already_claimed = sum(int(p["qty"]) for p in claimed_items)

    overclaimed_qty = 0
    if change == "replace":
        if qty < already_claimed:
            outstanding = 0
            overclaimed_qty = already_claimed - qty
            log_update(actor, "OVERCLAIM", f"Overclaim alert at {site_id} ({need_key}): total reduced to {qty} < {already_claimed} claimed")
        else:
            outstanding = qty - already_claimed
    else:
        outstanding = (int(existing["outstanding"]) if existing else 0) + int(qty)

    unmet_since = existing.get("unmetSinceEpoch") if existing else None
    if outstanding > 0 and not unmet_since:
        unmet_since = epoch_now
    elif outstanding == 0:
        unmet_since = None

    item = {
        "siteId": site_id,
        "needKey": need_key,
        "itemType": item_type,
        "targetGroup": target_group,
        "outstanding": outstanding,
        "urgency": int(urgency),
        "unmetSinceEpoch": unmet_since,
        "overclaimedQty": overclaimed_qty,
        "note": note,
        "updatedAt": ts,
    }
    tbl.put_item(Item=item)
    return item, overclaimed_qty


def lambda_handler(event: dict, context=None) -> dict:
    rc = event.get("requestContext") or {}
    http = rc.get("http") or {}
    method = (http.get("method") or event.get("httpMethod") or "GET").upper()
    path = (http.get("path") or event.get("path") or "/").rstrip("/") or "/"
    qs = event.get("queryStringParameters") or {}
    body = _parse_body(event)
    actor = get_header(event, "X-User-Name") or body.get("volunteer") or body.get("reportedBy") or "coordinator"

    if method == "OPTIONS":
        return json_response(200, {"ok": True})

    # --- AUTH (LEVEL 9: Cognito + Access Code Fallback) ---
    if method == "POST" and path in ("/auth/verify", "/auth/login"):
        email = (body.get("email") or "").strip()
        password = body.get("password") or ""
        client_id = os.environ.get("COGNITO_CLIENT_ID", "").strip()
        if email and password and client_id:
            try:
                cognito = boto3.client("cognito-idp")
                resp = cognito.initiate_auth(
                    ClientId=client_id,
                    AuthFlow="USER_PASSWORD_AUTH",
                    AuthParameters={"USERNAME": email, "PASSWORD": password},
                )
                auth_res = resp.get("AuthenticationResult") or {}
                access_token = auth_res.get("AccessToken", "")
                id_token = auth_res.get("IdToken", "")
                claims = decode_jwt_payload(id_token or access_token)
                groups = claims.get("cognito:groups") or []
                role = next((g for g in ("coordinator", "volunteer", "shelter") if g in groups), "volunteer")
                display_name = claims.get("name") or body.get("name") or email.split("@")[0]
                return json_response(200, {
                    "ok": True,
                    "role": role,
                    "name": display_name,
                    "email": email,
                    "token": access_token,
                    "idToken": id_token,
                    "refreshToken": auth_res.get("RefreshToken", ""),
                })
            except ClientError as exc:
                msg = exc.response.get("Error", {}).get("Message", "Invalid email or password")
                return error_response(401, "UNAUTHORIZED", msg)

        role = (body.get("role") or "volunteer").lower()
        if role not in ("coordinator", "volunteer", "shelter"):
            role = "volunteer"
        name = (body.get("name") or "").strip() or "Volunteer"
        if role == "coordinator" and not is_coordinator_authorized(event, body):
            return error_response(401, "UNAUTHORIZED", "Invalid coordinator access code")
        return json_response(200, {"ok": True, "role": role, "name": name})

    if method == "POST" and path == "/auth/register":
        email = (body.get("email") or "").strip()
        password = body.get("password") or ""
        name = (body.get("name") or "").strip() or (email.split("@")[0] if email else "Volunteer")
        role = (body.get("role") or "volunteer").lower()
        if role not in ("coordinator", "volunteer", "shelter"):
            role = "volunteer"
        if role == "coordinator" and not is_coordinator_authorized(event, body):
            return error_response(401, "UNAUTHORIZED", "Coordinator access code required to register as coordinator")
        client_id = os.environ.get("COGNITO_CLIENT_ID", "").strip()
        pool_id = os.environ.get("COGNITO_USER_POOL_ID", "").strip()
        if not client_id or not pool_id:
            return error_response(503, "COGNITO_NOT_CONFIGURED", "Cognito User Pool is not configured")
        if not email or not password:
            return error_response(400, "BAD_REQUEST", "Email and password are required")
        try:
            cognito = boto3.client("cognito-idp")
            cognito.sign_up(
                ClientId=client_id,
                Username=email,
                Password=password,
                UserAttributes=[
                    {"Name": "email", "Value": email},
                    {"Name": "name", "Value": name},
                ],
            )
            cognito.admin_confirm_sign_up(UserPoolId=pool_id, Username=email)
            cognito.admin_add_user_to_group(UserPoolId=pool_id, Username=email, GroupName=role)
            return json_response(201, {"ok": True, "email": email, "name": name, "role": role})
        except ClientError as exc:
            msg = exc.response.get("Error", {}).get("Message", "Registration failed")
            return error_response(400, "REGISTRATION_FAILED", msg)

    # --- TONIGHT ---
    if method == "GET" and path == "/tonight":
        state = table("PLANNER_STATE_TABLE").get_item(Key={"stateId": "PLANNER_LOCK"}).get("Item") or {}
        pickups = table("PICKUPS_TABLE").scan().get("Items", [])
        if qs.get("itemType"):
            pickups = [p for p in pickups if p.get("itemType") == qs["itemType"]]
        if qs.get("targetGroup"):
            pickups = [p for p in pickups if p.get("targetGroup") == qs["targetGroup"]]
        needs = table("NEEDS_TABLE").scan().get("Items", [])
        overclaimed = [n for n in needs if int(n.get("overclaimedQty", 0)) > 0]
        return json_response(200, {
            "planVersion": int(state.get("planVersion", 0)),
            "summary": {
                "available": int(state.get("availableTotal", 0)),
                "needed": int(state.get("neededTotal", 0)),
                "unmet": int(state.get("unmetTotal", 0)),
            },
            "pickups": pickups,
            "overclaimedAlerts": overclaimed,
        })

    # --- SITES ---
    if path == "/sites":
        if method == "GET":
            sites = table("SITES_TABLE").scan().get("Items", [])
            if qs.get("type"):
                sites = [s for s in sites if s.get("type") == qs["type"]]
            return json_response(200, {"sites": sites})
        if method == "POST":
            if err := authorize_action(event, "manage_needs", body=body):
                return err
            name = (body.get("name") or "").strip()
            if not name:
                return error_response(400, "VALIDATION_ERROR", "name is required")
            site = {
                "siteId": body.get("siteId") or f"site_{uuid.uuid4().hex[:8]}",
                "type": body.get("type") or "spot",
                "name": name,
                "landmark": body.get("landmark") or "",
                "contactName": body.get("contactName") or "",
                "contactPhone": body.get("contactPhone") or "",
                "lat": to_decimal(float(body.get("lat", 21.25))),
                "lng": to_decimal(float(body.get("lng", 81.62))),
                "active": True,
                "createdAt": now_iso(),
            }
            table("SITES_TABLE").put_item(Item=site)
            return json_response(201, {"site": site})

    # --- STOCK PHOTO COUNT (LEVEL 12: S3 + Bedrock Vision) ---
    if method == "POST" and path == "/stock/photo-upload-url":
        if err := authorize_action(event, "manage_stock", body=body):
            return err
        bucket = os.environ.get("VOICE_BUCKET", "")
        if not bucket:
            return error_response(503, "S3_NOT_CONFIGURED", "Media bucket not configured")
        ext = (body.get("ext") or "jpg").lstrip(".").lower()
        if ext not in ("jpg", "jpeg", "png", "webp"):
            ext = "jpg"
        s3_key = f"stock-photos/{uuid.uuid4().hex[:12]}.{ext}"
        content_type = "image/png" if ext == "png" else ("image/webp" if ext == "webp" else "image/jpeg")
        s3 = boto3.client("s3")
        url = s3.generate_presigned_url(
            "put_object",
            Params={"Bucket": bucket, "Key": s3_key, "ContentType": content_type},
            ExpiresIn=300,
        )
        return json_response(200, {"uploadUrl": url, "s3Key": s3_key, "contentType": content_type})

    if method == "POST" and path == "/stock/photo-count":
        if err := authorize_action(event, "manage_stock", body=body):
            return err
        s3_key = body.get("s3Key") or ""
        site_id = body.get("siteId") or "site_nss_store"
        bucket = os.environ.get("VOICE_BUCKET", "")
        if not s3_key or not bucket:
            return error_response(400, "VALIDATION_ERROR", "s3Key and VOICE_BUCKET required")
        s3 = boto3.client("s3")
        obj = s3.get_object(Bucket=bucket, Key=s3_key)
        img_bytes = obj["Body"].read()
        img_fmt = "png" if s3_key.lower().endswith(".png") else ("webp" if s3_key.lower().endswith(".webp") else "jpeg")
        model_id = os.environ.get("BEDROCK_MODEL_ID", "amazon.nova-lite-v1:0")
        parsed = {"intent": "stock_offer", "itemType": "blanket", "qty": 1, "siteId": site_id, "notes": ""}
        try:
            bedrock = boto3.client("bedrock-runtime")
            resp = bedrock.converse(
                modelId=model_id,
                messages=[{
                    "role": "user",
                    "content": [
                        {"image": {"format": img_fmt, "source": {"bytes": img_bytes}}},
                        {"text": "Count the relief items in this donation pile photo. Reply ONLY with JSON: {\"itemType\": \"blanket\"|\"jacket\"|\"food\", \"qty\": <integer>, \"notes\": \"<short description>\"}."},
                    ],
                }],
            )
            txt = resp["output"]["message"]["content"][0]["text"]
            start, end = txt.find("{"), txt.rfind("}") + 1
            if start >= 0 and end > start:
                data = json.loads(txt[start:end])
                if data.get("itemType") in ("blanket", "jacket", "food"):
                    parsed["itemType"] = data["itemType"]
                if isinstance(data.get("qty"), (int, float)) and int(data["qty"]) > 0:
                    parsed["qty"] = int(data["qty"])
                parsed["notes"] = str(data.get("notes") or "")
        except Exception as exc:
            parsed["notes"] = f"Fallback estimate ({exc})"

        draft_id = f"drf_{uuid.uuid4().hex[:8]}"
        draft = {
            "draftId": draft_id,
            "rawText": f"[Photo] {s3_key}: {parsed.get('notes', '')}",
            "language": "photo",
            "source": "photo",
            "s3Key": s3_key,
            "parsed": parsed,
            "status": "pending",
            "createdAt": now_iso(),
        }
        table("DRAFTS_TABLE").put_item(Item=draft)
        return json_response(201, {"draft": draft})

    # --- STOCK ---
    if path == "/stock":
        if method == "GET":
            items = table("STOCK_TABLE").scan().get("Items", [])
            if qs.get("siteId"):
                items = [i for i in items if i.get("siteId") == qs["siteId"]]
            epoch_now = now_epoch()
            for it in items:
                exp = it.get("expiresAtEpoch")
                it["isExpired"] = bool(it.get("itemType") == "food" and exp is not None and int(exp) <= epoch_now + 3600)
            return json_response(200, {"stock": items})
        if method == "POST":
            if err := authorize_action(event, "manage_stock", body=body):
                return err
            site_id = body.get("siteId")
            item_type = body.get("itemType")
            delta = int(body.get("delta", 0))
            if not site_id or item_type not in ("blanket", "jacket", "food"):
                return error_response(400, "VALIDATION_ERROR", "siteId and valid itemType required")
            exp_epoch = _iso_to_epoch(body.get("expiresAt"))
            if item_type == "food" and exp_epoch is None:
                exp_epoch = now_epoch() + int(body.get("expiresInHours", 6)) * 3600
            try:
                item = _upsert_stock(site_id, item_type, delta, exp_epoch, actor)
            except ValueError as e:
                return error_response(400, "VALIDATION_ERROR", str(e))
            trigger_replan(actor)
            return json_response(200, {"stock": item, "replanTriggered": True})

    # --- NEEDS ---
    if path == "/needs":
        if method == "GET":
            items = table("NEEDS_TABLE").scan().get("Items", [])
            if qs.get("targetGroup"):
                items = [i for i in items if i.get("targetGroup") == qs["targetGroup"]]
            if qs.get("urgency"):
                items = [i for i in items if int(i.get("urgency", 0)) == int(qs["urgency"])]
            return json_response(200, {"needs": items})
        if method == "POST":
            if err := authorize_action(event, "manage_needs", body=body):
                return err
            site_id = body.get("siteId")
            item_type = body.get("itemType")
            target_group = body.get("targetGroup", "people")
            qty = int(body.get("qty", 0))
            change = body.get("change", "add")
            urgency = int(body.get("urgency", 2))
            if not site_id or item_type not in ("blanket", "jacket", "food") or qty < 0:
                return error_response(400, "VALIDATION_ERROR", "Invalid need payload")
            item, overclaimed = _upsert_need(site_id, item_type, target_group, qty, change, urgency, body.get("note"), actor)
            trigger_replan(actor)
            return json_response(200, {"need": item, "overclaimedQty": overclaimed, "replanTriggered": True})

    # --- PICKUPS ---
    # --- PICKUP HINDI AUDIO CONFIRMATION (LEVEL 13: Amazon Polly) ---
    if method == "GET" and path.startswith("/pickups/") and path.endswith("/confirmation-audio"):
        parts = path.strip("/").split("/")
        if len(parts) == 3:
            pid = parts[1]
            pickup = table("PICKUPS_TABLE").get_item(Key={"pickupId": pid}).get("Item")
            if not pickup:
                return error_response(404, "NOT_FOUND", "Pickup not found")
            item_hi = {"blanket": "कंबल", "jacket": "जैकेट", "food": "भोजन पैकेट"}.get(pickup.get("itemType"), "सामान")
            qty = int(pickup.get("qty", 0))
            to_name = pickup.get("toSiteName") or pickup.get("toSiteId") or "शेल्टर"
            lead = pickup.get("leadVolunteer") or "स्वयंसेवक"
            text_hi = f"नमस्ते। {to_name} के लिए {qty} {item_hi} आ रहे हैं। {lead} रास्ते में हैं।"
            polly = boto3.client("polly")
            try:
                resp = polly.synthesize_speech(Text=text_hi, OutputFormat="mp3", VoiceId="Kajal", Engine="neural")
            except Exception:
                resp = polly.synthesize_speech(Text=text_hi, OutputFormat="mp3", VoiceId="Aditi", Engine="standard")
            import base64
            audio_b64 = base64.b64encode(resp["AudioStream"].read()).decode("ascii")
            return json_response(200, {"pickupId": pid, "textHi": text_hi, "contentType": "audio/mpeg", "audioBase64": audio_b64})

    # --- LIVE VOLUNTEER TRACKING (LEVEL 14) ---
    if method == "GET" and path == "/live":
        if err := authorize_action(event, "replan", body=body):
            return err
        pickups = table("PICKUPS_TABLE").scan().get("Items", [])
        active_pickups = [p for p in pickups if p.get("status") in ("claimed", "collected")]
        sites = {s["siteId"]: s for s in table("SITES_TABLE").scan().get("Items", [])}
        teams = []
        now_ep = now_epoch()
        for p in active_pickups:
            pid = p["pickupId"]
            locs = table("LOCATIONS_TABLE").query(
                KeyConditionExpression=Key("pickupId").eq(pid),
                ScanIndexForward=False,
                Limit=1,
            ).get("Items", [])
            latest = locs[0] if locs else None
            last_seen = int(now_ep - int(latest["ts"])) if latest else None
            to_site = sites.get(p.get("toSiteId"), {})
            eta_min = int(latest.get("etaMinutes", 15)) if latest else None
            teams.append({
                "pickupId": pid,
                "leadName": p.get("leadVolunteer") or "Volunteer",
                "teamMembers": p.get("teamMembers") or [],
                "status": "Delivering" if p.get("status") == "collected" else "Collecting",
                "fromSite": sites.get(p.get("fromSiteId"), {"siteId": p.get("fromSiteId"), "name": p.get("fromSiteName")}),
                "toSite": to_site or {"siteId": p.get("toSiteId"), "name": p.get("toSiteName")},
                "lat": float(latest["lat"]) if latest else None,
                "lng": float(latest["lng"]) if latest else None,
                "lastSeenSec": last_seen,
                "etaMinutes": eta_min,
                "isLate": bool(p.get("escalated")),
            })
        return json_response(200, {"teams": teams})

    if method == "GET" and path.startswith("/pickups/") and path.endswith("/location"):
        parts = path.strip("/").split("/")
        if len(parts) == 3:
            pid = parts[1]
            pickup = table("PICKUPS_TABLE").get_item(Key={"pickupId": pid}).get("Item")
            if not pickup:
                return error_response(404, "NOT_FOUND", "Pickup not found")
            sharing_items = table("SHARING_TABLE").query(
                KeyConditionExpression=Key("pickupId").eq(pid)
            ).get("Items", [])
            sharing_active = any(bool(s.get("active")) for s in sharing_items)
            locs = table("LOCATIONS_TABLE").query(
                KeyConditionExpression=Key("pickupId").eq(pid),
                ScanIndexForward=False,
                Limit=1,
            ).get("Items", [])
            latest = locs[0] if locs else None
            last_seen = int(now_epoch() - int(latest["ts"])) if latest else None
            eta_min = int(latest.get("etaMinutes", 12)) if latest else None
            lead_first = (pickup.get("leadVolunteer") or "Volunteer").split()[0]
            return json_response(200, {
                "sharingActive": sharing_active,
                "leadFirstName": lead_first,
                "lastSeenSec": last_seen,
                "etaMinutes": eta_min,
                "etaLabel": f"about {eta_min} min away" if eta_min is not None else "ETA unavailable",
                "position": {"lat": float(latest["lat"]), "lng": float(latest["lng"])} if latest else None,
            })

    if method == "GET" and path == "/pickups":
        state = table("PLANNER_STATE_TABLE").get_item(Key={"stateId": "PLANNER_LOCK"}).get("Item") or {}
        items = table("PICKUPS_TABLE").scan().get("Items", [])
        if qs.get("status"):
            items = [p for p in items if p.get("status") == qs["status"]]
        if qs.get("volunteer"):
            v = qs["volunteer"]
            items = [p for p in items if p.get("leadVolunteer") == v or v in (p.get("teamMembers") or [])]
        if qs.get("urgency"):
            items = [p for p in items if int(p.get("urgency", 0)) == int(qs["urgency"])]
        if qs.get("q"):
            q = qs["q"].lower()
            items = [p for p in items if q in (p.get("fromSiteName", "") + " " + p.get("toSiteName", "") + " " + p.get("itemType", "")).lower()]
        return json_response(200, {"planVersion": int(state.get("planVersion", 0)), "pickups": items})

    if method == "POST" and path.startswith("/pickups/"):
        parts = path.strip("/").split("/")
        if len(parts) == 3:
            pid, action = parts[1], parts[2]
            if action == "claim":
                if err := authorize_action(event, "claim_pickup", resource_id=pid, body=body):
                    return err
                return claim_pickup(pid, event, body)
            if action == "join":
                if err := authorize_action(event, "claim_pickup", resource_id=pid, body=body):
                    return err
                return join_pickup(pid, event, body)
            if action == "collect":
                if err := authorize_action(event, "claim_pickup", resource_id=pid, body=body):
                    return err
                return transition_pickup(pid, "claimed", "collected", actor, "COLLECT")
            if action == "deliver":
                if err := authorize_action(event, "claim_pickup", resource_id=pid, body=body):
                    return err
                return transition_pickup(pid, "collected", "delivered", actor, "DELIVER")
            if action == "cancel":
                if err := authorize_action(event, "claim_pickup", resource_id=pid, body=body):
                    return err
                return cancel_pickup_atomic(pid, actor, body.get("reason", ""))
            if action == "sharing":
                if err := authorize_action(event, "claim_pickup", resource_id=pid, body=body):
                    return err
                active = bool(body.get("active", True))
                table("SHARING_TABLE").put_item(Item={
                    "pickupId": pid,
                    "userId": actor,
                    "active": active,
                    "consentAt": now_iso(),
                })
                return json_response(200, {"pickupId": pid, "userId": actor, "active": active, "consentAt": now_iso()})
            if action == "location":
                if err := authorize_action(event, "claim_pickup", resource_id=pid, body=body):
                    return err
                sh = table("SHARING_TABLE").get_item(Key={"pickupId": pid, "userId": actor}).get("Item")
                if not sh or not sh.get("active"):
                    return error_response(403, "SHARING_OFF", "Location sharing is not active for this pickup")
                lat = float(body.get("lat", 21.2514))
                lng = float(body.get("lng", 81.6296))
                pickup = table("PICKUPS_TABLE").get_item(Key={"pickupId": pid}).get("Item") or {}
                to_site = table("SITES_TABLE").get_item(Key={"siteId": pickup.get("toSiteId", "")}).get("Item") or {}
                dist_m = int(haversine_m(lat, lng, float(to_site.get("lat", lat)), float(to_site.get("lng", lng))))
                eta_min = max(1, int(round(((dist_m / 1000.0) / 20.0) * 60)))
                near_arrival = dist_m <= 250
                ts_ep = now_epoch()
                table("LOCATIONS_TABLE").put_item(Item={
                    "pickupId": pid,
                    "ts": ts_ep,
                    "userId": actor,
                    "lat": to_decimal(lat),
                    "lng": to_decimal(lng),
                    "etaMinutes": eta_min,
                    "distanceToShelterM": dist_m,
                    "expiresAtEpoch": ts_ep + 7200,
                })
                return json_response(200, {"ok": True, "distanceToShelterM": dist_m, "nearArrival": near_arrival, "etaMinutes": eta_min})
            if action == "assign":
                if err := authorize_action(event, "replan", resource_id=pid, body=body):
                    return err
                lead = body.get("leadVolunteer")
                team = body.get("teamMembers") or ([lead] if lead else [])
                res = table("PICKUPS_TABLE").update_item(
                    Key={"pickupId": pid},
                    UpdateExpression="SET leadVolunteer = :lv, teamMembers = :tm, assignedBy = :ab, updatedAt = :iso",
                    ExpressionAttributeValues={":lv": lead, ":tm": team, ":ab": actor, ":iso": now_iso()},
                    ReturnValues="ALL_NEW",
                )
                return json_response(200, {"pickup": res["Attributes"]})

    # --- PLANNER ---
    if method == "POST" and path == "/plan/replan":
        if err := require_coordinator(event, body):
            return err
        res = trigger_replan(actor)
        return json_response(200, res)

    # --- INBOX ---
    if method == "GET" and path == "/inbox":
        if err := require_coordinator(event, body):
            return err
        if qs.get("status"):
            items = table("DRAFTS_TABLE").query(IndexName="GSI1", KeyConditionExpression=Key("status").eq(qs["status"])).get("Items", [])
        else:
            items = table("DRAFTS_TABLE").scan().get("Items", [])
        return json_response(200, {"drafts": items})

    if method == "POST" and path == "/inbox/voice-upload-url":
        if err := require_coordinator(event, body):
            return err
        filename = body.get("filename") or "note.webm"
        s3_key = f"voice/{uuid.uuid4().hex[:10]}_{filename}"
        url = boto3.client("s3").generate_presigned_url(
            "put_object",
            Params={"Bucket": os.environ["VOICE_BUCKET"], "Key": s3_key, "ContentType": body.get("contentType", "audio/webm")},
            ExpiresIn=600,
        )
        return json_response(200, {"uploadUrl": url, "s3Key": s3_key})

    if method == "POST" and path.startswith("/inbox/") and len(path.strip("/").split("/")) == 3:
        if err := require_coordinator(event, body):
            return err
        _, draft_id, action = path.strip("/").split("/")
        drafts_tbl = table("DRAFTS_TABLE")
        draft = drafts_tbl.get_item(Key={"draftId": draft_id}).get("Item")
        if not draft:
            return error_response(404, "NOT_FOUND", "Draft not found")
        if draft.get("status") != "pending":
            return error_response(409, "CONFLICT", "Draft already reviewed")

        if action == "reject":
            res = drafts_tbl.update_item(
                Key={"draftId": draft_id},
                UpdateExpression="SET #st = :rej, reviewedBy = :rb, updatedAt = :iso",
                ExpressionAttributeNames={"#st": "status"},
                ExpressionAttributeValues={":rej": "rejected", ":rb": actor, ":iso": now_iso()},
                ReturnValues="ALL_NEW",
            )
            return json_response(200, {"draft": res["Attributes"]})

        if action == "approve":
            intent = body.get("intent") or (draft.get("parsed") or {}).get("intent") or "need"
            site_id = body.get("siteId")
            item_type = body.get("itemType")
            qty = body.get("qty")
            if intent in ("need", "stock_offer") and (not site_id or not item_type or not qty):
                return error_response(400, "VALIDATION_ERROR", "siteId, itemType, and qty are required to approve")
            res = drafts_tbl.update_item(
                Key={"draftId": draft_id},
                UpdateExpression="SET #st = :app, reviewedBy = :rb, updatedAt = :iso",
                ExpressionAttributeNames={"#st": "status"},
                ExpressionAttributeValues={":app": "approved", ":rb": actor, ":iso": now_iso()},
                ReturnValues="ALL_NEW",
            )
            extra = {}
            if intent == "need":
                need, _ = _upsert_need(site_id, item_type, body.get("targetGroup", "people"), int(qty), body.get("change", "add"), int(body.get("urgency", 2)), body.get("note"), actor)
                trigger_replan(actor)
                extra = {"need": need, "replanTriggered": True}
            elif intent == "stock_offer":
                exp_h = body.get("expiresInHours")
                exp_ep = now_epoch() + int(exp_h) * 3600 if (item_type == "food" and exp_h) else (now_epoch() + 6 * 3600 if item_type == "food" else None)
                stock = _upsert_stock(site_id, item_type, int(qty), exp_ep, actor)
                trigger_replan(actor)
                extra = {"stock": stock, "replanTriggered": True}
            elif intent == "pickup_update":
                log_update(actor, "APPROVE_DRAFT", f"Pickup update: {draft.get('rawText', '')[:120]}")
            return json_response(200, {"draft": res["Attributes"], **extra})

    # --- REPORTS (P1) ---
    if path == "/reports":
        if method == "GET":
            items = table("REPORTS_TABLE").scan().get("Items", [])
            if qs.get("status"):
                items = [r for r in items if r.get("status") == qs["status"]]
            return json_response(200, {"reports": items})
        if method == "POST":
            if err := authorize_action(event, "submit_report", body=body):
                return err
            rep = {
                "reportId": f"rep_{uuid.uuid4().hex[:8]}",
                "siteName": body.get("siteName") or "",
                "landmark": body.get("landmark") or "",
                "siteId": body.get("siteId"),
                "targetGroup": body.get("targetGroup", "people"),
                "itemType": body.get("itemType", "blanket"),
                "qty": int(body.get("qty", 5)),
                "urgency": int(body.get("urgency", 2)),
                "reportedBy": actor,
                "status": "new",
                "rejectionReason": None,
                "createdAt": now_iso(),
            }
            table("REPORTS_TABLE").put_item(Item=rep)
            return json_response(201, {"report": rep})

    if method == "POST" and path.startswith("/reports/") and len(path.strip("/").split("/")) == 3:
        if err := require_coordinator(event, body):
            return err
        _, rep_id, action = path.strip("/").split("/")
        rep_tbl = table("REPORTS_TABLE")
        rep = rep_tbl.get_item(Key={"reportId": rep_id}).get("Item")
        if not rep:
            return error_response(404, "NOT_FOUND", "Report not found")
        if rep.get("status") != "new":
            return error_response(409, "CONFLICT", "Report already reviewed")
        if action == "reject":
            res = rep_tbl.update_item(
                Key={"reportId": rep_id},
                UpdateExpression="SET #st = :rej, rejectionReason = :rr",
                ExpressionAttributeNames={"#st": "status"},
                ExpressionAttributeValues={":rej": "rejected", ":rr": body.get("reason", "")},
                ReturnValues="ALL_NEW",
            )
            return json_response(200, {"report": res["Attributes"]})
        if action == "approve":
            site_id = rep.get("siteId") or f"site_{uuid.uuid4().hex[:8]}"
            if not rep.get("siteId"):
                table("SITES_TABLE").put_item(Item={
                    "siteId": site_id, "type": "spot", "name": rep["siteName"], "landmark": rep.get("landmark", ""),
                    "contactName": rep.get("reportedBy", ""), "contactPhone": "", "lat": to_decimal(21.25), "lng": to_decimal(81.62),
                    "active": True, "createdAt": now_iso(),
                })
            need, _ = _upsert_need(site_id, rep["itemType"], rep["targetGroup"], int(body.get("qty", rep["qty"])), "add", int(body.get("urgency", rep["urgency"])), None, actor)
            res = rep_tbl.update_item(
                Key={"reportId": rep_id},
                UpdateExpression="SET #st = :app, siteId = :sid",
                ExpressionAttributeNames={"#st": "status"},
                ExpressionAttributeValues={":app": "approved", ":sid": site_id},
                ReturnValues="ALL_NEW",
            )
            log_update(actor, "APPROVE_REPORT", f"Approved spot report: {rep['siteName']}")
            trigger_replan(actor)
            return json_response(200, {"report": res["Attributes"], "need": need})

    # --- VISITS & PEOPLE (STITCH 9 & 10) ---
    if method == "GET" and path == "/visits":
        sites = table("SITES_TABLE").scan().get("Items", [])
        shelters = [s for s in sites if s.get("type") in ("shelter", "spot")]
        pickups = table("PICKUPS_TABLE").scan().get("Items", [])
        visits = []
        for idx, s in enumerate(shelters[:8]):
            sid = s["siteId"]
            assigned = [p.get("leadVolunteer") for p in pickups if p.get("toSiteId") == sid and p.get("leadVolunteer")]
            visits.append({
                "visitId": f"vis_{sid}",
                "siteId": sid,
                "siteName": s.get("name", sid),
                "landmark": s.get("landmark", ""),
                "scheduleLabel": "Tonight · 8:30 PM" if idx % 2 == 0 else "Tomorrow · 7:30 PM",
                "type": s.get("type", "shelter"),
                "volunteers": list(dict.fromkeys(assigned)) or ["Asha"],
            })
        return json_response(200, {"visits": visits})

    if method == "GET" and path == "/people":
        pickups = table("PICKUPS_TABLE").scan().get("Items", [])
        by_person = {}
        for p in pickups:
            members = list(p.get("teamMembers") or [])
            if p.get("leadVolunteer") and p["leadVolunteer"] not in members:
                members.append(p["leadVolunteer"])
            for m in members:
                rec = by_person.setdefault(m, {
                    "name": m,
                    "role": "coordinator" if m.lower() == "coordinator" else "volunteer",
                    "team": "NIT Raipur NSS",
                    "activePickups": 0,
                    "deliveredCount": 0,
                    "history": [],
                    "lastActive": p.get("updatedAt") or p.get("createdAt") or "",
                })
                if p.get("status") in ("claimed", "collected"):
                    rec["activePickups"] += 1
                if p.get("status") == "delivered":
                    rec["deliveredCount"] += 1
                rec["history"].append({
                    "pickupId": p.get("pickupId"),
                    "summary": f"{p.get('qty', 0)} {p.get('itemType', '')} -> {p.get('toSiteName', '')}",
                    "status": p.get("status"),
                })
                if (p.get("updatedAt") or "") > rec["lastActive"]:
                    rec["lastActive"] = p.get("updatedAt") or ""
        return json_response(200, {"people": list(by_person.values())})

    # --- UPDATES ---
    if method == "GET" and path == "/updates":
        limit = int(qs.get("limit", 50))
        items = table("UPDATES_TABLE").query(
            KeyConditionExpression=Key("feedKey").eq("FEED"),
            ScanIndexForward=False,
            Limit=limit,
        ).get("Items", [])
        return json_response(200, {"updates": items})

    # --- DEMO RESET ---
    if method == "POST" and path == "/demo/reset":
        if err := require_coordinator(event, body):
            return err
        seed_demo_data()
        res = trigger_replan("demo_reset")
        return json_response(200, {"reset": True, "planVersion": res.get("planVersion", 1)})

    return error_response(404, "NOT_FOUND", f"No route for {method} {path}")

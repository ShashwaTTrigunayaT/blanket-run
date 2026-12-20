import json
import random
import time
from botocore.exceptions import ClientError
from shared.auth import DecimalEncoder, error_response, get_header, json_response
from shared.db import get_dynamodb_client, log_update, now_epoch, now_iso, table, table_name
from planner.solver import trigger_replan


def claim_pickup(pickup_id: str, event: dict, body: dict) -> dict:
    volunteer = (body.get("volunteer") or get_header(event, "X-User-Name") or "").strip()
    if not volunteer:
        return error_response(400, "VALIDATION_ERROR", "volunteer is required")

    client_token = (body.get("clientRequestToken") or get_header(event, "X-Client-Token") or "").strip()
    if not client_token:
        return error_response(400, "VALIDATION_ERROR", "clientRequestToken is required")

    idem_key = f"claim#{pickup_id}#{client_token}"
    idem_tbl = table("IDEMPOTENCY_TABLE")
    cached = idem_tbl.get_item(Key={"tokenKey": idem_key}).get("Item")
    if cached:
        return json_response(int(cached["responseCode"]), json.loads(cached["responseBody"]))

    pickups_tbl = table("PICKUPS_TABLE")
    pickup = pickups_tbl.get_item(Key={"pickupId": pickup_id}).get("Item")
    if not pickup:
        return error_response(404, "NOT_FOUND", "Pickup not found")

    req_pv = body.get("planVersion")
    if req_pv is not None and int(req_pv) != int(pickup.get("planVersion", 0)):
        return error_response(
            409,
            "CONFLICT_ALREADY_TAKEN",
            "Already taken or changed",
            planVersion=int(pickup.get("planVersion", 0)),
            refreshSuggested=True,
        )

    client = get_dynamodb_client()
    qty = int(pickup["qty"])
    pv = int(pickup["planVersion"])

    for attempt in range(5):
        epoch_now = now_epoch()
        ts = now_iso()
        stock_cond = "available >= :qty"
        stock_vals = {":qty": {"N": str(qty)}, ":iso": {"S": ts}}
        if pickup.get("itemType") == "food":
            stock_cond += " AND expiresAtEpoch > :now"
            stock_vals[":now"] = {"N": str(epoch_now)}

        resp_payload = {
            "pickup": {**pickup, "status": "claimed", "leadVolunteer": volunteer, "teamMembers": [volunteer], "claimedAtEpoch": epoch_now, "updatedAt": ts},
            "planVersion": pv,
        }
        resp_json = json.dumps(resp_payload, cls=DecimalEncoder)

        try:
            client.transact_write_items(
                TransactItems=[
                    {
                        "Update": {
                            "TableName": table_name("PICKUPS_TABLE"),
                            "Key": {"pickupId": {"S": pickup_id}},
                            "UpdateExpression": "SET #st = :claimed, leadVolunteer = :vol, teamMembers = :team, claimedAtEpoch = :now, clientRequestToken = :tok, updatedAt = :iso",
                            "ConditionExpression": "#st = :suggested AND planVersion = :pv",
                            "ExpressionAttributeNames": {"#st": "status"},
                            "ExpressionAttributeValues": {
                                ":claimed": {"S": "claimed"},
                                ":suggested": {"S": "suggested"},
                                ":vol": {"S": volunteer},
                                ":team": {"L": [{"S": volunteer}]},
                                ":now": {"N": str(epoch_now)},
                                ":tok": {"S": client_token},
                                ":pv": {"N": str(pv)},
                                ":iso": {"S": ts},
                            },
                        }
                    },
                    {
                        "Update": {
                            "TableName": table_name("STOCK_TABLE"),
                            "Key": {"siteId": {"S": pickup["fromSiteId"]}, "stockKey": {"S": pickup["stockKey"]}},
                            "UpdateExpression": "SET available = available - :qty, updatedAt = :iso",
                            "ConditionExpression": stock_cond,
                            "ExpressionAttributeValues": stock_vals,
                        }
                    },
                    {
                        "Update": {
                            "TableName": table_name("NEEDS_TABLE"),
                            "Key": {"siteId": {"S": pickup["toSiteId"]}, "needKey": {"S": pickup["needKey"]}},
                            "UpdateExpression": "SET outstanding = outstanding - :qty, updatedAt = :iso",
                            "ConditionExpression": "outstanding >= :qty",
                            "ExpressionAttributeValues": {":qty": {"N": str(qty)}, ":iso": {"S": ts}},
                        }
                    },
                    {
                        "Put": {
                            "TableName": table_name("IDEMPOTENCY_TABLE"),
                            "Item": {
                                "tokenKey": {"S": idem_key},
                                "responseCode": {"N": "200"},
                                "responseBody": {"S": resp_json},
                                "expiresAtEpoch": {"N": str(epoch_now + 86400)},
                            },
                            "ConditionExpression": "attribute_not_exists(tokenKey)",
                        }
                    },
                ]
            )
            log_update(volunteer, "CLAIM", f"{volunteer} claimed {qty} {pickup['itemType']} ({pickup['fromSiteName']} -> {pickup['toSiteName']})", pickup_id, [volunteer])
            return json_response(200, json.loads(resp_json))
        except ClientError as e:
            if e.response["Error"]["Code"] != "TransactionCanceledException":
                raise
            reasons = [r.get("Code", "") for r in e.response.get("CancellationReasons", [])]
            if "ConditionalCheckFailed" in reasons:
                return error_response(409, "CONFLICT_ALREADY_TAKEN", "Already taken or changed", planVersion=pv, refreshSuggested=True)
            if "TransactionConflict" in reasons and attempt < 4:
                time.sleep(random.uniform(0.025, 0.12) * (attempt + 1))
                latest = pickups_tbl.get_item(Key={"pickupId": pickup_id}).get("Item")
                if not latest or latest.get("status") != "suggested":
                    return error_response(409, "CONFLICT_ALREADY_TAKEN", "Already taken or changed", planVersion=pv, refreshSuggested=True)
                continue
            return error_response(409, "BUSY", "Already taken or changed", planVersion=pv, refreshSuggested=True)

    return error_response(409, "BUSY", "Already taken or changed", planVersion=pv, refreshSuggested=True)


def cancel_pickup_atomic(pickup_id: str, actor: str, reason: str = "", action_type: str = "CANCEL") -> dict:
    pickups_tbl = table("PICKUPS_TABLE")
    pickup = pickups_tbl.get_item(Key={"pickupId": pickup_id}).get("Item")
    if not pickup:
        return error_response(404, "NOT_FOUND", "Pickup not found")
    if pickup.get("status") != "claimed":
        return error_response(409, "INVALID_STATUS", "Only claimed pickups can be cancelled")

    qty = int(pickup["qty"])
    ts = now_iso()
    client = get_dynamodb_client()
    try:
        client.transact_write_items(
            TransactItems=[
                {
                    "Update": {
                        "TableName": table_name("PICKUPS_TABLE"),
                        "Key": {"pickupId": {"S": pickup_id}},
                        "UpdateExpression": "SET #st = :cancelled, updatedAt = :iso",
                        "ConditionExpression": "#st = :claimed",
                        "ExpressionAttributeNames": {"#st": "status"},
                        "ExpressionAttributeValues": {":cancelled": {"S": "cancelled"}, ":claimed": {"S": "claimed"}, ":iso": {"S": ts}},
                    }
                },
                {
                    "Update": {
                        "TableName": table_name("STOCK_TABLE"),
                        "Key": {"siteId": {"S": pickup["fromSiteId"]}, "stockKey": {"S": pickup["stockKey"]}},
                        "UpdateExpression": "SET available = available + :qty, updatedAt = :iso",
                        "ExpressionAttributeValues": {":qty": {"N": str(qty)}, ":iso": {"S": ts}},
                    }
                },
                {
                    "Update": {
                        "TableName": table_name("NEEDS_TABLE"),
                        "Key": {"siteId": {"S": pickup["toSiteId"]}, "needKey": {"S": pickup["needKey"]}},
                        "UpdateExpression": "SET outstanding = outstanding + :qty, updatedAt = :iso",
                        "ExpressionAttributeValues": {":qty": {"N": str(qty)}, ":iso": {"S": ts}},
                    }
                },
            ]
        )
    except ClientError as e:
        if e.response["Error"]["Code"] == "TransactionCanceledException":
            return error_response(409, "INVALID_STATUS", "Pickup status changed before cancel")
        raise

    log_update(actor, action_type, f"{actor} {action_type.lower()}ed {qty} {pickup['itemType']} ({reason or 'no reason'})", pickup_id, pickup.get("teamMembers", []))
    replan_res = trigger_replan(actor)
    return json_response(200, {"cancelled": True, "replanTriggered": True, "planVersion": replan_res.get("planVersion")})


def join_pickup(pickup_id: str, event: dict, body: dict) -> dict:
    volunteer = (body.get("volunteer") or get_header(event, "X-User-Name") or "").strip()
    if not volunteer:
        return error_response(400, "VALIDATION_ERROR", "volunteer is required")
    ts = now_iso()
    try:
        res = table("PICKUPS_TABLE").update_item(
            Key={"pickupId": pickup_id},
            UpdateExpression="SET teamMembers = list_append(if_not_exists(teamMembers, :empty), :volList), updatedAt = :iso",
            ConditionExpression="(#st = :claimed OR #st = :collected) AND NOT contains(teamMembers, :vol)",
            ExpressionAttributeNames={"#st": "status"},
            ExpressionAttributeValues={
                ":empty": [],
                ":volList": [volunteer],
                ":vol": volunteer,
                ":claimed": "claimed",
                ":collected": "collected",
                ":iso": ts,
            },
            ReturnValues="ALL_NEW",
        )
    except ClientError as e:
        if e.response["Error"]["Code"] == "ConditionalCheckFailedException":
            return error_response(409, "INVALID_STATUS", "Cannot join pickup (invalid status or already joined)")
        raise
    log_update(volunteer, "CLAIM", f"{volunteer} joined team on pickup {pickup_id}", pickup_id, res["Attributes"].get("teamMembers", []))
    return json_response(200, {"pickup": res["Attributes"]})


def transition_pickup(pickup_id: str, from_status: str, to_status: str, actor: str, action_type: str) -> dict:
    ts = now_iso()
    epoch_now = now_epoch()
    epoch_field = "collectedAtEpoch" if to_status == "collected" else "deliveredAtEpoch"
    try:
        res = table("PICKUPS_TABLE").update_item(
            Key={"pickupId": pickup_id},
            UpdateExpression=f"SET #st = :to, {epoch_field} = :ep, updatedAt = :iso",
            ConditionExpression="#st = :from",
            ExpressionAttributeNames={"#st": "status"},
            ExpressionAttributeValues={":to": to_status, ":from": from_status, ":ep": epoch_now, ":iso": ts},
            ReturnValues="ALL_NEW",
        )
    except ClientError as e:
        if e.response["Error"]["Code"] == "ConditionalCheckFailedException":
            return error_response(409, "INVALID_STATUS", f"Pickup must be {from_status} to mark {to_status}")
        raise
    log_update(actor, action_type, f"{actor} marked pickup {to_status}", pickup_id, res["Attributes"].get("teamMembers", []))
    return json_response(200, {"pickup": res["Attributes"]})

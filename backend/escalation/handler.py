import json
import os
import boto3
from botocore.exceptions import ClientError

from shared.db import log_update, now_iso, table


def _broadcast_ws(event_type: str, data: dict, target_roles: set[str] | None = None) -> int:
    endpoint = os.environ.get("WS_API_ENDPOINT", "").strip()
    if not endpoint:
        return 0
    conns = table("CONNECTIONS_TABLE").scan().get("Items", [])
    apigw = boto3.client("apigatewaymanagementapi", endpoint_url=endpoint)
    payload = json.dumps({"type": event_type, "data": data, "ts": now_iso()}).encode("utf-8")
    sent = 0
    for c in conns:
        role = (c.get("role") or "volunteer").lower()
        if target_roles and role not in target_roles:
            continue
        cid = c.get("connectionId")
        if not cid:
            continue
        try:
            apigw.post_to_connection(ConnectionId=cid, Data=payload)
            sent += 1
        except ClientError as exc:
            if exc.response.get("Error", {}).get("Code") == "GoneException":
                table("CONNECTIONS_TABLE").delete_item(Key={"connectionId": cid})
    return sent


def lambda_handler(event: dict, context=None) -> dict:
    pickup_id = event.get("pickupId") or ""
    action = (event.get("action") or "remind").lower()
    if not pickup_id:
        return {"stillUnclaimed": False, "error": "Missing pickupId"}

    pickup = table("PICKUPS_TABLE").get_item(Key={"pickupId": pickup_id}).get("Item")
    if not pickup or pickup.get("status") not in ("open", "suggested"):
        return {"pickupId": pickup_id, "stillUnclaimed": False}

    summary = f"{pickup.get('qty', 0)} {pickup.get('itemType', 'items')} -> {pickup.get('toSiteName', pickup.get('toSiteId', ''))}"

    if action == "remind":
        _broadcast_ws(
            "PICKUP_REMINDER",
            {
                "pickupId": pickup_id,
                "toSiteName": pickup.get("toSiteName", ""),
                "itemType": pickup.get("itemType", ""),
                "qty": int(pickup.get("qty", 0)),
                "message": f"Urgent pickup still unclaimed: {summary}",
            },
            target_roles={"volunteer", "coordinator"},
        )
        log_update("ESCALATION_REMIND", "StepFunctions", f"Reminder sent for unclaimed urgent pickup {summary}", pickup_id)
        return {
            "pickupId": pickup_id,
            "stillUnclaimed": True,
            "alertWaitSec": int(event.get("alertWaitSec", 120)),
        }

    if action == "alert":
        table("PICKUPS_TABLE").update_item(
            Key={"pickupId": pickup_id},
            UpdateExpression="SET escalated = :esc, escalatedAt = :iso",
            ExpressionAttributeValues={":esc": True, ":iso": now_iso()},
        )
        _broadcast_ws(
            "PICKUP_ESCALATED",
            {
                "pickupId": pickup_id,
                "toSiteName": pickup.get("toSiteName", ""),
                "itemType": pickup.get("itemType", ""),
                "qty": int(pickup.get("qty", 0)),
                "message": f"ESCALATION: Urgent pickup unclaimed — coordinator attention needed ({summary})",
            },
            target_roles={"coordinator"},
        )
        log_update("ESCALATION_ALERT", "StepFunctions", f"Escalated unclaimed urgent pickup {summary} to coordinator", pickup_id)
        return {"pickupId": pickup_id, "escalated": True, "stillUnclaimed": True}

    return {"pickupId": pickup_id, "stillUnclaimed": False}

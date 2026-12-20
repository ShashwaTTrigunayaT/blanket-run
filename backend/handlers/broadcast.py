import json
import os
import boto3
from botocore.exceptions import ClientError
from shared.auth import DecimalEncoder
from shared.db import now_iso, table


def lambda_handler(event: dict, context=None) -> dict:
    records = event.get("Records") or []
    if not records:
        return {"ok": True}

    endpoint = os.environ.get("WS_API_ENDPOINT", "")
    if not endpoint:
        return {"ok": True}

    event_type = "PICKUP_UPDATED"
    for rec in records:
        arn = rec.get("eventSourceARN", "")
        if "PlannerState" in arn:
            event_type = "PLAN_REPLANNED"
            break
        if "Drafts" in arn:
            event_type = "DRAFT_CREATED"
        elif "Reports" in arn:
            event_type = "REPORT_CREATED"

    state = table("PLANNER_STATE_TABLE").get_item(Key={"stateId": "PLANNER_LOCK"}).get("Item") or {}
    payload = json.dumps({
        "type": event_type,
        "planVersion": int(state.get("planVersion", 0)),
        "summary": {
            "available": int(state.get("availableTotal", 0)),
            "needed": int(state.get("neededTotal", 0)),
            "unmet": int(state.get("unmetTotal", 0)),
        },
        "timestamp": now_iso(),
    }, cls=DecimalEncoder).encode("utf-8")

    conns = table("CONNECTIONS_TABLE").scan().get("Items", [])
    if not conns:
        return {"ok": True}

    apigw = boto3.client("apigatewaymanagementapi", endpoint_url=endpoint)
    for c in conns:
        cid = c["connectionId"]
        try:
            apigw.post_to_connection(ConnectionId=cid, Data=payload)
        except ClientError as e:
            if e.response["Error"]["Code"] == "GoneException":
                table("CONNECTIONS_TABLE").delete_item(Key={"connectionId": cid})

    return {"ok": True, "sent": len(conns)}

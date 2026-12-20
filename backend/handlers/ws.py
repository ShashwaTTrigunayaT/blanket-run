from shared.auth import get_actor_role, is_coordinator_authorized
from shared.db import now_epoch, table


def lambda_handler(event: dict, context=None) -> dict:
    rc = event.get("requestContext") or {}
    route = rc.get("routeKey")
    conn_id = rc.get("connectionId")
    if not conn_id:
        return {"statusCode": 400, "body": "Missing connectionId"}

    tbl = table("CONNECTIONS_TABLE")
    if route == "$connect":
        qs = event.get("queryStringParameters") or {}
        role = get_actor_role(event, qs=qs)
        name = (qs.get("name") or "Volunteer").strip()
        if role == "coordinator":
            if not is_coordinator_authorized(event, {"accessCode": qs.get("accessCode", ""), "token": qs.get("token", "")}):
                return {"statusCode": 401, "body": "Unauthorized"}
        tbl.put_item(
            Item={
                "connectionId": conn_id,
                "role": role,
                "userName": name,
                "siteId": qs.get("siteId") or None,
                "pickupId": qs.get("pickupId") or None,
                "expiresAtEpoch": now_epoch() + 12 * 3600,
            }
        )
        return {"statusCode": 200, "body": "Connected"}

    if route == "$disconnect":
        tbl.delete_item(Key={"connectionId": conn_id})
        return {"statusCode": 200, "body": "Disconnected"}

    return {"statusCode": 200, "body": "OK"}

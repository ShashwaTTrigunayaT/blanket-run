import os
from boto3.dynamodb.conditions import Key
from shared.db import now_epoch, table
from handlers.pickups import cancel_pickup_atomic


def lambda_handler(event: dict, context=None) -> dict:
    timeout_sec = int(os.environ.get("CLAIM_TIMEOUT_SEC", "120"))
    cutoff = now_epoch() - timeout_sec

    claimed = table("PICKUPS_TABLE").query(
        IndexName="GSI1",
        KeyConditionExpression=Key("status").eq("claimed"),
    ).get("Items", [])

    released = []
    for p in claimed:
        claimed_at = p.get("claimedAtEpoch")
        if claimed_at is not None and int(claimed_at) < cutoff:
            res = cancel_pickup_atomic(
                p["pickupId"],
                actor="auto_release",
                reason=f"Uncollected after {timeout_sec}s",
                action_type="AUTO_RELEASE",
            )
            if res.get("statusCode") == 200:
                released.append(p["pickupId"])

    return {"released": released, "checked": len(claimed)}

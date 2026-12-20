import json
import os
import uuid
import boto3
import networkx as nx
from boto3.dynamodb.conditions import Key
from botocore.exceptions import ClientError
from shared.db import table, now_epoch, now_iso, log_update
from shared.geo import distance_units_100m

PENALTY_P = 10_000


def solve_min_cost_flow(
    sites_by_id: dict[str, dict],
    stock_rows: list[dict],
    need_rows: list[dict],
    epoch_now: int,
) -> tuple[list[dict], dict]:
    """Pure min-cost flow solver per itemType. Returns (suggestions, summary)."""
    valid_stock = []
    for s in stock_rows:
        avail = int(s.get("available", 0))
        if avail <= 0:
            continue
        if s.get("itemType") == "food":
            exp = s.get("expiresAtEpoch")
            if exp is None or int(exp) <= epoch_now + 3600:
                continue
        valid_stock.append(s)

    active_needs = [n for n in need_rows if int(n.get("outstanding", 0)) > 0]

    total_available = sum(int(s["available"]) for s in valid_stock)
    total_needed = sum(int(n["outstanding"]) for n in active_needs)

    suggestions: list[dict] = []
    total_allocated = 0

    item_types = sorted({s["itemType"] for s in valid_stock} | {n["itemType"] for n in active_needs})

    for itype in item_types:
        supplies = [s for s in valid_stock if s["itemType"] == itype]
        demands = [n for n in active_needs if n["itemType"] == itype]
        if not supplies or not demands:
            continue

        type_supply = sum(int(s["available"]) for s in supplies)
        type_demand = sum(int(n["outstanding"]) for n in demands)

        g = nx.DiGraph()
        g.add_node("UNMET", demand=-type_demand)
        g.add_node("SURPLUS", demand=type_supply)

        for s in supplies:
            s_node = f"S::{s['siteId']}::{s['stockKey']}"
            avail = int(s["available"])
            g.add_node(s_node, demand=-avail)
            g.add_edge(s_node, "SURPLUS", capacity=avail, weight=0)

        for n in demands:
            n_node = f"N::{n['siteId']}::{n['needKey']}"
            out = int(n["outstanding"])
            urg = int(n.get("urgency", 2))
            unmet_since = n.get("unmetSinceEpoch")
            waiting_days = max(0, (epoch_now - int(unmet_since)) // 86400) if unmet_since else 0
            priority_score = urg + min(2, waiting_days)
            people_bonus = 1 if n.get("targetGroup", "people") == "people" else 0
            unmet_weight = PENALTY_P * (2 * priority_score + people_bonus)

            g.add_node(n_node, demand=out)
            g.add_edge("UNMET", n_node, capacity=out, weight=unmet_weight)

            to_site = sites_by_id.get(n["siteId"])
            if not to_site:
                continue

            for s in supplies:
                if s["siteId"] == n["siteId"]:
                    continue
                from_site = sites_by_id.get(s["siteId"])
                if not from_site:
                    continue
                dist_cost = distance_units_100m(
                    float(from_site["lat"]), float(from_site["lng"]),
                    float(to_site["lat"]), float(to_site["lng"]),
                )
                s_node = f"S::{s['siteId']}::{s['stockKey']}"
                cap = min(int(s["available"]), out)
                g.add_edge(s_node, n_node, capacity=cap, weight=dist_cost)

        g.add_edge("UNMET", "SURPLUS", capacity=type_demand, weight=0)
        flow = nx.min_cost_flow(g)

        for s in supplies:
            s_node = f"S::{s['siteId']}::{s['stockKey']}"
            for n in demands:
                n_node = f"N::{n['siteId']}::{n['needKey']}"
                qty = flow.get(s_node, {}).get(n_node, 0)
                if qty > 0:
                    from_site = sites_by_id[s["siteId"]]
                    to_site = sites_by_id[n["siteId"]]
                    urg = int(n.get("urgency", 2))
                    unmet_since = n.get("unmetSinceEpoch")
                    waiting_days = max(0, (epoch_now - int(unmet_since)) // 86400) if unmet_since else 0
                    suggestions.append({
                        "fromSiteId": s["siteId"],
                        "fromSiteName": from_site["name"],
                        "toSiteId": n["siteId"],
                        "toSiteName": to_site["name"],
                        "stockKey": s["stockKey"],
                        "needKey": n["needKey"],
                        "itemType": itype,
                        "targetGroup": n.get("targetGroup", "people"),
                        "qty": int(qty),
                        "distanceUnits": distance_units_100m(
                            float(from_site["lat"]), float(from_site["lng"]),
                            float(to_site["lat"]), float(to_site["lng"]),
                        ),
                        "urgency": urg,
                        "priorityScore": urg + min(2, waiting_days) + int(n.get("weatherBoost", 0)),
                        "weatherReason": n.get("weatherReason") or "",
                    })
                    total_allocated += int(qty)

    summary = {
        "available": total_available,
        "needed": total_needed,
        "unmet": max(0, total_needed - total_allocated),
    }
    return suggestions, summary


def _run_one_pass(actor: str) -> dict:
    epoch_now = now_epoch()
    ts = now_iso()

    sites = table("SITES_TABLE").scan().get("Items", [])
    sites_by_id = {s["siteId"]: s for s in sites}
    stock_rows = table("STOCK_TABLE").scan().get("Items", [])
    need_rows = table("NEEDS_TABLE").scan().get("Items", [])

    state_tbl = table("PLANNER_STATE_TABLE")
    state_item = state_tbl.get_item(Key={"stateId": "PLANNER_LOCK"}).get("Item") or {}
    next_version = int(state_item.get("planVersion", 0)) + 1

    suggestions, summary = solve_min_cost_flow(sites_by_id, stock_rows, need_rows, epoch_now)

    pickups_tbl = table("PICKUPS_TABLE")
    old_suggested = pickups_tbl.query(
        IndexName="GSI1",
        KeyConditionExpression=Key("status").eq("suggested"),
    ).get("Items", [])

    urgent_pickup_ids = []
    with pickups_tbl.batch_writer() as batch:
        for old in old_suggested:
            batch.delete_item(Key={"pickupId": old["pickupId"]})
        for sug in suggestions:
            pid = f"pk_{uuid.uuid4().hex[:10]}"
            if int(sug.get("priorityScore", 0)) >= 3:
                urgent_pickup_ids.append(pid)
            batch.put_item(
                Item={
                    "pickupId": pid,
                    **sug,
                    "status": "suggested",
                    "planVersion": next_version,
                    "teamMembers": [],
                    "assignedBy": None,
                    "clientRequestToken": None,
                    "claimedAtEpoch": None,
                    "collectedAtEpoch": None,
                    "deliveredAtEpoch": None,
                    "shelterToken": uuid.uuid4().hex[:12],
                    "createdAt": ts,
                    "updatedAt": ts,
                }
            )

    state_tbl.update_item(
        Key={"stateId": "PLANNER_LOCK"},
        UpdateExpression="SET planVersion = :pv, availableTotal = :av, neededTotal = :nd, unmetTotal = :un",
        ExpressionAttributeValues={
            ":pv": next_version,
            ":av": summary["available"],
            ":nd": summary["needed"],
            ":un": summary["unmet"],
        },
    )
    sfn_arn = os.environ.get("ESCALATION_STATE_MACHINE_ARN", "").strip()
    if sfn_arn and urgent_pickup_ids:
        sfn = boto3.client("stepfunctions")
        remind_sec = int(os.environ.get("ESCALATION_REMIND_SEC", "60"))
        alert_sec = int(os.environ.get("ESCALATION_ALERT_SEC", "120"))
        for pid in urgent_pickup_ids:
            try:
                sfn.start_execution(
                    stateMachineArn=sfn_arn,
                    name=f"esc-{pid}-{next_version}",
                    input=json.dumps({
                        "pickupId": pid,
                        "remindWaitSec": remind_sec,
                        "alertWaitSec": alert_sec,
                    }),
                )
            except Exception:
                pass

    log_update(actor, "REPLAN", f"Plan v{next_version}: {len(suggestions)} suggested, {summary['unmet']} unmet")
    return {"planVersion": next_version, "suggestedCount": len(suggestions), **summary}


def trigger_replan(actor: str = "system") -> dict:
    """Acquire PLANNER_LOCK, run min-cost flow, and handle concurrent rerun requests."""
    state_tbl = table("PLANNER_STATE_TABLE")
    epoch_now = now_epoch()
    stale_cutoff = epoch_now - 30

    try:
        state_tbl.update_item(
            Key={"stateId": "PLANNER_LOCK"},
            UpdateExpression="SET isRunning = :t, lockAcquiredAtEpoch = :now",
            ConditionExpression="attribute_not_exists(stateId) OR isRunning = :f OR lockAcquiredAtEpoch < :stale",
            ExpressionAttributeValues={":t": True, ":f": False, ":now": epoch_now, ":stale": stale_cutoff},
        )
    except ClientError as e:
        if e.response["Error"]["Code"] == "ConditionalCheckFailedException":
            state_tbl.update_item(
                Key={"stateId": "PLANNER_LOCK"},
                UpdateExpression="SET needsRerun = :t",
                ExpressionAttributeValues={":t": True},
            )
            return {"queued": True}
        raise

    result = {}
    try:
        while True:
            result = _run_one_pass(actor)
            resp = state_tbl.get_item(Key={"stateId": "PLANNER_LOCK"}).get("Item") or {}
            if resp.get("needsRerun"):
                state_tbl.update_item(
                    Key={"stateId": "PLANNER_LOCK"},
                    UpdateExpression="SET needsRerun = :f",
                    ExpressionAttributeValues={":f": False},
                )
                continue
            break
    finally:
        state_tbl.update_item(
            Key={"stateId": "PLANNER_LOCK"},
            UpdateExpression="SET isRunning = :f, needsRerun = :f",
            ExpressionAttributeValues={":f": False},
        )
    return result

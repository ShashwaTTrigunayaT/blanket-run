import os
import time
import uuid
from datetime import datetime, timezone
from decimal import Decimal
import boto3

_dynamodb = None


def get_dynamodb():
    global _dynamodb
    if _dynamodb is None:
        _dynamodb = boto3.resource("dynamodb")
    return _dynamodb


def get_dynamodb_client():
    return boto3.client("dynamodb")


def table(env_var: str):
    return get_dynamodb().Table(os.environ[env_var])


def table_name(env_var: str) -> str:
    return os.environ[env_var]


def now_epoch() -> int:
    return int(time.time())


def now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def to_decimal(val):
    if isinstance(val, float):
        return Decimal(str(val))
    return val


def log_update(
    actor: str,
    action_type: str,
    summary: str,
    pickup_id: str | None = None,
    affected_users: list[str] | None = None,
) -> None:
    ts = now_iso()
    uid = uuid.uuid4().hex[:8]
    table("UPDATES_TABLE").put_item(
        Item={
            "feedKey": "FEED",
            "sortKey": f"{ts}#{uid}",
            "updateId": uid,
            "timestamp": ts,
            "actor": actor or "system",
            "actionType": action_type,
            "summary": summary,
            "pickupId": pickup_id,
            "affectedUsers": affected_users or [],
            "expiresAtEpoch": now_epoch() + 7 * 86400,
        }
    )


def clear_table(env_var: str, key_names: list[str]) -> None:
    tbl = table(env_var)
    scan = tbl.scan(ProjectionExpression=",".join(f"#k{i}" for i in range(len(key_names))),
                    ExpressionAttributeNames={f"#k{i}": k for i, k in enumerate(key_names)})
    items = scan.get("Items", [])
    while scan.get("LastEvaluatedKey"):
        scan = tbl.scan(
            ExclusiveStartKey=scan["LastEvaluatedKey"],
            ProjectionExpression=",".join(f"#k{i}" for i in range(len(key_names))),
            ExpressionAttributeNames={f"#k{i}": k for i, k in enumerate(key_names)},
        )
        items.extend(scan.get("Items", []))
    if not items:
        return
    with tbl.batch_writer() as batch:
        for item in items:
            batch.delete_item(Key={k: item[k] for k in key_names})


def seed_demo_data() -> None:
    """Reset and seed the exact 31-available / 41-needed / 10-unmet Raipur dataset."""
    clear_table("SITES_TABLE", ["siteId"])
    clear_table("STOCK_TABLE", ["siteId", "stockKey"])
    clear_table("NEEDS_TABLE", ["siteId", "needKey"])
    clear_table("PICKUPS_TABLE", ["pickupId"])
    clear_table("DRAFTS_TABLE", ["draftId"])
    clear_table("REPORTS_TABLE", ["reportId"])
    clear_table("UPDATES_TABLE", ["feedKey", "sortKey"])
    clear_table("PLANNER_STATE_TABLE", ["stateId"])

    ts = now_iso()
    epoch = now_epoch()

    sites = [
        ("site_nit_main_gate", "collection", "NIT Raipur Main Gate", "G.E. Road, Amanaka", "Priya", "9000000001", 21.2494, 81.6049),
        ("site_nit_hostel", "collection", "NIT Hostel Road", "Rear Campus Hostel Blocks (Saraswatinagar Side)", "Kabir", "9000000002", 21.2535, 81.6005),
        ("site_raipur_jn", "shelter", "Raipur Junction Rain Basera", "Station Road / Platform 1 Exit", "Ramesh", "9000000003", 21.2564, 81.6298),
        ("site_vivekanand_ashram", "shelter", "Vivekanand Ashram Rain Basera", "G.E. Road Corridor", "Meena", "9000000004", 21.2435, 81.6190),
        ("site_saraswatinagar_spot", "spot", "Saraswatinagar Station Spot", "Rear Campus Railway Gate", "Asha", "9000000005", 21.2545, 81.5955),
        ("site_mekahara_gate", "spot", "Ambedkar Hospital (Mekahara) Gate", "Patient Attendants Shed, Jail Road", "Vikram", "9000000006", 21.2521, 81.6394),
        ("site_aiims_gate", "shelter", "AIIMS Raipur Night Shelter", "Tatibandh G.E. Road", "Suresh", "9000000007", 21.2568, 81.5792),
        ("site_telibandha_spot", "spot", "Telibandha Marine Drive Spot", "Ring Road / Lakefront", "Rohan", "9000000008", 21.2408, 81.6531),
    ]
    with table("SITES_TABLE").batch_writer() as batch:
        for sid, stype, name, landmark, cname, cphone, lat, lng in sites:
            batch.put_item(
                Item={
                    "siteId": sid,
                    "type": stype,
                    "name": name,
                    "landmark": landmark,
                    "contactName": cname,
                    "contactPhone": cphone,
                    "lat": to_decimal(lat),
                    "lng": to_decimal(lng),
                    "active": True,
                    "createdAt": ts,
                }
            )

    stock_items = [
        ("site_nit_main_gate", "blanket#default", "blanket", 15, None),
        ("site_nit_main_gate", "jacket#default", "jacket", 8, None),
        ("site_nit_main_gate", "food#valid_6h", "food", 6, epoch + 6 * 3600),
        ("site_nit_hostel", "blanket#default", "blanket", 10, None),
        ("site_nit_hostel", "food#expired_1h", "food", 8, epoch - 3600),
    ]
    with table("STOCK_TABLE").batch_writer() as batch:
        for sid, skey, itype, avail, exp in stock_items:
            batch.put_item(
                Item={
                    "siteId": sid,
                    "stockKey": skey,
                    "itemType": itype,
                    "available": avail,
                    "expiresAtEpoch": exp,
                    "updatedAt": ts,
                }
            )

    needs_items = [
        ("site_raipur_jn", "blanket#people", "blanket", "people", 20, 3, epoch - 86400),
        ("site_vivekanand_ashram", "blanket#people", "blanket", "people", 15, 2, epoch),
        ("site_aiims_gate", "jacket#people", "jacket", "people", 10, 3, epoch - 2 * 86400),
        ("site_saraswatinagar_spot", "food#animals", "food", "animals", 6, 1, epoch),
        ("site_mekahara_gate", "food#animals", "food", "animals", 4, 2, epoch),
    ]
    with table("NEEDS_TABLE").batch_writer() as batch:
        for sid, nkey, itype, tgroup, out, urg, unmet in needs_items:
            batch.put_item(
                Item={
                    "siteId": sid,
                    "needKey": nkey,
                    "itemType": itype,
                    "targetGroup": tgroup,
                    "outstanding": out,
                    "urgency": urg,
                    "unmetSinceEpoch": unmet,
                    "overclaimedQty": 0,
                    "note": None,
                    "updatedAt": ts,
                }
            )

    table("PLANNER_STATE_TABLE").put_item(
        Item={
            "stateId": "PLANNER_LOCK",
            "planVersion": 0,
            "isRunning": False,
            "needsRerun": False,
            "unmetTotal": 10,
            "availableTotal": 31,
            "neededTotal": 41,
            "lockAcquiredAtEpoch": 0,
        }
    )
    # Rich seed combining real survey.json messages, live teams, and full lifecycle states
    drafts_tbl = table("DRAFTS_TABLE")
    for dr in [
        {
            "draftId": "drf_seed_1",
            "rawText": "station road shed me 7 food packets aur bhej do, kuch log aur aa gaye hain",
            "language": "hinglish",
            "source": "message",
            "parsed": {"intent": "need", "itemType": "food", "qty": 7, "urgency": 3, "siteId": "site_raipur_jn", "targetGroup": "people"},
            "status": "pending",
            "createdAt": ts,
        },
        {
            "draftId": "drf_seed_2",
            "rawText": "अरे भाई, हॉस्पिटल के सामने जो आवारा कुत्ते बैठे हैं ठंड में, उनके लिए 6 पैकेट खाना चाहिए",
            "language": "hi",
            "source": "voice",
            "parsed": {"intent": "need", "itemType": "food", "qty": 6, "urgency": 2, "siteId": "site_mekahara_gate", "targetGroup": "animals"},
            "status": "pending",
            "createdAt": ts,
        },
        {
            "draftId": "drf_seed_3",
            "rawText": "Bhai 27 kmbl rkhe h hostel road cycle stand pr, tmrw pick kr lena",
            "language": "hinglish",
            "source": "message",
            "parsed": {"intent": "stock_offer", "itemType": "blanket", "qty": 27, "siteId": "site_nit_hostel"},
            "status": "pending",
            "createdAt": ts,
        },
        {
            "draftId": "drf_seed_4",
            "rawText": "yaar vivekanand ashram shed pe 4 food packets bhejdo na aaj raat",
            "language": "hinglish",
            "source": "message",
            "parsed": {"intent": "need", "itemType": "food", "qty": 4, "urgency": 2, "siteId": "site_vivekanand_ashram", "targetGroup": "people"},
            "status": "pending",
            "createdAt": ts,
        },
    ]:
        drafts_tbl.put_item(Item=dr)

    reports_tbl = table("REPORTS_TABLE")
    for rp in [
        {"reportId": "rep_seed_1", "siteName": "Telibandha Marine Drive Spot", "siteId": "site_telibandha_spot", "landmark": "Ring Road / Lakefront", "targetGroup": "people", "itemType": "blanket", "qty": 8, "urgency": 3, "reportedBy": "Rohan", "status": "new", "createdAt": ts},
        {"reportId": "rep_seed_2", "siteName": "AIIMS Raipur Night Shelter", "siteId": "site_aiims_gate", "landmark": "Tatibandh G.E. Road", "targetGroup": "people", "itemType": "jacket", "qty": 6, "urgency": 2, "reportedBy": "Neha", "status": "approved", "createdAt": ts},
        {"reportId": "rep_seed_3", "siteName": "Saraswatinagar Station Spot", "siteId": "site_saraswatinagar_spot", "landmark": "Rear Campus Railway Gate", "targetGroup": "animals", "itemType": "food", "qty": 4, "urgency": 1, "reportedBy": "Kabir", "status": "rejected", "rejectionReason": "Already covered", "createdAt": ts},
    ]:
        reports_tbl.put_item(Item=rp)

    pickups_tbl = table("PICKUPS_TABLE")
    for pk in [
        {
            "pickupId": "pk_live_1",
            "fromSiteId": "site_nit_main_gate",
            "fromSiteName": "NIT Raipur Main Gate",
            "toSiteId": "site_raipur_jn",
            "toSiteName": "Raipur Junction Rain Basera",
            "itemType": "blanket",
            "targetGroup": "people",
            "qty": 10,
            "status": "collected",
            "leadVolunteer": "Asha",
            "teamMembers": ["Asha", "Ravi"],
            "urgency": 3,
            "priorityScore": 4,
            "weatherReason": "Cold night forecast (9.2°C <= 10.0°C)",
            "distanceUnits": 27,
            "claimedAtEpoch": epoch - 600,
            "collectedAtEpoch": epoch - 240,
            "createdAt": ts,
            "updatedAt": ts,
        },
        {
            "pickupId": "pk_live_2",
            "fromSiteId": "site_nit_hostel",
            "fromSiteName": "NIT Hostel Road",
            "toSiteId": "site_vivekanand_ashram",
            "toSiteName": "Vivekanand Ashram Rain Basera",
            "itemType": "blanket",
            "targetGroup": "people",
            "qty": 6,
            "status": "claimed",
            "leadVolunteer": "Imran",
            "teamMembers": ["Imran"],
            "urgency": 3,
            "priorityScore": 3,
            "escalated": True,
            "distanceUnits": 22,
            "claimedAtEpoch": epoch - 300,
            "createdAt": ts,
            "updatedAt": ts,
        },
        {
            "pickupId": "pk_done_1",
            "fromSiteId": "site_nit_main_gate",
            "fromSiteName": "NIT Raipur Main Gate",
            "toSiteId": "site_aiims_gate",
            "toSiteName": "AIIMS Raipur Night Shelter",
            "itemType": "jacket",
            "targetGroup": "people",
            "qty": 5,
            "status": "delivered",
            "leadVolunteer": "Neha",
            "teamMembers": ["Neha", "Kabir"],
            "urgency": 2,
            "priorityScore": 2,
            "distanceUnits": 28,
            "claimedAtEpoch": epoch - 3600,
            "collectedAtEpoch": epoch - 2400,
            "deliveredAtEpoch": epoch - 900,
            "createdAt": ts,
            "updatedAt": ts,
        },
    ]:
        pickups_tbl.put_item(Item=pk)

    if os.environ.get("SHARING_TABLE"):
        table("SHARING_TABLE").put_item(Item={"pickupId": "pk_live_1", "userId": "Asha", "active": True, "consentAt": ts})
    if os.environ.get("LOCATIONS_TABLE"):
        table("LOCATIONS_TABLE").put_item(Item={"pickupId": "pk_live_1", "ts": epoch, "userId": "Asha", "lat": to_decimal(21.2531), "lng": to_decimal(81.6175), "etaMinutes": 11, "distanceToShelterM": 1350, "expiresAtEpoch": epoch + 7200})

    log_update("Asha", "COLLECT", "Collected 10 blankets from NIT Raipur Main Gate for Raipur Junction Rain Basera", "pk_live_1")
    log_update("Neha", "DELIVER", "Delivered 5 jackets to AIIMS Raipur Night Shelter", "pk_done_1")
    log_update("WeatherForecast", "WEATHER_BOOST", "Cold night forecast (9.2°C <= 10.0°C) — priority boosted")
    log_update("system", "REPLAN", "Full dataset seeded (real survey.json drafts, 8 Raipur sites, live GPS & pickups)")

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "backend"))

from planner.solver import solve_min_cost_flow


def _sites():
    # A is ~1 km from X; B is ~4 km from X; C is ~5 km from A
    return {
        "A": {"siteId": "A", "name": "Store A", "lat": 21.2500, "lng": 81.6000},
        "B": {"siteId": "B", "name": "Store B", "lat": 21.2500, "lng": 81.6380},
        "X": {"siteId": "X", "name": "Shelter X", "lat": 21.2500, "lng": 81.6095},
        "S1": {"siteId": "S1", "name": "Shelter S1", "lat": 21.2500, "lng": 81.6095},
        "S2": {"siteId": "S2", "name": "Shelter S2", "lat": 21.2500, "lng": 81.6480},
    }


def test_t1_enough_stock():
    sites = _sites()
    stock = [
        {"siteId": "A", "stockKey": "blanket#default", "itemType": "blanket", "available": 20},
        {"siteId": "B", "stockKey": "blanket#default", "itemType": "blanket", "available": 20},
    ]
    needs = [
        {"siteId": "X", "needKey": "blanket#people", "itemType": "blanket", "targetGroup": "people", "outstanding": 15, "urgency": 2},
    ]
    sugs, summary = solve_min_cost_flow(sites, stock, needs, 1_700_000_000)
    assert summary["unmet"] == 0
    assert len(sugs) == 1
    assert sugs[0]["fromSiteId"] == "A"
    assert sugs[0]["toSiteId"] == "X"
    assert sugs[0]["qty"] == 15


def test_t2_short_stock_mixed_urgencies():
    sites = _sites()
    stock = [{"siteId": "A", "stockKey": "blanket#default", "itemType": "blanket", "available": 20}]
    needs = [
        {"siteId": "S1", "needKey": "blanket#people", "itemType": "blanket", "targetGroup": "people", "outstanding": 20, "urgency": 1},
        {"siteId": "S2", "needKey": "blanket#people", "itemType": "blanket", "targetGroup": "people", "outstanding": 20, "urgency": 3},
    ]
    sugs, summary = solve_min_cost_flow(sites, stock, needs, 1_700_000_000)
    assert summary["unmet"] == 20
    assert len(sugs) == 1
    assert sugs[0]["toSiteId"] == "S2"
    assert sugs[0]["qty"] == 20


def test_t3_zero_usable_stock_expired_food():
    now = 1_700_000_000
    sites = _sites()
    stock = [
        {"siteId": "A", "stockKey": "food#exp", "itemType": "food", "available": 8, "expiresAtEpoch": now + 1800},
    ]
    needs = [
        {"siteId": "X", "needKey": "food#people", "itemType": "food", "targetGroup": "people", "outstanding": 10, "urgency": 2},
    ]
    sugs, summary = solve_min_cost_flow(sites, stock, needs, now)
    assert sugs == []
    assert summary["available"] == 0
    assert summary["unmet"] == 10


def test_t4_need_reduced_below_claimed_leaves_zero_outstanding():
    sites = _sites()
    stock = [{"siteId": "A", "stockKey": "blanket#default", "itemType": "blanket", "available": 10}]
    needs = [
        {"siteId": "S1", "needKey": "blanket#people", "itemType": "blanket", "targetGroup": "people", "outstanding": 0, "urgency": 2, "overclaimedQty": 5},
    ]
    sugs, summary = solve_min_cost_flow(sites, stock, needs, 1_700_000_000)
    assert sugs == []
    assert summary["needed"] == 0
    assert summary["unmet"] == 0


def test_t5_equal_distance_waiting_bonus_wins():
    now = 1_700_000_000
    sites = {
        "A": {"siteId": "A", "name": "Store A", "lat": 21.2500, "lng": 81.6000},
        "S1": {"siteId": "S1", "name": "S1", "lat": 21.2500, "lng": 81.6190},
        "S2": {"siteId": "S2", "name": "S2", "lat": 21.2500, "lng": 81.5810},
    }
    stock = [{"siteId": "A", "stockKey": "blanket#default", "itemType": "blanket", "available": 10}]
    needs = [
        {"siteId": "S1", "needKey": "blanket#people", "itemType": "blanket", "targetGroup": "people", "outstanding": 10, "urgency": 2, "unmetSinceEpoch": now},
        {"siteId": "S2", "needKey": "blanket#people", "itemType": "blanket", "targetGroup": "people", "outstanding": 10, "urgency": 2, "unmetSinceEpoch": now - 2 * 86400},
    ]
    sugs, summary = solve_min_cost_flow(sites, stock, needs, now)
    assert len(sugs) == 1
    assert sugs[0]["toSiteId"] == "S2"
    assert sugs[0]["priorityScore"] == 4
    assert sugs[0]["qty"] == 10

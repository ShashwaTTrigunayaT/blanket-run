import sys
from pathlib import Path
from unittest.mock import MagicMock, patch

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "backend"))

from escalation.handler import lambda_handler  # noqa: E402


def test_remind_stops_when_pickup_already_claimed():
    mock_tbl = MagicMock()
    mock_tbl.get_item.return_value = {"Item": {"pickupId": "pk_1", "status": "claimed"}}
    with patch("escalation.handler.table", return_value=mock_tbl):
        res = lambda_handler({"pickupId": "pk_1", "action": "remind"})
    assert res["stillUnclaimed"] is False


def test_remind_broadcasts_when_pickup_still_suggested():
    mock_tbl = MagicMock()
    mock_tbl.get_item.return_value = {
        "Item": {"pickupId": "pk_2", "status": "suggested", "qty": 10, "itemType": "blanket", "toSiteName": "ISBT"}
    }
    with patch("escalation.handler.table", return_value=mock_tbl), \
         patch("escalation.handler._broadcast_ws", return_value=2) as mock_ws, \
         patch("escalation.handler.log_update"):
        res = lambda_handler({"pickupId": "pk_2", "action": "remind", "alertWaitSec": 90})
    assert res["stillUnclaimed"] is True
    assert res["alertWaitSec"] == 90
    mock_ws.assert_called_once()
    assert mock_ws.call_args[0][0] == "PICKUP_REMINDER"


def test_alert_marks_escalated_and_notifies_coordinators():
    mock_tbl = MagicMock()
    mock_tbl.get_item.return_value = {
        "Item": {"pickupId": "pk_3", "status": "suggested", "qty": 5, "itemType": "food", "toSiteName": "Station"}
    }
    with patch("escalation.handler.table", return_value=mock_tbl), \
         patch("escalation.handler._broadcast_ws", return_value=1) as mock_ws, \
         patch("escalation.handler.log_update"):
        res = lambda_handler({"pickupId": "pk_3", "action": "alert"})
    assert res["escalated"] is True
    mock_tbl.update_item.assert_called_once()
    assert mock_ws.call_args[0][0] == "PICKUP_ESCALATED"
    assert mock_ws.call_args[1]["target_roles"] == {"coordinator"}

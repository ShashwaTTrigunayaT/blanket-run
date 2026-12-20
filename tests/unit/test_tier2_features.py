import sys
from pathlib import Path
from unittest.mock import MagicMock, patch

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "backend"))

from weather.handler import lambda_handler as weather_handler  # noqa: E402


def test_cold_night_forecast_boosts_active_needs():
    mock_tbl = MagicMock()
    mock_tbl.scan.return_value = {
        "Items": [
            {"siteId": "s1", "needKey": "blanket#people", "outstanding": 5},
            {"siteId": "s2", "needKey": "blanket#people", "outstanding": 0},
        ]
    }
    with patch("weather.handler.table", return_value=mock_tbl), \
         patch("weather.handler.log_update"), \
         patch("weather.handler.trigger_replan", return_value={"planVersion": 2}) as mock_replan:
        res = weather_handler({"mockTempC": 7.5})

    assert res["ok"] is True
    assert res["coldNight"] is True
    assert res["updatedNeeds"] == 1
    mock_tbl.update_item.assert_called_once()
    mock_replan.assert_called_once_with("weather-forecast")


def test_warm_night_forecast_does_not_replan():
    mock_tbl = MagicMock()
    mock_tbl.scan.return_value = {
        "Items": [{"siteId": "s1", "needKey": "blanket#people", "outstanding": 5}]
    }
    with patch("weather.handler.table", return_value=mock_tbl), \
         patch("weather.handler.log_update"), \
         patch("weather.handler.trigger_replan") as mock_replan:
        res = weather_handler({"mockTempC": 16.0})

    assert res["ok"] is True
    assert res["coldNight"] is False
    mock_replan.assert_not_called()

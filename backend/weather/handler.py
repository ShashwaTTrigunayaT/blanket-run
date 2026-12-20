import json
import os
import urllib.request

from shared.db import log_update, now_iso, table, to_decimal
from planner.solver import trigger_replan


def fetch_min_temp_c(lat: float = 21.2514, lng: float = 81.6296) -> float | None:
    """Fetch tonight's minimum temperature (°C) from Open-Meteo (no API key required)."""
    url = (
        f"https://api.open-meteo.com/v1/forecast"
        f"?latitude={lat}&longitude={lng}&daily=temperature_2m_min&timezone=auto&forecast_days=1"
    )
    try:
        with urllib.request.urlopen(url, timeout=8) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        temps = (data.get("daily") or {}).get("temperature_2m_min") or []
        if temps:
            return float(temps[0])
    except Exception:
        return None
    return None


def lambda_handler(event: dict, context=None) -> dict:
    threshold_c = float(os.environ.get("COLD_NIGHT_THRESHOLD_C", "10.0"))
    lat = float(event.get("lat", os.environ.get("DEFAULT_LAT", "21.2514")))
    lng = float(event.get("lng", os.environ.get("DEFAULT_LNG", "81.6296")))

    min_temp = event.get("mockTempC")
    if min_temp is None:
        min_temp = fetch_min_temp_c(lat, lng)
    else:
        min_temp = float(min_temp)

    if min_temp is None:
        return {"ok": False, "reason": "Weather API unavailable"}

    is_cold = min_temp <= threshold_c
    boost = 1 if is_cold else 0
    reason = f"Cold night forecast ({min_temp:.1f}°C <= {threshold_c:.1f}°C)" if is_cold else ""

    needs_tbl = table("NEEDS_TABLE")
    needs = needs_tbl.scan().get("Items", [])
    updated = 0
    for n in needs:
        if int(n.get("outstanding", 0)) <= 0:
            continue
        needs_tbl.update_item(
            Key={"siteId": n["siteId"], "needKey": n["needKey"]},
            UpdateExpression="SET weatherBoost = :wb, weatherReason = :wr, forecastTempC = :tc, updatedAt = :iso",
            ExpressionAttributeValues={
                ":wb": boost,
                ":wr": reason,
                ":tc": to_decimal(min_temp),
                ":iso": now_iso(),
            },
        )
        updated += 1

    replan_res = None
    if is_cold and updated > 0:
        log_update("WEATHER_BOOST", "WeatherForecast", f"{reason} — boosted {updated} active needs")
        replan_res = trigger_replan("weather-forecast")

    return {
        "ok": True,
        "minTempC": min_temp,
        "thresholdC": threshold_c,
        "coldNight": is_cold,
        "updatedNeeds": updated,
        "replan": replan_res,
    }

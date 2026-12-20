import math


def haversine_m(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Return straight-line distance in meters between two lat/lng points."""
    r = 6_371_000.0
    p1, p2 = math.radians(float(lat1)), math.radians(float(lat2))
    dp = math.radians(float(lat2) - float(lat1))
    dl = math.radians(float(lng2) - float(lng1))
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def distance_units_100m(lat1: float, lng1: float, lat2: float, lng2: float) -> int:
    """Convert straight-line distance to integer units of 100 m (minimum 1)."""
    return max(1, round(haversine_m(lat1, lng1, lat2, lng2) / 100.0))

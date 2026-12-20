import React, { useEffect, useRef } from 'react';

export default function LiveRoadMap({ team }) {
  const mapRef = useRef(null);
  const instanceRef = useRef(null);

  useEffect(() => {
    const L = window.L;
    if (!L || !mapRef.current || team?.lat == null || team?.lng == null) return;
    if (instanceRef.current) {
      instanceRef.current.remove();
      instanceRef.current = null;
    }

    const fromLat = Number(team.fromSite?.lat ?? team.lat);
    const fromLng = Number(team.fromSite?.lng ?? team.lng);
    const toLat = Number(team.toSite?.lat ?? team.lat);
    const toLng = Number(team.toSite?.lng ?? team.lng);

    const map = L.map(mapRef.current, { zoomControl: true }).setView([team.lat, team.lng], 14);
    instanceRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
    }).addTo(map);

    const scooterIcon = L.divIcon({
      html: '<div style="background:#DB2777;color:#fff;width:34px;height:34px;border-radius:9999px;display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.35);font-size:17px;">🛵</div>',
      className: '',
      iconSize: [34, 34],
      iconAnchor: [17, 17],
    });

    L.circleMarker([fromLat, fromLng], { radius: 7, color: '#1B7F4D', fillColor: '#1B7F4D', fillOpacity: 1 })
      .bindPopup(`Pickup: ${team.fromSite?.name || 'Origin'}`)
      .addTo(map);
    L.circleMarker([toLat, toLng], { radius: 7, color: '#B85CB8', fillColor: '#D473D4', fillOpacity: 1 })
      .bindPopup(`Shelter: ${team.toSite?.name || 'Destination'}`)
      .addTo(map);
    L.marker([team.lat, team.lng], { icon: scooterIcon })
      .bindPopup(`${team.leadName} · ~${team.etaMinutes ?? '?'} min`)
      .addTo(map);

    const bounds = L.latLngBounds([[fromLat, fromLng], [team.lat, team.lng], [toLat, toLng]]);
    map.fitBounds(bounds.pad(0.25));

    fetch(`https://router.project-osrm.org/route/v1/driving/${fromLng},${fromLat};${team.lng},${team.lat};${toLng},${toLat}?overview=full&geometries=geojson`)
      .then((r) => r.json())
      .then((d) => {
        const coords = d?.routes?.[0]?.geometry?.coordinates;
        if (coords?.length && instanceRef.current === map) {
          L.polyline(coords.map(([lng, lat]) => [lat, lng]), { color: '#DB2777', weight: 4, opacity: 0.9 }).addTo(map);
        }
      })
      .catch(() => {
        if (instanceRef.current === map) {
          L.polyline([[fromLat, fromLng], [team.lat, team.lng], [toLat, toLng]], { color: '#DB2777', weight: 3, dashArray: '6 6' }).addTo(map);
        }
      });

    return () => {
      if (instanceRef.current) {
        instanceRef.current.remove();
        instanceRef.current = null;
      }
    };
  }, [team?.pickupId, team?.lat, team?.lng]);

  return <div ref={mapRef} className="w-full h-72 rounded-card border border-border overflow-hidden shadow-card z-0" />;
}

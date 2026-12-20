const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const WS_URL = import.meta.env.VITE_WS_URL || '';

export function getAuthHeaders(session) {
  const h = { 'Content-Type': 'application/json' };
  if (session?.token) h['Authorization'] = `Bearer ${session.token}`;
  if (session?.name) h['X-User-Name'] = session.name;
  if (session?.role) h['X-User-Role'] = session.role;
  if (session?.accessCode) h['X-Access-Code'] = session.accessCode;
  return h;
}

export async function apiFetch(path, options = {}, session = null) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...getAuthHeaders(session),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export function buildWhatsAppUrl(pickup) {
  const dateStr = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  const text = [
    `Blanket Run Pickup (${dateStr})`,
    `Items: ${pickup.qty} ${pickup.itemType} (${pickup.targetGroup || 'people'})`,
    `Pick up from: ${pickup.fromSiteName}`,
    `Deliver to: ${pickup.toSiteName}`,
    `Status: ${pickup.status.toUpperCase()}${pickup.leadVolunteer ? ` (Lead: ${pickup.leadVolunteer})` : ''}`,
  ].join('\n');
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function connectLiveSocket(session, onEvent) {
  if (!WS_URL || !session?.name) return null;
  const params = new URLSearchParams({
    role: session.role || 'volunteer',
    name: session.name,
    ...(session.token ? { token: session.token } : {}),
    ...(session.accessCode ? { accessCode: session.accessCode } : {}),
  });
  const ws = new WebSocket(`${WS_URL}?${params.toString()}`);
  ws.onmessage = (ev) => {
    try {
      onEvent(JSON.parse(ev.data));
    } catch {
      // ignore non-JSON frames
    }
  };
  return ws;
}

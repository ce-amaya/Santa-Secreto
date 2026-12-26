import texts from './config/texts.json';
const BASE = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000/api' : '/api');
export async function api(path, { method = 'GET', body, session } = {}) {
  let res;
  try {
    res = await fetch(`${BASE}/sorteos${path}`, {
      method,
      headers: { 'Content-Type': 'application/json',
        'x-room-code': session?.code ?? '', 'x-owner-token': session?.ownerToken ?? '' },
      body: body && JSON.stringify(body),
    });
  } catch { throw new Error(texts.offline); }
  const data = res.status === 204 ? null : await res.json();
  if (!res.ok) throw Object.assign(new Error(data.error), { status: res.status });
  return data;
}

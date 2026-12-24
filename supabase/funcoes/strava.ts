// Pulse — função "strava": conecta a conta do Strava e busca atividades.
// Segredos usados: STRAVA_CLIENT_ID, STRAVA_CLIENT_SECRET, APP_URL (endereço do seu app, ex.: https://meu-pulse.netlify.app)
// IMPORTANTE: nesta função, desligue "Verify JWT" (o Strava chama o retorno sem login). A checagem é feita aqui dentro.
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const URL_ = Deno.env.get('SUPABASE_URL')!, SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, ANON = Deno.env.get('SUPABASE_ANON_KEY')!;
const CID = Deno.env.get('STRAVA_CLIENT_ID') || '', SECRET = Deno.env.get('STRAVA_CLIENT_SECRET') || '';
const APP = (Deno.env.get('APP_URL') || '').replace(/\/$/, '');
const API = 'https://www.strava.com/api/v3';

async function userFrom(req: Request) {
  const auth = req.headers.get('Authorization') || '';
  if (!auth.startsWith('Bearer ')) return null;
  const r = await fetch(URL_ + '/auth/v1/user', { headers: { apikey: ANON, Authorization: auth } });
  const u = r.ok ? await r.json() : null;
  return u && u.id ? u : null;
}
const db = (path: string, init: RequestInit = {}) => fetch(URL_ + '/rest/v1/' + path, { ...init, headers: { apikey: SERVICE, Authorization: 'Bearer ' + SERVICE, 'Content-Type': 'application/json', ...(init.headers || {}) } });

async function tokenFor(userId: string) {
  const r = await db(`strava_tokens?user_id=eq.${userId}&select=*`);
  const t = r.ok ? (await r.json())[0] : null;
  if (!t) return null;
  if (t.expires_at - 120 > Date.now() / 1000) return t;
  const rr = await fetch('https://www.strava.com/oauth/token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ client_id: CID, client_secret: SECRET, grant_type: 'refresh_token', refresh_token: t.refresh_token }) });
  if (!rr.ok) return null;
  const n = await rr.json();
  const upd = { access_token: n.access_token, refresh_token: n.refresh_token, expires_at: n.expires_at };
  await db(`strava_tokens?user_id=eq.${userId}`, { method: 'PATCH', body: JSON.stringify(upd) });
  return { ...t, ...upd };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (!CID || !SECRET) return json({ error: 'not_configured' }, 501);
  const u = new URL(req.url), action = u.searchParams.get('action') || '';

  // retorno do Strava depois que a pessoa autoriza
  if (action === 'callback') {
    const code = u.searchParams.get('code'), state = u.searchParams.get('state') || '';
    const back = (q: string) => new Response(null, { status: 302, headers: { Location: APP + '/?strava=' + q + '#corrida' } });
    if (!code) return back('cancelado');
    const nr = await db(`strava_oauth?nonce=eq.${encodeURIComponent(state)}&select=user_id,created_at`);
    const row = nr.ok ? (await nr.json())[0] : null;
    await db(`strava_oauth?nonce=eq.${encodeURIComponent(state)}`, { method: 'DELETE' });
    if (!row || Date.now() - Date.parse(row.created_at) > 15 * 60 * 1000) return back('expirou');
    const tr = await fetch('https://www.strava.com/oauth/token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ client_id: CID, client_secret: SECRET, code, grant_type: 'authorization_code' }) });
    if (!tr.ok) return back(tr.status === 403 ? 'limite' : 'erro');
    const t = await tr.json();
    await db('strava_tokens?on_conflict=user_id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates' }, body: JSON.stringify({ user_id: row.user_id, athlete_id: t.athlete?.id, athlete_name: [t.athlete?.firstname, t.athlete?.lastname].filter(Boolean).join(' '), access_token: t.access_token, refresh_token: t.refresh_token, expires_at: t.expires_at }) });
    return back('ok');
  }

  const user = await userFrom(req);
  if (!user) return json({ error: 'not_signed_in' }, 401);

  if (action === 'start') {
    const nonce = crypto.randomUUID();
    await db('strava_oauth', { method: 'POST', body: JSON.stringify({ nonce, user_id: user.id }) });
    const cb = URL_ + '/functions/v1/strava?action=callback';
    const url = 'https://www.strava.com/oauth/mobile/authorize?' + new URLSearchParams({ client_id: CID, redirect_uri: cb, response_type: 'code', approval_prompt: 'auto', scope: 'read,activity:read_all', state: nonce });
    return json({ url });
  }
  if (action === 'status') {
    const r = await db(`strava_tokens?user_id=eq.${user.id}&select=athlete_name`);
    const t = r.ok ? (await r.json())[0] : null;
    return json({ connected: !!t, athlete: t?.athlete_name || '' });
  }
  if (action === 'disconnect') {
    const t = await tokenFor(user.id);
    if (t) await fetch('https://www.strava.com/oauth/deauthorize', { method: 'POST', headers: { Authorization: 'Bearer ' + t.access_token } });
    await db(`strava_tokens?user_id=eq.${user.id}`, { method: 'DELETE' });
    return json({ ok: true });
  }
  const t = await tokenFor(user.id);
  if (!t) return json({ error: 'not_connected' }, 404);
  if (action === 'activities') {
    const after = u.searchParams.get('after') || '0';
    const r = await fetch(`${API}/athlete/activities?per_page=30&after=${encodeURIComponent(after)}`, { headers: { Authorization: 'Bearer ' + t.access_token } });
    return json(r.ok ? await r.json() : { error: 'strava', status: r.status }, r.ok ? 200 : 502);
  }
  if (action === 'streams') {
    const id = (u.searchParams.get('id') || '').replace(/\D/g, '');
    const r = await fetch(`${API}/activities/${id}/streams?keys=latlng,time,distance&key_by_type=true`, { headers: { Authorization: 'Bearer ' + t.access_token } });
    return json(r.ok ? await r.json() : { error: 'strava', status: r.status }, r.ok ? 200 : 502);
  }
  return json({ error: 'unknown_action' }, 400);
});

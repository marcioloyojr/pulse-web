// Pulse — função "passos": recebe os passos do app Saúde do iPhone (enviados por um Atalho).
// IMPORTANTE: nesta função, desligue "Verify JWT" (o Atalho chama sem login, com a sua chave pessoal).
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const text = (t: string, status = 200) => new Response(t, { status, headers: { ...CORS, 'Content-Type': 'text/plain; charset=utf-8' } });
const URL_ = Deno.env.get('SUPABASE_URL')!, SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, ANON = Deno.env.get('SUPABASE_ANON_KEY')!;
const db = (path: string, init: RequestInit = {}) => fetch(URL_ + '/rest/v1/' + path, { ...init, headers: { apikey: SERVICE, Authorization: 'Bearer ' + SERVICE, 'Content-Type': 'application/json', ...(init.headers || {}) } });
async function userFrom(req: Request) {
  const auth = req.headers.get('Authorization') || '';
  if (!auth.startsWith('Bearer ')) return null;
  const r = await fetch(URL_ + '/auth/v1/user', { headers: { apikey: ANON, Authorization: auth } });
  const u = r.ok ? await r.json() : null;
  return u && u.id ? u : null;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const u = new URL(req.url), action = u.searchParams.get('action') || '';

  // o app pede (ou recria) a chave pessoal usada no Atalho
  if (action === 'key' || action === 'newkey') {
    const user = await userFrom(req);
    if (!user) return json({ error: 'not_signed_in' }, 401);
    if (action === 'key') {
      const r = await db(`step_keys?user_id=eq.${user.id}&select=key`);
      const row = r.ok ? (await r.json())[0] : null;
      if (row) return json({ key: row.key });
    }
    const key = crypto.randomUUID().replace(/-/g, '');
    await db(`step_keys?user_id=eq.${user.id}`, { method: 'DELETE' });
    await db('step_keys', { method: 'POST', body: JSON.stringify({ key, user_id: user.id }) });
    return json({ key });
  }

  // o Atalho manda: ?k=CHAVE&n=PASSOS&d=AAAA-MM-DD (a data é opcional)
  let body: Record<string, unknown> = {};
  if (req.method === 'POST') { try { body = await req.json(); } catch { /* aceita só a URL */ } }
  const k = String(u.searchParams.get('k') || body.k || '').replace(/[^a-f0-9]/gi, '');
  const n = Math.round(Number(String(u.searchParams.get('n') ?? body.n ?? '').replace(/[^\d.]/g, '')));
  let d = String(u.searchParams.get('d') || body.d || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) { const br = new Date(Date.now() - 3 * 3600 * 1000); d = br.toISOString().slice(0, 10); }
  if (!k || !isFinite(n) || n < 0 || n > 150000) return text('Pulse: dados inválidos. Confira o link do Atalho.', 400);
  const kr = await db(`step_keys?key=eq.${k}&select=user_id`);
  const owner = kr.ok ? (await kr.json())[0]?.user_id : null;
  if (!owner) return text('Pulse: chave não encontrada. Gere o link de novo no app.', 404);
  const path = `data/users/${owner}/steps`;
  const cr = await db(`docs?path=eq.${encodeURIComponent(path)}&select=data`);
  const cur = cr.ok ? ((await cr.json())[0]?.data || {}) : {};
  const days: Record<string, number> = cur.d || {};
  days[d] = Math.max(days[d] || 0, n);
  // guarda só os últimos 120 dias
  Object.keys(days).sort().slice(0, -120).forEach((x) => delete days[x]);
  await db('docs?on_conflict=path', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates' }, body: JSON.stringify({ path, parent: `data/users/${owner}`, owner, data: { d: days, updated: Date.now() } }) });
  return text(`Pulse: ${n} passos salvos em ${d.split('-').reverse().join('/')}.`);
});

// Pulse — função "ai": leva os pedidos do app ao Claude (API da Anthropic) sem expor a sua chave.
// Segredos usados: ANTHROPIC_API_KEY (obrigatório para ligar a IA), AI_MODEL (opcional), AI_DAILY_LIMIT (opcional, padrão 60).
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const URL_ = Deno.env.get('SUPABASE_URL')!, SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, ANON = Deno.env.get('SUPABASE_ANON_KEY')!;

async function userFrom(req: Request) {
  const auth = req.headers.get('Authorization') || '';
  if (!auth.startsWith('Bearer ')) return null;
  const r = await fetch(URL_ + '/auth/v1/user', { headers: { apikey: ANON, Authorization: auth } });
  return r.ok ? await r.json() : null;
}
const db = (path: string, init: RequestInit = {}) => fetch(URL_ + '/rest/v1/' + path, { ...init, headers: { apikey: SERVICE, Authorization: 'Bearer ' + SERVICE, 'Content-Type': 'application/json', ...(init.headers || {}) } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const key = Deno.env.get('ANTHROPIC_API_KEY');
  if (!key) return json({ error: 'no_key' }, 501);
  const user = await userFrom(req);
  if (!user || !user.id) return json({ error: 'not_signed_in' }, 401);

  // limite diário por pessoa, para a conta não sair do controle
  const limit = +(Deno.env.get('AI_DAILY_LIMIT') || 60);
  const today = new Date().toISOString().slice(0, 10);
  const ur = await db(`ai_usage?user_id=eq.${user.id}&day=eq.${today}&select=n`);
  const used = ur.ok ? ((await ur.json())[0]?.n || 0) : 0;
  if (used >= limit) return json({ error: 'daily_limit' }, 429);
  await db('ai_usage?on_conflict=user_id,day', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates' }, body: JSON.stringify({ user_id: user.id, day: today, n: used + 1 }) });

  let body: { prompt?: string; messages?: { role: string; content: string }[]; images?: { data: string; type: string }[]; json?: boolean; max_tokens?: number };
  try { body = await req.json(); } catch { return json({ error: 'bad_request' }, 400); }
  const images = (body.images || []).slice(0, 2).filter((i) => i && i.data && /^image\/(jpeg|png|webp|gif)$/.test(i.type));
  let messages = body.messages && body.messages.length ? body.messages.slice(-12) : [{ role: 'user', content: String(body.prompt || '').slice(0, 12000) }];
  if (images.length) {
    const last = messages[messages.length - 1];
    messages = [...messages.slice(0, -1), { role: 'user', content: [...images.map((i) => ({ type: 'image', source: { type: 'base64', media_type: i.type, data: i.data } })), { type: 'text', text: String(last.content) }] as unknown as string }];
  }
  const system = 'Você é o assistente do app Pulse (treino, dieta, corrida e esportes). Responda em português do Brasil.' + (body.json ? ' Responda SOMENTE com JSON válido, sem texto antes ou depois e sem blocos de código.' : '');
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: Deno.env.get('AI_MODEL') || 'claude-sonnet-5-5', max_tokens: Math.min(body.max_tokens || 1500, 3000), system, messages })
  });
  if (!r.ok) return json({ error: 'upstream', status: r.status, detail: (await r.text()).slice(0, 300) }, 502);
  const out = await r.json();
  const text = (out.content || []).filter((c: { type: string }) => c.type === 'text').map((c: { text: string }) => c.text).join('').trim();
  return json({ text });
});

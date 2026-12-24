// Pulse — função "push": notificações no celular (lembretes do Pulso).
// Não precisa de segredo: as chaves de notificação são criadas sozinhas na primeira vez.
// IMPORTANTE: nesta função, desligue "Verify JWT" (o agendamento chama sem login). A checagem é feita aqui dentro.
import webpush from 'npm:web-push@3.6.7';

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const URL_ = Deno.env.get('SUPABASE_URL')!, SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, ANON = Deno.env.get('SUPABASE_ANON_KEY')!;
const db = (path: string, init: RequestInit = {}) => fetch(URL_ + '/rest/v1/' + path, { ...init, headers: { apikey: SERVICE, Authorization: 'Bearer ' + SERVICE, 'Content-Type': 'application/json', ...(init.headers || {}) } });
async function userFrom(req: Request) {
  const auth = req.headers.get('Authorization') || '';
  if (!auth.startsWith('Bearer ')) return null;
  const r = await fetch(URL_ + '/auth/v1/user', { headers: { apikey: ANON, Authorization: auth } });
  const u = r.ok ? await r.json() : null;
  return u && u.id ? u : null;
}
async function config(key: string) { const r = await db(`app_config?key=eq.${key}&select=value`); return r.ok ? (await r.json())[0]?.value ?? null : null; }
async function setConfig(key: string, value: unknown) { await db('app_config?on_conflict=key', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates' }, body: JSON.stringify({ key, value }) }); }
async function vapid() {
  let k = await config('vapid');
  if (!k) { k = webpush.generateVAPIDKeys(); await setConfig('vapid', k); }
  webpush.setVapidDetails('mailto:pulse@example.com', k.publicKey, k.privateKey);
  return k;
}

// monta o lembrete do dia a partir dos dados da pessoa
async function reminderFor(userId: string, localNow: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  const today = localNow.getUTCFullYear() + '-' + pad(localNow.getUTCMonth() + 1) + '-' + pad(localNow.getUTCDate());
  const mr = await db(`docs?path=eq.${encodeURIComponent('data/users/' + userId + '/app')}&select=data`);
  const main = mr.ok ? (await mr.json())[0]?.data : null;
  const lr = await db(`docs?path=eq.${encodeURIComponent('data/users/' + userId + '/app/log/' + today.slice(0, 7))}&select=data`);
  const log = lr.ok ? (await lr.json())[0]?.data || {} : {};
  if (!main) return { title: 'Pulse', body: 'O Pulso está te esperando. Registre seu primeiro treino!' };
  const did = ['workouts', 'runs', 'diary'].some((k) => (log[k] || []).some((x: { d: string }) => x.d === today));
  const water = (main.water || {})[today] || 0, wGoal = Math.round(((main.profile?.w) || 70) * 35 / 50) * 50;
  const sessions = Object.keys(main.plan?.sessions || {});
  const last = (log.workouts || []).slice(-1)[0];
  const next = sessions.length ? sessions[(sessions.indexOf(last?.ses) + 1) % sessions.length] || sessions[0] : 'A';
  const h = localNow.getUTCHours();
  if (!did && h < 20) return { title: 'Treino ' + next + ' de hoje', body: 'Seu treino já está montado. Bora? O Pulso cresce a cada série.' };
  if (water < wGoal * 0.5 && h >= 11) return { title: 'Água', body: `Você bebeu ${(water / 1000).toFixed(1).replace('.', ',')} de ${(wGoal / 1000).toFixed(1).replace('.', ',')} L hoje.` };
  if (!did) return { title: 'Ainda dá tempo', body: 'Uma caminhada ou alongamento já conta no seu dia.' };
  return { title: 'Bom trabalho!', body: 'Você treinou hoje. Agora é comer bem e dormir.' };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const action = new URL(req.url).searchParams.get('action') || '';

  if (action === 'key') { const k = await vapid(); return json({ publicKey: k.publicKey }); }

  if (action === 'tick') {
    // no máximo uma rodada a cada 50 minutos, mesmo que alguém chame de fora
    const last = await config('last_tick');
    if (last && Date.now() - last < 50 * 60 * 1000) return json({ skipped: true });
    await setConfig('last_tick', Date.now());
    await vapid();
    const r = await db('push_subs?select=*');
    const subs = r.ok ? await r.json() : [];
    let sent = 0;
    for (const s of subs) {
      const local = new Date(Date.now() + s.tz * 60 * 1000);
      if (local.getUTCHours() !== s.hour) continue;
      const msg = await reminderFor(s.user_id, local);
      try { await webpush.sendNotification(s.sub, JSON.stringify({ ...msg, url: '/#inicio' })); sent++; }
      catch (e) { const code = (e as { statusCode?: number }).statusCode; if (code === 404 || code === 410) await db(`push_subs?endpoint=eq.${encodeURIComponent(s.endpoint)}`, { method: 'DELETE' }); }
    }
    return json({ sent });
  }

  const user = await userFrom(req);
  if (!user) return json({ error: 'not_signed_in' }, 401);
  let body: { sub?: { endpoint: string }; hour?: number; tz?: number; endpoint?: string } = {};
  try { body = await req.json(); } catch { /* sem corpo */ }
  if (action === 'subscribe' && body.sub?.endpoint) {
    await db('push_subs?on_conflict=endpoint', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates' }, body: JSON.stringify({ endpoint: body.sub.endpoint, user_id: user.id, sub: body.sub, hour: Math.max(0, Math.min(23, body.hour ?? 8)), tz: body.tz ?? -180 }) });
    return json({ ok: true });
  }
  if (action === 'unsubscribe' && body.endpoint) { await db(`push_subs?endpoint=eq.${encodeURIComponent(body.endpoint)}&user_id=eq.${user.id}`, { method: 'DELETE' }); return json({ ok: true }); }
  if (action === 'test') {
    await vapid();
    const r = await db(`push_subs?user_id=eq.${user.id}&select=*`);
    const subs = r.ok ? await r.json() : [];
    let sent = 0; for (const s of subs) { try { await webpush.sendNotification(s.sub, JSON.stringify({ title: 'Pulse', body: 'Notificações ligadas! O Pulso vai te lembrar todo dia.', url: '/#inicio' })); sent++; } catch { /* ignora */ } }
    return json({ sent });
  }
  return json({ error: 'unknown_action' }, 400);
});

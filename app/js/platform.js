// Pulse independente — substitui os recursos do Claude pelo seu próprio servidor Supabase.
// O resto do app continua igual: ele pede "db", "user", "sample" (IA) e "mcp" (Strava) e recebe estas versões.
(function () {
  const C = window.PULSE_CONFIG || {};
  const BASE = String(C.supabaseUrl || '').replace(/\/$/, ''), KEY = String(C.supabaseAnonKey || '');
  const LSK = 'pulse.session';
  const A = window.PAuth = { configured: !!(BASE && KEY && (/^https:\/\//.test(BASE) || /^http:\/\/localhost/.test(BASE)) && !/SEU-PROJETO/.test(BASE) && !/COLE-AQUI/.test(KEY)), session: null };
  try { A.session = JSON.parse(localStorage.getItem(LSK) || 'null'); } catch (e) { A.session = null; }
  const save = () => { try { if (A.session) localStorage.setItem(LSK, JSON.stringify(A.session)); else localStorage.removeItem(LSK); } catch (e) { } };
  const err = (code, message, extra) => Object.assign({ code, message: message || code }, extra || {});
  const setSession = (s) => { if (!s || !s.access_token) return false; A.session = { access_token: s.access_token, refresh_token: s.refresh_token, expires_at: s.expires_at || Math.floor(Date.now() / 1000) + (s.expires_in || 3600), user: s.user || (A.session && A.session.user) }; save(); return true; };
  const authFetch = async (path, body) => {
    const r = await fetch(BASE + '/auth/v1/' + path, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    let j = {}; try { j = await r.json(); } catch (e) { }
    if (!r.ok) throw err(j.error_code || j.code || 'auth_error', j.msg || j.error_description || j.message || 'Erro ' + r.status, { status: r.status });
    return j;
  };
  A.signUp = async (email, password, name) => {
    const j = await authFetch('signup', { email, password, data: { name } });
    if (!setSession(j)) throw err('confirm_email', 'Confirme seu e-mail ou desligue a confirmação de e-mail no Supabase (veja o guia).');
    await A.setName(name).catch(() => { });
    return A.session.user;
  };
  A.signIn = async (email, password) => { const j = await authFetch('token?grant_type=password', { email, password }); setSession(j); return A.session.user; };
  A.refresh = async () => {
    if (!A.session || !A.session.refresh_token) return false;
    try { setSession(await authFetch('token?grant_type=refresh_token', { refresh_token: A.session.refresh_token })); return true; }
    catch (e) { if (e.status === 400 || e.status === 401) { A.session = null; save(); } return false; }
  };
  A.token = async () => { if (!A.session) return null; if ((A.session.expires_at || 0) * 1000 - 60000 < Date.now()) await A.refresh(); return A.session ? A.session.access_token : null; };
  A.signOut = async () => { const t = A.session && A.session.access_token; A.session = null; save(); if (t) fetch(BASE + '/auth/v1/logout', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + t } }).catch(() => { }); };
  A.user = () => A.session && A.session.user;

  const rest = async (path, init = {}) => {
    const tok = await A.token(); if (!tok) throw err('needs_reauth', 'Entre na sua conta de novo.');
    const r = await fetch(BASE + '/rest/v1/' + path, Object.assign({}, init, { headers: Object.assign({ apikey: KEY, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, init.headers || {}) }));
    if (r.status === 401) { await A.refresh(); throw err('needs_reauth', 'Sessão expirada.'); }
    if (!r.ok) { let t = ''; try { t = await r.text(); } catch (e) { } throw err(r.status === 413 || /grande demais/.test(t) ? 'quota_exceeded' : 'upstream_error', t.slice(0, 200), { status: r.status }); }
    return r;
  };
  A.fn = async (name, query, body) => {
    const tok = await A.token(); if (!tok) throw err('needs_reauth', 'Entre na sua conta.');
    return fetch(BASE + '/functions/v1/' + name + (query || ''), { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
  };
  A.setName = async (name) => { const u = A.user(); if (!u) return; await rest('profiles?on_conflict=id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ id: u.id, name: String(name || '').slice(0, 60) }) }); };

  // ---------- banco: mesma interface que o app já usa ----------
  const enc = encodeURIComponent;
  const docRef = (path) => {
    const id = path.split('/').pop(), parent = path.split('/').slice(0, -1).join('/');
    const ref = {
      id, path,
      async get() { const rows = await (await rest(`docs?path=eq.${enc(path)}&select=data`)).json(); return { id, exists: rows.length > 0, data: () => (rows[0] ? rows[0].data : undefined) }; },
      async set(data) { await rest('docs?on_conflict=path', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ path, parent, data }) }); },
      async update(part) { const cur = await ref.get(); await ref.set(Object.assign({}, cur.data() || {}, part)); },
      async delete() { await rest(`docs?path=eq.${enc(path)}`, { method: 'DELETE' }); },
      collection: (name) => colRef(path + '/' + name)
    };
    return ref;
  };
  const colRef = (path, q) => {
    q = q || {};
    const c = {
      path,
      doc: (id) => docRef(path + '/' + id),
      orderBy: (f, dir) => colRef(path, Object.assign({}, q, { order: 'data->>' + f + '.' + (dir === 'desc' ? 'desc' : 'asc') })),
      limit: (n) => colRef(path, Object.assign({}, q, { limit: n })),
      async get() {
        let url = `docs?parent=eq.${enc(path)}&select=path,data`;
        if (q.order) url += '&order=' + q.order; if (q.limit) url += '&limit=' + q.limit;
        const rows = await (await rest(url)).json();
        return { docs: rows.map((r) => ({ id: r.path.split('/').pop(), data: () => r.data })) };
      },
      onSnapshot(cb, onErr) {
        let stop = false, timer = null;
        const run = async () => { if (stop) return; if (document.visibilityState !== 'hidden') { try { cb(await c.get()); } catch (e) { if (onErr) onErr(e); } } timer = setTimeout(run, 30000); };
        run();
        return () => { stop = true; clearTimeout(timer); };
      }
    };
    return c;
  };
  const db = { doc: docRef, collection: (p) => colRef(p) };

  // ---------- pessoa ----------
  const user = {
    id: async () => A.user().id,
    me: async () => ({ id: A.user().id, name: (A.user().user_metadata || {}).name || '' }),
    isOwner: async () => true,
    profiles: async (ids) => { const out = {}; if (!ids.length) return out; try { const rows = await (await rest(`profiles?id=in.(${ids.map(enc).join(',')})&select=id,name`)).json(); rows.forEach((r) => { out[r.id] = { id: r.id, name: r.name || '' }; }); } catch (e) { } return out; }
  };

  // ---------- IA (função "ai" no Supabase) ----------
  const toB64 = (blob) => new Promise((res, rej) => {
    const go = (b) => { const fr = new FileReader(); fr.onload = () => res({ data: String(fr.result).split(',')[1], type: b.type || 'image/jpeg' }); fr.onerror = rej; fr.readAsDataURL(b); };
    // reduz fotos grandes para economizar dados e custo
    if (!window.createImageBitmap || !/^image\//.test(blob.type)) return go(blob);
    createImageBitmap(blob).then((bmp) => { const s = Math.min(1, 1280 / Math.max(bmp.width, bmp.height)); const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * s); cv.height = Math.round(bmp.height * s); cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height); cv.toBlob((b) => go(b || blob), 'image/jpeg', 0.85); }).catch(() => go(blob));
  });
  const sample = async (input, opts) => {
    opts = opts || {};
    const body = typeof input === 'string' ? { prompt: input } : { messages: input };
    if (opts.images && opts.images.length) body.images = await Promise.all(opts.images.slice(0, 2).map(toB64));
    if (opts.json) body.json = true;
    const r = await A.fn('ai', '', body);
    if (r.status === 501) throw err('not_granted', 'IA não configurada no servidor.');
    if (r.status === 429) throw err('rate_limited', 'Limite diário de IA atingido.');
    if (!r.ok) throw err('upstream_error', 'Erro ' + r.status);
    const j = await r.json();
    if (opts.onText) try { opts.onText({ text: j.text, delta: j.text }); } catch (e) { }
    return { text: j.text || '', truncated: false };
  };
  sample.json = async (input, opts) => {
    const r = await sample(input, Object.assign({}, opts, { json: true }));
    let t = String(r.text || '').trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
    try { return JSON.parse(t); } catch (e) { const m = t.match(/[[{][\s\S]*[\]}]/); if (m) return JSON.parse(m[0]); throw err('upstream_error', 'Resposta sem JSON'); }
  };
  sample.limits = async () => ({ images: true });

  // ---------- Strava (função "strava"), com a mesma cara do conector do Claude ----------
  const stravaCall = async (query) => {
    const r = await A.fn('strava', query);
    if (r.status === 501) throw err('not_configured', 'O Strava ainda não foi configurado no servidor (veja o guia).');
    if (r.status === 404) throw err('server_not_connected', 'Conecte sua conta do Strava.');
    if (r.status === 401) throw err('needs_reauth', 'Entre na sua conta de novo.');
    if (!r.ok) throw err('server_unavailable', 'O Strava não respondeu.', { retryable: true });
    return r.json();
  };
  const mcp = {
    describeTool: async (s, tool) => ({ inputSchema: { properties: tool === 'list_activities' ? { after: { type: 'integer' }, per_page: { type: 'integer' } } : { activity_id: { type: 'integer' }, keys: { type: 'array' } } } }),
    listTools: async () => ({ servers: [{ server: 'Strava', authStatus: 'unknown', tools: [{ name: 'list_activities', description: '' }, { name: 'get_activity_streams', description: '' }] }] }),
    callTool: async (s, tool, input) => {
      input = input || {};
      if (tool === 'list_activities') return { payload: await stravaCall('?action=activities&after=' + (input.after || 0)) };
      if (tool === 'get_activity_streams') return { payload: await stravaCall('?action=streams&id=' + (input.activity_id || input.id)) };
      throw err('bad_request');
    }
  };
  A.stravaStart = async () => { const j = await stravaCall('?action=start'); if (j && j.url && /^https:\/\/www\.strava\.com\//.test(j.url)) location.href = j.url; };
  A.stravaStatus = async () => stravaCall('?action=status');
  A.stravaDisconnect = async () => stravaCall('?action=disconnect');

  // ---------- notificações (função "push") ----------
  const b64u = (s) => { const p = '='.repeat((4 - s.length % 4) % 4); const raw = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...raw].map((c) => c.charCodeAt(0))); };
  const CAP = window.Capacitor, NATIVE = !!(CAP && typeof CAP.isNativePlatform === 'function' && CAP.isNativePlatform());
  const LN = NATIVE ? ((CAP.registerPlugin && CAP.registerPlugin('LocalNotifications')) || (CAP.Plugins && CAP.Plugins.LocalNotifications)) : null;
  A.native = NATIVE;
  A.pushSupported = () => !!LN || ('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window);
  A.pushOn = async (hour) => {
    if (LN) {
      const p = await LN.requestPermissions(); if (p && p.display && p.display !== 'granted') throw err('denied', 'Você não permitiu notificações. Libere nas configurações do celular.');
      await LN.cancel({ notifications: [{ id: 7001 }] }).catch(() => { });
      await LN.schedule({ notifications: [{ id: 7001, title: 'Pulse', body: 'O Pulso está te esperando: confira o treino, a água e os passos de hoje.', schedule: { on: { hour, minute: 0 }, allowWhileIdle: true } }] });
      return true;
    }
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') throw err('denied', 'Você não permitiu notificações. Libere nas configurações do celular.');
    const reg = await navigator.serviceWorker.ready;
    const kr = await fetch(BASE + '/functions/v1/push?action=key', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: '{}' });
    if (!kr.ok) throw err('not_configured', 'A função de notificações não está no servidor (veja o guia).');
    const { publicKey } = await kr.json();
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(publicKey) });
    const r = await A.fn('push', '?action=subscribe', { sub: sub.toJSON(), hour, tz: -new Date().getTimezoneOffset() });
    if (!r.ok) throw err('upstream_error', 'Não consegui registrar as notificações.');
    return true;
  };
  A.pushOff = async () => { if (LN) { await LN.cancel({ notifications: [{ id: 7001 }] }).catch(() => { }); return; } try { const reg = await navigator.serviceWorker.ready; const sub = await reg.pushManager.getSubscription(); if (sub) { await A.fn('push', '?action=unsubscribe', { endpoint: sub.endpoint }).catch(() => { }); await sub.unsubscribe(); } } catch (e) { } };
  A.pushTest = async () => { if (LN) { await LN.schedule({ notifications: [{ id: 7002, title: 'Pulse', body: 'Notificações ligadas! O Pulso vai te lembrar todo dia.', schedule: { at: new Date(Date.now() + 3000) } }] }); return 1; } const r = await A.fn('push', '?action=test', {}); return r.ok ? (await r.json()).sent : 0; };

  // ---------- ponto de entrada que o app já usa ----------
  window.claude = { use: async (name) => { if (!A.configured || !A.session) return null; return { db, user, sample, mcp }[name] || null; } };
})();

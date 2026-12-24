// Pulse — sincronização com o Strava pelo conector do Claude (só na versão aberta no claude.ai)
window.PStrava = {};
(function (X) {
  const S = window.PS, V = window.PV, U = V.U, R = window.PR, H = window.PH, e = V.e;
  const SRV = 'Strava';
  const P = () => window.PApp;
  const st = () => (S.state.strava = S.state.strava || { on: false, last: 0, ids: [], n: 0 });
  X.status = { busy: false, err: '', code: '', msg: '' };
  const RUN = /run/i, SPORT = { tennis: 'tenis', tabletennis: 'tt', table_tennis: 'tt', volleyball: 'volei', beachvolleyball: 'volei' };

  // ---------- leitura flexível das respostas ----------
  const listOf = (p) => { if (!p) return []; if (typeof p === 'string') { try { p = JSON.parse(p); } catch (er) { return []; } } return Array.isArray(p) ? p : (p.activities || p.data || p.items || p.results || []); };
  const num = (x) => { if (typeof x === 'number') return x; if (typeof x === 'string') { const m = x.replace(',', '.').match(/-?\d+(\.\d+)?/); return m ? +m[0] : NaN; } return NaN; };
  const secs = (x) => { if (typeof x === 'number') return x; if (typeof x === 'string' && /\d+:\d+/.test(x)) return x.split(':').map(Number).reduce((a, b) => a * 60 + b, 0); return num(x); };
  const kmOf = (a) => { if (a.distance_km != null) return num(a.distance_km); const d = num(a.distance ?? a.distance_m ?? a.distance_meters); if (!isFinite(d)) return NaN; return d > 200 ? d / 1000 : d; };
  const pad = (n) => String(n).padStart(2, '0');
  const dayOf = (iso) => { if (/^\d{4}-\d{2}-\d{2}/.test(iso || '')) return iso.slice(0, 10); const t = Date.parse(iso); if (!isFinite(t)) return S.today(); const d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  X.decodePolyline = (str) => { const pts = []; let i = 0, lat = 0, lon = 0; while (i < str.length) { let b, sh = 0, r = 0; do { b = str.charCodeAt(i++) - 63; r |= (b & 31) << sh; sh += 5; } while (b >= 32); lat += r & 1 ? ~(r >> 1) : r >> 1; sh = 0; r = 0; do { b = str.charCodeAt(i++) - 63; r |= (b & 31) << sh; sh += 5; } while (b >= 32); lon += r & 1 ? ~(r >> 1) : r >> 1; pts.push({ lat: lat / 1e5, lon: lon / 1e5 }); } return pts; };
  const streamOf = (p, key) => { if (!p) return null; if (typeof p === 'string') { try { p = JSON.parse(p); } catch (er) { return null; } } if (Array.isArray(p)) { const s = p.find((x) => x && (x.type === key || x.key === key)); return s ? s.data : null; } const s = p[key] || (p.streams && p.streams[key]); return s ? (Array.isArray(s) ? s : s.data) : null; };

  // monta a entrada da ferramenta a partir do esquema que o conector declara
  const schemaCache = {};
  const schema = async (tool) => { if (schemaCache[tool] !== undefined) return schemaCache[tool]; try { const d = await P().mcp.describeTool(SRV, tool); schemaCache[tool] = (d && d.inputSchema && d.inputSchema.properties) || {}; } catch (er) { schemaCache[tool] = null; } return schemaCache[tool]; };
  const listInput = async (afterMs) => {
    const pr = await schema('list_activities'), inp = {};
    if (!pr) return { per_page: 30, after: Math.floor(afterMs / 1000) };
    const t = (k) => (pr[k] && pr[k].type) || '';
    if (pr.per_page) inp.per_page = 30; else if (pr.limit) inp.limit = 30; else if (pr.count) inp.count = 30;
    ['after', 'after_date', 'since', 'start_date'].forEach((k) => { if (pr[k] && inp._a === undefined) { inp[k] = t(k) === 'string' ? new Date(afterMs).toISOString() : Math.floor(afterMs / 1000); inp._a = 1; } });
    delete inp._a; if (pr.page) inp.page = 1;
    return inp;
  };
  const streamInput = async (id) => {
    const pr = await schema('get_activity_streams'), inp = {};
    const idKey = pr ? (['activity_id', 'id', 'activityId'].find((k) => pr[k]) || 'activity_id') : 'activity_id';
    inp[idKey] = pr && pr[idKey] && pr[idKey].type === 'string' ? String(id) : id;
    const keys = ['latlng', 'time', 'distance'];
    if (pr && pr.keys) inp.keys = pr.keys.type === 'string' ? keys.join(',') : keys;
    else if (pr && pr.types) inp.types = keys;
    return inp;
  };

  // ---------- sincronização ----------
  X.sync = async (manual) => {
    const P0 = P(), s = st();
    if (!P0.mcp || X.status.busy) return;
    X.status = { busy: true, err: '', code: '', msg: '' }; if (manual) P0.render();
    try {
      const after = s.last ? s.last - 2 * 864e5 : Date.now() - 30 * 864e5;
      const res = await P0.mcp.callTool(SRV, 'list_activities', await listInput(after));
      const acts = listOf(res.payload);
      let added = 0, streamsLeft = 8;
      for (const a of acts) {
        const id = String(a.id ?? a.activity_id ?? ''); if (!id || s.ids.includes(id)) continue;
        const type = String(a.sport_type || a.type || '').replace(/\s/g, '');
        const date = a.start_date_local || a.start_date || a.date || '';
        const ts = Date.parse(a.start_date || date); if (isFinite(ts) && ts < after) continue;
        const sec = secs(a.moving_time ?? a.elapsed_time ?? a.duration ?? a.time);
        const km = kmOf(a), d = dayOf(date);
        if (RUN.test(type) && km > 0 && sec > 0) {
          const extra = { d, ts: isFinite(ts) ? ts : Date.now(), src: 'strava', extId: id, name: String(a.name || '').slice(0, 60) };
          const poly = a.map && (a.map.summary_polyline || a.map.polyline) || a.summary_polyline;
          if (poly) { try { extra.path = S.trackPath(X.decodePolyline(poly), 300, 160); } catch (er) { } }
          if (streamsLeft > 0) {
            streamsLeft--;
            try {
              const sr = await P0.mcp.callTool(SRV, 'get_activity_streams', await streamInput(a.id ?? id));
              const ll = streamOf(sr.payload, 'latlng'), tm = streamOf(sr.payload, 'time'), di = streamOf(sr.payload, 'distance');
              if (di && tm && di.length === tm.length) { const sp = []; let next = 1000, last = 0; for (let i = 0; i < di.length; i++) { while (di[i] >= next) { sp.push(Math.round(tm[i] - last)); last = tm[i]; next += 1000; } } if (sp.length) extra.splits = sp; }
              if (ll && ll.length > 1) extra.path = S.trackPath(ll.map((p) => ({ lat: p[0], lon: p[1] })), 300, 160);
            } catch (er) { /* rota e parciais são opcionais */ }
          }
          if (X.addRun(km, sec, extra)) added++;
        } else {
          const sp = SPORT[type.toLowerCase()];
          if (sp && sec > 0) { const min = Math.round(sec / 60), pts = Math.round(min * 0.8 + 18); S.state.diary.push({ id: S.uid(), d, ts: isFinite(ts) ? ts : Date.now(), pts, sport: sp, min, what: [], where: 'Strava', place: String(a.name || '').slice(0, 40), effort: 'mod', rates: [3, 3, 3, 3, 3, 3], notes: '', src: 'strava', extId: id }); S.addXP(pts); added++; }
        }
        s.ids.push(id);
      }
      s.ids = s.ids.slice(-300); s.last = Date.now(); s.on = true; s.n += added;
      const months = new Set(); ['runs', 'diary'].forEach((k) => S.state[k].filter((x) => x.src === 'strava').forEach((x) => months.add(S.month(x.d))));
      S.commit({ months: [...months] });
      X.status = { busy: false, err: '', code: '', msg: added ? added + ' atividade(s) nova(s) do Strava' : 'Tudo em dia com o Strava' };
      if (added) P0.toast(X.status.msg + '.', 'happy');
    } catch (er) {
      const code = (er && er.code) || 'upstream_error';
      const M = { server_not_connected: 'Adicione o Strava em claude.ai → Configurações → Conectores e toque em Sincronizar de novo.', needs_reauth: 'O acesso ao Strava expirou. Reconecte o Strava em claude.ai → Configurações → Conectores.', selection_required: 'Você tem mais de um Strava conectado. Escolha qual usar no aviso do Claude.', not_in_manifest: 'Você não permitiu o Strava para o Pulse. Toque em Sincronizar para permitir.', approval_required: 'O Pulse precisa da sua permissão para ler o Strava. Toque em Sincronizar e permita.', blocked_by_policy: 'Sua organização bloqueou o Strava.', server_unavailable: 'O Strava não respondeu agora. Tente de novo em instantes.', tool_error: 'O Strava respondeu com erro: ' + ((er && er.message) || '').slice(0, 120) };
      X.status = { busy: false, code, err: M[code] || 'Não consegui falar com o Strava agora.', msg: '' };
    }
    P0.render();
  };
  X.addRun = (km, sec, extra) => {
    const stt = S.state, best5 = stt.runs.filter((r) => r.km >= 5).reduce((b, r) => Math.min(b, r.sec / r.km), Infinity);
    const pr = km >= 5 && sec / km < best5 && best5 !== Infinity, pts = S.runPts(km, sec) + (pr ? 15 : 0);
    stt.runs.push(Object.assign({ id: S.uid(), km: +km.toFixed(2), sec: Math.round(sec), pts, pr }, extra));
    stt.runs.sort((a, b) => (a.ts || 0) - (b.ts || 0));
    stt.stats.runs++; stt.stats.km += km; if (pr) stt.stats.prs++;
    S.addXP(pts); return true;
  };
  // sincroniza sozinho ao abrir, se você já ligou (no máximo a cada 15 min)
  X.autoSync = () => { const s = st(); if (P().mcp && s.on && Date.now() - (s.last || 0) > 15 * 6e4) X.sync(false); };

  // ---------- interface na tela de corrida ----------
  R.stravaCard = () => {
    const P0 = P(), s = st(), x = X.status;
    if (window.PULSE_STANDALONE) return `<section class="sec" style="gap:6px">${V.sechead('Strava')}<p class="note" style="margin:0">A conexão direta com o Strava funciona na versão do Pulse aberta pelo Claude. Aqui, importe o arquivo .gpx da atividade.</p></section>`;
    if (!P0.mcp) return '';
    const logo = '<span style="width:30px;height:30px;border-radius:8px;background:#FC4C02;display:inline-flex;align-items:center;justify-content:center;flex:none"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 2 4 14h4l2-4 2 4h4z" fill="#fff"/><path d="m14 14 2 4 2-4h3l-5 8-5-8z" fill="#FFD0B8"/></svg></span>';
    const when = s.last ? new Date(s.last).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
    return `<section class="sec" style="gap:10px;padding:14px;border-radius:22px;border:1px solid var(--rule)"><div style="display:flex;align-items:center;gap:10px">${logo}<div style="flex:1"><b style="font-size:16px">Strava</b><br><span class="sub" style="font-size:12px">${s.on ? (when ? 'Sincronizado em ' + when + ' · ' + s.n + ' atividade(s) importada(s)' : 'Conectado') : 'Suas corridas gravadas no Strava entram aqui sozinhas'}</span></div></div>
      ${x.err ? `<p class="note" style="margin:0;color:var(--bad)">${e(x.err)}</p>` : x.msg ? `<p class="note" style="margin:0;color:var(--good)">${e(x.msg)}</p>` : ''}
      <button class="btn ${s.on ? 'ghost' : ''}" style="${s.on ? '' : 'background:#FC4C02;color:#fff'}" data-a="strava-sync" ${x.busy ? 'disabled' : ''}>${x.busy ? 'Sincronizando…' : s.on ? 'Sincronizar agora' : 'Conectar Strava'}</button>
      ${s.on ? '<button class="link" data-a="strava-off">Desligar sincronização automática</button>' : '<span class="sub" style="font-size:12px">Grave a corrida no app do Strava (ele funciona com a tela apagada) e o Pulse importa distância, tempo, parciais e percurso. Tênis, tênis de mesa e vôlei registrados no Strava entram no diário.</span>'}</section>`;
  };
  H['strava-sync'] = () => X.sync(true);
  H['strava-off'] = () => { st().on = false; S.commit(); };
  const oldCorrida = R.corrida;
  R.corrida = () => { const html = oldCorrida(), card = R.stravaCard(); if (!card) return html; const i = html.indexOf('<div class="wrap">'); return i < 0 ? html : html.slice(0, i + 18) + card + html.slice(i + 18); };
})(window.PStrava);

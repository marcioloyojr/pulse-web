// Pulse — extensões do estado: micronutrientes, água, carga total, histórico, backup, GPS/GPX e plano de corrida
(function (S) {
  const D = window.PD;

  // ---------- campos novos (estados antigos ganham padrões) ----------
  const ensure = () => {
    const st = S.state;
    st.water = st.water || {};
    st.runPlan = st.runPlan || null;
    st.tourDone = !!st.tourDone;
    st.ranks = st.ranks || {};
    st.alerts = st.alerts || [];
    st.chats = st.chats || { volei: [], tenis: [] };
    st.sports = Object.assign({ tt: 1, volei: 0, tenis: 0, grip: 'cln', main: 'tt' }, st.sports || {});
    // limpa água antiga (mantém 60 dias)
    const lim = S.dayOffset(-60); Object.keys(st.water).forEach((d) => { if (d < lim) delete st.water[d]; });
  };
  S.ensure = ensure;
  const oldLoad = S.load; S.load = () => { oldLoad(); ensure(); };
  const oldConnect = S.connect; S.connect = async (db, uid) => { await oldConnect(db, uid); ensure(); };
  ensure();

  // ---------- micronutrientes extras ----------
  ['k', 'mg', 'zn', 'va', 'b12'].forEach((k) => { if (!S.NUT.includes(k)) S.NUT.push(k); });
  const oldTargets = S.targets;
  S.targets = () => {
    const t = oldTargets(), p = S.state.profile || { sex: 'h', w: 75 }, m = p.sex !== 'm';
    return Object.assign(t, { k: m ? 3400 : 2600, mg: m ? 400 : 310, zn: m ? 11 : 8, va: m ? 900 : 700, b12: 2.4, water: Math.round((p.w || 70) * 35 / 50) * 50 });
  };

  // ---------- água ----------
  S.waterDay = (d) => (S.state.water || {})[d || S.today()] || 0;
  S.addWater = (ml, d) => { d = d || S.today(); S.state.water[d] = Math.max(0, S.waterDay(d) + ml); };

  // ---------- carga do corpo: academia + corrida + esportes ----------
  S.fatigue = () => {
    const f = {}; Object.keys(D.MUSCLES).forEach((m) => { f[m] = 0; });
    const now = Date.now(), st = S.state;
    const decay = (x) => { const h = (now - (x.ts || Date.parse(x.d + 'T12:00'))) / 3.6e6; return h > 96 || h < -1 ? 0 : Math.max(0, 1 - h / 72); };
    st.workouts.forEach((w) => { const dec = decay(w); if (!dec) return; w.ex.forEach((e) => { const x = D.EX[e.id]; if (!x) return; const n = e.sets.length; f[x.prim] += n * dec; x.sec.forEach((s) => { f[s] += n * 0.5 * dec; }); }); });
    st.runs.forEach((r) => { const dec = decay(r); if (!dec) return; Object.entries(D.RUN_LOAD).forEach(([m, w]) => { f[m] += r.km * w * dec; }); });
    const EFF = { leve: .6, mod: 1, dif: 1.5 };
    st.diary.forEach((x) => { const dec = decay(x); if (!dec) return; const L = D.SPORT_LOAD[x.sport] || {}; const h = (x.min || 60) / 60 * (EFF[x.effort] || 1); Object.entries(L).forEach(([m, w]) => { f[m] += w * h * dec; }); });
    st.matches.forEach((x) => { if (x.fromDiary) return; const dec = decay(x); if (!dec) return; const L = D.SPORT_LOAD[x.sport || 'tt'] || {}; const h = (x.sport === 'tt' || !x.sport ? 0.6 : 1.2) * 1.2; Object.entries(L).forEach(([m, w]) => { f[m] += w * h * dec; }); });
    return f;
  };
  S.recovery = () => { const f = S.fatigue(); const r = {}; Object.keys(f).forEach((m) => { r[m] = Math.round(S.clamp(100 - f[m] * 7, 0, 100)); }); return r; };
  S.bodyLoad = () => { const f = S.fatigue(); let tot = 0; Object.values(f).forEach((x) => { tot += x; }); return Math.round(S.clamp(tot * 1.3 + Math.max(0, S.streak() - 5) * 3, 0, 100)); };
  S.loadSources = () => {
    const now = Date.now(), st = S.state, in72 = (x) => (now - (x.ts || Date.parse(x.d + 'T12:00'))) / 3.6e6 < 72;
    return { treinos: st.workouts.filter(in72).length, km: st.runs.filter(in72).reduce((a, r) => a + r.km, 0), esportes: st.diary.filter(in72).length + st.matches.filter(in72).length };
  };

  // ---------- histórico: apagar e editar ----------
  const KINDS = ['workouts', 'runs', 'meals', 'diary', 'matches'];
  S.find = (kind, id) => S.state[kind].find((x) => x.id === id);
  S.removeEntry = (kind, id) => {
    const st = S.state, x = S.find(kind, id); if (!x) return;
    st[kind] = st[kind].filter((y) => y.id !== id);
    if (x.pts) S.addXP(-x.pts);
    if (kind === 'runs') { st.stats.runs = Math.max(0, st.stats.runs - 1); st.stats.km = Math.max(0, st.stats.km - x.km); if (x.pr) st.stats.prs = Math.max(0, st.stats.prs - 1); }
    if (kind === 'workouts') st.stats.sets = Math.max(0, st.stats.sets - x.ex.reduce((a, e) => a + e.sets.length, 0));
    if (kind === 'matches' && x.full) st.stats.matchesFull = Math.max(0, st.stats.matchesFull - 1);
    S.commit({ months: [S.month(x.d)] });
  };
  S.replaceEntry = (kind, id, nx) => {
    const st = S.state, i = st[kind].findIndex((y) => y.id === id); if (i < 0) return;
    const old = st[kind][i];
    S.addXP((nx.pts || 0) - (old.pts || 0));
    if (kind === 'runs') st.stats.km = Math.max(0, st.stats.km - old.km + nx.km);
    if (kind === 'workouts') st.stats.sets = Math.max(0, st.stats.sets - old.ex.reduce((a, e) => a + e.sets.length, 0) + nx.ex.reduce((a, e) => a + e.sets.length, 0));
    st[kind][i] = nx;
    S.commit({ months: [...new Set([S.month(old.d), S.month(nx.d)])] });
  };
  S.workoutPts = (ex) => { let p = 0; ex.forEach((e) => e.sets.forEach(([kg, r]) => { p += S.setPts(kg, r); })); return Math.round(p); };

  // ---------- backup ----------
  S.exportJSON = () => JSON.stringify({ app: 'pulse', version: 2, exported: new Date().toISOString(), state: S.state });
  S.importJSON = (text) => {
    let data; try { data = JSON.parse(text); } catch (e) { return 'Arquivo inválido.'; }
    const st = data && data.state; if (!st || typeof st !== 'object' || !Array.isArray(st.workouts) || !Array.isArray(st.meals)) return 'Este arquivo não é um backup do Pulse.';
    const cur = S.state; S.state = Object.assign({}, cur, st, { updated: Date.now() }); ensure();
    const months = new Set(); KINDS.forEach((k) => (S.state[k] || []).forEach((x) => x.d && months.add(S.month(x.d))));
    S.commit({ months: [...months] });
    return '';
  };

  // ---------- GPS ----------
  const R = 6371000, rad = Math.PI / 180;
  S.dist = (a, b) => { const dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad; const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
  // resume uma trilha: distância, tempo, parciais por km, desenho do percurso
  S.summarizeTrack = (pts) => {
    const out = { km: 0, sec: 0, splits: [], path: '' };
    if (!pts || pts.length < 2) return out;
    let m = 0, lastSplitT = pts[0].t, nextKm = 1000;
    for (let i = 1; i < pts.length; i++) {
      const d = S.dist(pts[i - 1], pts[i]);
      if (d > 300 || (pts[i].acc && pts[i].acc > 40)) continue; // salto de GPS
      m += d;
      while (m >= nextKm) { out.splits.push(Math.round((pts[i].t - lastSplitT) / 1000)); lastSplitT = pts[i].t; nextKm += 1000; }
    }
    out.km = +(m / 1000).toFixed(2); out.sec = Math.round((pts[pts.length - 1].t - pts[0].t) / 1000);
    out.path = S.trackPath(pts, 300, 160);
    return out;
  };
  S.trackPath = (pts, W, H) => {
    if (!pts || pts.length < 2) return '';
    const step = Math.max(1, Math.floor(pts.length / 400)), P = pts.filter((_, i) => i % step === 0);
    const lat0 = P[0].lat, kx = Math.cos(lat0 * rad);
    const xs = P.map((p) => p.lon * kx), ys = P.map((p) => -p.lat);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const sc = Math.min((W - 20) / ((maxX - minX) || 1e-9), (H - 20) / ((maxY - minY) || 1e-9));
    const ox = (W - (maxX - minX) * sc) / 2, oy = (H - (maxY - minY) * sc) / 2;
    return 'M' + P.map((p, i) => ((xs[i] - minX) * sc + ox).toFixed(1) + ' ' + ((ys[i] - minY) * sc + oy).toFixed(1)).join(' L');
  };
  // GPX ou TCX exportado do relógio, do Strava ou de outro app
  S.parseTrack = (text) => {
    const doc = new DOMParser().parseFromString(text, 'application/xml');
    const pts = [];
    doc.querySelectorAll('trkpt').forEach((n) => { const t = n.querySelector('time'); pts.push({ lat: +n.getAttribute('lat'), lon: +n.getAttribute('lon'), t: t ? Date.parse(t.textContent) : 0 }); });
    if (!pts.length) doc.querySelectorAll('Trackpoint').forEach((n) => { const la = n.querySelector('LatitudeDegrees'), lo = n.querySelector('LongitudeDegrees'), t = n.querySelector('Time'); if (la && lo) pts.push({ lat: +la.textContent, lon: +lo.textContent, t: t ? Date.parse(t.textContent) : 0 }); });
    const good = pts.filter((p) => isFinite(p.lat) && isFinite(p.lon));
    if (good.length < 2) return null;
    const date = good[0].t ? new Date(good[0].t) : new Date();
    const s = S.summarizeTrack(good);
    if (!good[0].t) s.sec = 0;
    const pad = (n) => String(n).padStart(2, '0');
    s.d = date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
    s.ts = date.getTime();
    return s;
  };

  // ---------- plano de corrida por objetivo ----------
  // 5 km estimado pela fórmula de Riegel a partir das corridas recentes
  S.est5k = () => {
    const rs = S.state.runs.filter((r) => r.km >= 2 && r.sec > 0).slice(-10);
    if (!rs.length) return null;
    return Math.min(...rs.map((r) => r.sec * Math.pow(5 / r.km, 1.06)));
  };
  const GOALS = { '5': { km: 5, weeks: 8, long0: 4, longMax: 8 }, '10': { km: 10, weeks: 10, long0: 6, longMax: 13 }, '21': { km: 21.1, weeks: 12, long0: 8, longMax: 19 } };
  S.RUN_GOALS = GOALS;
  S.makeRunPlan = (goal, days, startPaceSec5k) => ({ goal, days, start: S.weekKey(), p5: startPaceSec5k || null });
  S.runPlanWeek = (plan, wIdx) => {
    const g = GOALS[plan.goal], W = g.weeks, w = S.clamp(wIdx, 0, W - 1);
    const p5 = (plan.p5 || S.est5k() || 1800) / 5; // s/km no ritmo de 5 km
    const taper = w === W - 1, build = Math.min(1, w / (W - 3));
    const long = taper ? g.long0 : +(g.long0 + (g.longMax - g.long0) * build).toFixed(1);
    const z = (a, b) => S.hhmm(p5 * a) + '–' + S.hhmm(p5 * b);
    const reps = Math.min(8, 4 + Math.floor(w / 2));
    const S1 = { t: 'Rodagem leve', d: 'Conversa fácil o tempo todo', km: +(long * 0.55).toFixed(1), pace: z(1.25, 1.35) };
    const S2 = taper ? { t: 'Ativação', d: '4× 1 min um pouco mais rápido · 2 min trote', km: 4, pace: z(1.0, 1.05) } : { t: 'Intervalado', d: reps + '× 800 m forte · 2 min trote entre eles', km: +(2 + reps * 0.8 + reps * 0.3).toFixed(1), pace: z(0.95, 1.0) };
    const S3 = { t: 'Ritmo', d: taper ? '15 min no ritmo da prova' : (15 + w * 2) + ' min confortavelmente forte', km: +(3 + w * 0.4).toFixed(1), pace: z(1.06, 1.1) };
    const S4 = { t: taper ? 'Prova!' : 'Longão', d: taper ? 'Sua prova de ' + g.km + ' km' : 'O mais longo da semana, sempre leve', km: taper ? g.km : long, pace: taper ? z(g.km <= 5 ? 1 : g.km <= 10 ? 1.06 : 1.12, g.km <= 5 ? 1.03 : g.km <= 10 ? 1.09 : 1.16) : z(1.25, 1.35) };
    const list = plan.days >= 4 ? [S1, S2, S3, S4] : [S2, S3, S4];
    return { week: w + 1, of: W, sessions: list };
  };
  S.runPlanIdx = (plan) => Math.floor((Date.parse(S.weekKey()) - Date.parse(plan.start)) / (7 * 864e5));

  // ---------- avisos do Pulso (notificações dentro do app) ----------
  S.avisos = () => {
    const st = S.state, out = [], t = S.targets(), h = new Date().getHours(), today = S.today();
    if (!st.profile) return [{ mood: 'happy', t: 'Complete seu perfil', b: 'Com sua altura, peso e objetivo eu calculo suas metas.', r: 'perfil' }];
    const did = st.workouts.some((w) => w.d === today) || st.runs.some((r) => r.d === today) || st.diary.some((x) => x.d === today);
    const load = S.bodyLoad();
    if (!did && load <= 80 && h >= 6) out.push({ mood: 'think', t: 'Treino ' + S.nextSession() + ' de hoje', b: 'Você ainda não treinou hoje. Seu próximo treino já está montado.', r: 'sessao' });
    if (load > 80) out.push({ mood: 'tired', t: 'Dia de descanso', b: 'Sua carga está em ' + load + '%. Hoje vale mais dormir bem do que treinar pesado.', r: 'corpo' });
    const wd = S.waterDay(); if (h >= 10 && wd < t.water * Math.min(1, (h - 7) / 14)) out.push({ mood: 'idle', t: 'Água', b: 'Você bebeu ' + S.fmt(wd / 1000, 1) + ' de ' + S.fmt(t.water / 1000, 1) + ' L hoje.', r: 'dieta' });
    const meals = st.meals.filter((m) => m.d === today).length; if (h >= 14 && meals === 0) out.push({ mood: 'think', t: 'Refeições', b: 'Nenhuma refeição registrada hoje. Registre o almoço para eu fechar seu balanço.', r: 'refeicao' });
    if (st.runPlan) { const wk = S.runPlanWeek(st.runPlan, S.runPlanIdx(st.runPlan)); const done = st.runs.filter((r) => S.inWeek(r.d)).length; if (done < wk.sessions.length && new Date().getDay() >= 4) out.push({ mood: 'idle', t: 'Plano de corrida', b: 'Faltam ' + (wk.sessions.length - done) + ' corrida(s) desta semana do seu plano de ' + st.runPlan.goal + ' km.', r: 'corrida' }); }
    (st.alerts || []).slice(-3).reverse().forEach((a) => out.push({ mood: 'jump', t: a.t, b: a.b, r: 'desafios' }));
    if (S.streak() >= 3) out.push({ mood: 'happy', t: S.streak() + ' dias seguidos', b: 'Não deixe a sequência cair: até uma caminhada conta no diário.', r: 'inicio' });
    return out;
  };
})(window.PS);

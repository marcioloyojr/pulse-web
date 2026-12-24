// Pulse — estado, persistência e cálculos
window.PS = window.PS || {};
(function (S) {
  const D = window.PD;
  const LS = 'pulse.app.v1';
  const pad = (n) => String(n).padStart(2, '0');
  const dstr = (dt) => dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate());
  S.today = () => dstr(new Date());
  S.dayOffset = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return dstr(d); };
  S.month = (d) => (d || S.today()).slice(0, 7);
  S.uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  S.esc = (x) => String(x ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  S.fmt = (n, d = 0) => Number(n || 0).toLocaleString('pt-BR', { maximumFractionDigits: d, minimumFractionDigits: 0 });
  S.clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  S.hhmm = (sec) => { sec = Math.round(sec); const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60; return (h ? h + ':' + pad(m) : m) + ':' + pad(s); };
  S.pace = (sec, km) => km > 0 ? S.hhmm(sec / km) : '—';

  const blank = () => ({
    v: 1, updated: 0, profile: null,
    plan: JSON.parse(JSON.stringify(D.MY_DEFAULT)), planSrc: 'Meu treino',
    workouts: [], runs: [], meals: [], diary: [], matches: [],
    sports: { tt: 1, volei: 0, tenis: 0, grip: 'cln', main: 'tt' },
    racket: { woodName: '', wood: 'off', fh: 29, bh: 33, fhT: 'Máx', bhT: '2,0' },
    mascot: { name: 'Pulso', color: 'cobalto', acc: [] },
    goals: { workouts: 12, km: 40, protein: 20 },
    xp: 0, stats: { sets: 0, runs: 0, km: 0, early: 0, matchesFull: 0, prs: 0, maxStreak: 0 },
    chat: [], joined: [], friends: [], social: { cheers: {}, nudges: {} }, live: null, runLive: null, foodList: null
  });
  S.state = blank();
  S.listeners = [];
  S.on = (fn) => S.listeners.push(fn);
  const emit = () => S.listeners.forEach((f) => f());

  // ---------- persistência ----------
  let db = null, uid = null, dirty = new Set(), timer = null, writing = false;
  const LOGS = ['workouts', 'runs', 'meals', 'diary', 'matches'];
  S.load = () => {
    try { const raw = localStorage.getItem(LS); if (raw) S.state = Object.assign(blank(), JSON.parse(raw)); } catch (e) { }
  };
  const saveLocal = () => { try { localStorage.setItem(LS, JSON.stringify(S.state)); } catch (e) { } };
  S.commit = (opts = {}) => {
    S.state.updated = Date.now();
    saveLocal();
    dirty.add('main');
    (opts.months || []).forEach((m) => dirty.add('log:' + m));
    schedule();
    emit();
  };
  const schedule = () => { clearTimeout(timer); timer = setTimeout(flush, 1200); };
  const mainBody = () => { const b = {}; Object.keys(S.state).forEach((k) => { if (!LOGS.includes(k)) b[k] = S.state[k]; }); return b; };
  const monthBody = (m) => { const b = { m }; LOGS.forEach((k) => { b[k] = S.state[k].filter((x) => x.d && x.d.slice(0, 7) === m); }); return b; };
  async function flush() {
    if (!db || !uid || writing || !dirty.size) return;
    writing = true;
    const items = [...dirty]; dirty.clear();
    try {
      for (const it of items) {
        if (it === 'main') await db.doc('data/users/' + uid + '/app').set(mainBody());
        else { const m = it.slice(4); await db.collection('data/users/' + uid + '/app/log').doc(m).set(monthBody(m)); }
      }
      await writeBoard();
      S.syncState = 'ok';
    } catch (e) { S.syncState = e && e.code === 'quota_exceeded' ? 'quota' : 'erro'; items.forEach((x) => dirty.add(x)); }
    writing = false;
    if (dirty.size) schedule();
  }
  S.syncState = 'local';
  S.connect = async (dbNs, userId) => {
    db = dbNs; uid = userId;
    if (!db || !uid) return;
    try {
      const main = await db.doc('data/users/' + uid + '/app').get();
      const logs = await db.collection('data/users/' + uid + '/app/log').orderBy('m', 'desc').limit(4).get();
      if (main.exists && (main.data().updated || 0) > (S.state.updated || 0)) {
        const st = Object.assign(blank(), JSON.parse(JSON.stringify(main.data())));
        LOGS.forEach((k) => { st[k] = []; });
        logs.docs.forEach((d) => { const b = d.data(); LOGS.forEach((k) => { (b[k] || []).forEach((x) => st[k].push(x)); }); });
        S.state = st; saveLocal(); emit();
      } else {
        dirty.add('main');
        const months = new Set(); LOGS.forEach((k) => S.state[k].forEach((x) => x.d && months.add(x.d.slice(0, 7))));
        months.forEach((m) => dirty.add('log:' + m));
        schedule();
      }
      S.syncState = 'ok'; emit();
    } catch (e) { S.syncState = 'erro'; emit(); }
  };
  // quadro compartilhado (amigos)
  let lastBoard = '';
  async function writeBoard() {
    if (!db || !uid) return;
    const st = S.state, soc = st.social || {}, cut = Date.now() - 7 * 864e5, recent = (o) => Object.fromEntries(Object.entries(o || {}).filter(([, t]) => t > cut).slice(-40));
    const feed = [...st.workouts.map((w) => ({ k: 'w', t: 'Treino ' + (w.ses || ''), d: w.d, v: w.min || 0, ts: w.ts || 0 })), ...st.runs.map((r) => ({ k: 'r', t: (+r.km).toFixed(1) + ' km', d: r.d, v: r.km > 0 ? Math.round(r.sec / r.km) : 0, ts: r.ts || 0 }))].sort((a, b) => b.ts - a.ts).slice(0, 6);
    const b = { xp: st.xp, level: S.level(st.xp), color: st.mascot.color, km: +S.kmMonth().toFixed(2), treinos: S.workoutsMonth(), pontos: S.ptsWeek(), joined: st.joined.slice(0, 30), m: S.month(), w: S.weekKey(),
      nm: String((st.profile && st.profile.name) || '').split(' ')[0].slice(0, 24), char: st.mascot.char || 'gota', acc: (st.mascot.acc || []).join(','), streak: S.streak(), kmT: +((st.stats && st.stats.km) || 0).toFixed(1), prs: (st.stats && st.stats.prs) || 0,
      friends: (st.friends || []).slice(0, 60), feed, cheers: recent(soc.cheers), nudges: recent(soc.nudges) };
    const key = JSON.stringify(b);
    if (key === lastBoard) return;
    lastBoard = key;
    await db.doc('board/' + uid).set(Object.assign(b, { updated: Date.now() }));
  }
  S.reset = () => { S.state = blank(); S.commit(); };

  // ---------- pontos e nível ----------
  S.level = (xp) => Math.floor(Math.sqrt((xp || 0) / 12)) + 1;
  S.xpFor = (L) => 12 * (L - 1) * (L - 1);
  S.stage = (lvl) => (D.STAGES.find((s) => lvl >= s[2] && lvl <= s[3]) || D.STAGES[0]);
  S.addXP = (n) => { S.state.xp = Math.max(0, Math.round((S.state.xp || 0) + n)); };
  S.setPts = (kg, reps) => Math.round(kg * reps / 10) / 10;
  S.e1rm = (kg, reps) => kg * (1 + reps / 30);
  S.bestE1rm = (exId) => { let b = 0; S.state.workouts.forEach((w) => w.ex.forEach((e) => { if (e.id === exId) e.sets.forEach(([kg, r]) => { b = Math.max(b, S.e1rm(kg, r)); }); })); return b; };
  S.lastSets = (exId) => { for (let i = S.state.workouts.length - 1; i >= 0; i--) { const e = S.state.workouts[i].ex.find((x) => x.id === exId); if (e && e.sets.length) return e.sets; } return null; };
  S.runPts = (km, sec) => { const avg = S.avgPace(); const p = sec / km; return Math.round(km * 10 + (avg && p < avg ? (avg - p) * km * 0.2 : 0)); };
  S.avgPace = () => { const r = S.state.runs.slice(-5); if (!r.length) return 0; return r.reduce((a, x) => a + x.sec / x.km, 0) / r.length; };

  // ---------- atividade ----------
  const actDays = () => { const s = new Set(); ['workouts', 'runs', 'diary', 'matches'].forEach((k) => S.state[k].forEach((x) => s.add(x.d))); return s; };
  S.streak = () => { const s = actDays(); let n = 0; let i = s.has(S.today()) ? 0 : -1; while (s.has(S.dayOffset(i))) { n++; i--; } return n; };
  S.weekKey = () => { const d = new Date(); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day); return dstr(d); };
  S.inLastDays = (d, n) => d >= S.dayOffset(-(n - 1));
  S.inWeek = (d) => d >= S.weekKey();
  S.kmMonth = () => S.state.runs.filter((r) => r.d.slice(0, 7) === S.month()).reduce((a, r) => a + r.km, 0);
  S.workoutsMonth = () => S.state.workouts.filter((w) => w.d.slice(0, 7) === S.month()).length;
  S.ptsWeek = () => { let p = 0; ['workouts', 'runs', 'diary', 'matches'].forEach((k) => S.state[k].forEach((x) => { if (S.inWeek(x.d)) p += x.pts || 0; })); return Math.round(p); };
  S.plannedPerWeek = () => Object.values(S.state.plan.perWeek || {}).reduce((a, b) => a + b, 0) || 3;
  S.sessionOrder = () => Object.keys(S.state.plan.sessions);
  S.nextSession = () => { const o = S.sessionOrder(); const w = S.state.workouts[S.state.workouts.length - 1]; if (!w) return o[0]; const i = o.indexOf(w.ses); return o[(i + 1) % o.length] || o[0]; };

  // ---------- nutrição ----------
  S.targets = () => {
    const p = S.state.profile || { sex: 'h', h: 175, w: 75, age: 30, goal: 'manter', act: 1.55 };
    const bmr = 10 * p.w + 6.25 * p.h - 5 * p.age + (p.sex === 'h' ? 5 : -161);
    const adj = { perder: -0.18, massa: 0.1, perf: 0.05, manter: 0 }[p.goal] ?? 0;
    const kcal = Math.round(bmr * (p.act || 1.55) * (1 + adj) / 10) * 10;
    const prot = Math.round(p.w * ({ perder: 2.0, massa: 1.8, perf: 1.7, manter: 1.6 }[p.goal] ?? 1.6));
    const fat = Math.round(kcal * 0.27 / 9);
    const carb = Math.max(0, Math.round((kcal - prot * 4 - fat * 9) / 4));
    const m = p.sex === 'h';
    return { kcal, p: prot, c: carb, f: fat, fib: m ? 38 : 25, vc: m ? 90 : 75, vd: 15, ca: 1000, fe: m ? 8 : 18, na: 2000, sug: Math.round(kcal * 0.1 / 4), sat: Math.round(kcal * 0.1 / 9) };
  };
  const NUT = ['kcal', 'p', 'c', 'f', 'fib', 'na', 'sug', 'sat', 'vc', 'vd', 'ca', 'fe'];
  S.NUT = NUT;
  S.mealTotals = (m) => { const t = {}; NUT.forEach((k) => { t[k] = 0; }); m.items.forEach((it) => NUT.forEach((k) => { t[k] += it[k] || 0; })); return t; };
  S.dayTotals = (d) => { const t = {}; NUT.forEach((k) => { t[k] = 0; }); S.state.meals.filter((m) => m.d === d).forEach((m) => { const mt = S.mealTotals(m); NUT.forEach((k) => { t[k] += mt[k]; }); }); return t; };
  S.foodItem = (f, g) => { const k = g / 100; const it = { name: f.name, g: Math.round(g) }; NUT.forEach((n) => { it[n] = +(f[n === 'kcal' ? 'kcal' : n] * k).toFixed(n === 'vd' || n === 'fe' ? 2 : 1); }); return it; };
  S.parseMeal = (text) => {
    const out = [];
    const parts = String(text).toLowerCase().replace(/\s+e\s+/g, ',').replace(/\s+com\s+/g, ',').split(/[,;+\n]/).map((x) => x.trim()).filter(Boolean);
    parts.forEach((part) => {
      let best = null, bestLen = 0;
      D.FOODS.forEach((f) => f.alias.forEach((a) => { if (a && part.includes(a) && a.length > bestLen) { best = f; bestLen = a.length; } }));
      if (!best) return;
      let qty = 1; const mnum = part.match(/(\d+[.,]?\d*)/); if (mnum) qty = parseFloat(mnum[1].replace(',', '.'));
      else Object.keys(D.NUM_WORDS).forEach((w) => { if (new RegExp('(^|\\s)' + w + '(\\s|$)').test(part)) qty = D.NUM_WORDS[w]; });
      let g = null;
      if (/\d+\s*(g|gramas?)\b/.test(part)) g = qty;
      else if (/\d+\s*ml\b/.test(part)) g = qty;
      else { Object.keys(best.por).forEach((u) => { if (g == null && part.includes(u)) g = qty * best.por[u]; }); if (g == null) { const def = best.por.unidade || best.por.porção || best.por.concha || best.por.fatia || 100; g = (mnum || /\b(um|uma|dois|duas|meio|meia)\b/.test(part)) ? qty * def : def; } }
      out.push(S.foodItem(best, g));
    });
    return out;
  };

  // ---------- treino: análise ----------
  S.sessionSets = (list) => { const v = {}; Object.keys(D.MUSCLES).forEach((m) => { v[m] = 0; }); list.forEach((e) => { const x = D.EX[e.id]; if (!x) return; v[x.prim] += e.sets; x.sec.forEach((s) => { v[s] += e.sets * 0.5; }); }); return v; };
  S.analyze = (plan) => {
    const flags = []; let score = 100;
    const weekly = {}; Object.keys(D.MUSCLES).forEach((m) => { weekly[m] = 0; });
    let push = 0, pull = 0;
    Object.entries(plan.sessions).forEach(([k, list]) => {
      const times = plan.perWeek[k] || 1;
      const sv = S.sessionSets(list); Object.keys(sv).forEach((m) => { weekly[m] += sv[m] * times; });
      list.forEach((e) => { const x = D.EX[e.id]; if (!x) return; if (D.PUSH.includes(x.pattern)) push += e.sets * times; if (D.PULL.includes(x.pattern)) pull += e.sets * times; });
      const heavy = list.filter((e) => D.EX[e.id] && D.EX[e.id].spine && e.sets >= 3);
      if (heavy.length >= 2) { score -= 20; flags.push({ kind: 'Perigoso', c: 'bad', ses: k, fix: 'move', ids: heavy.slice(1).map((e) => e.id), title: heavy.map((e) => D.EX[e.id].name).join(' + ') + ' no treino ' + k, body: 'Você junta cargas pesadas que pedem muito da lombar no mesmo dia. Com fadiga alta sua técnica piora. Leve um deles para outro treino.' }); }
      const total = list.reduce((a, e) => a + e.sets, 0);
      if (total > 30) { score -= 12; flags.push({ kind: 'Perigoso', c: 'bad', ses: k, title: total + ' séries no treino ' + k, body: 'Acima de ~30 séries numa sessão a qualidade cai muito. Divida em dois treinos.' }); }
      const groups = {}; list.forEach((e) => { const x = D.EX[e.id]; if (!x) return; const key = x.prim + '|' + (x.pattern === 'abrir' ? 'empurrar-h' : x.pattern); (groups[key] = groups[key] || []).push(e.id); });
      Object.values(groups).forEach((ids) => { if (ids.length >= 3) { score -= 12; flags.push({ kind: 'Redundante', c: 'warn', ses: k, fix: 'trim', ids: ids.slice(2), title: ids.length + ' exercícios de ' + D.MUSCLES[D.EX[ids[0]].prim].toLowerCase() + ' no mesmo ângulo (treino ' + k + ')', body: ids.slice(1).map((i) => D.EX[i].name).join(', ') + ' repetem o que você já fez em ' + D.EX[ids[0]].name + '. Troque um deles por um ângulo diferente.' }); } });
    });
    if (push > 0 && pull < push / 1.5) { score -= 10; flags.push({ kind: 'Pouco efetivo', c: 'ink', fix: 'pull', title: 'Você empurra ' + (pull ? (push / pull).toFixed(1) + '×' : 'muito') + ' mais do que puxa', body: 'Isso desequilibra ombros e postura. Adicione remada ou puxada.' }); }
    ['peito', 'dorsais', 'quadriceps', 'posteriores', 'ombros'].forEach((m) => { if (weekly[m] < 6) { score -= 6; flags.push({ kind: 'Pouco efetivo', c: 'ink', fix: 'add', muscle: m, title: D.MUSCLES[m] + ' com só ' + S.fmt(weekly[m], 1) + ' séries por semana', body: 'Para evoluir, a maioria das pessoas precisa de pelo menos ~10 séries semanais por músculo.' }); } });
    Object.keys(weekly).forEach((m) => { if (weekly[m] > 25) { score -= 5; flags.push({ kind: 'Excesso', c: 'warn', title: D.MUSCLES[m] + ' com ' + S.fmt(weekly[m], 1) + ' séries por semana', body: 'Acima de ~20–25 séries semanais o ganho costuma parar de crescer e a recuperação piora.' }); } });
    return { score: S.clamp(Math.round(score), 15, 100), flags, weekly };
  };
  S.applyFixes = (plan) => {
    const p = JSON.parse(JSON.stringify(plan)); const a = S.analyze(p);
    a.flags.forEach((fl) => {
      if (fl.fix === 'trim') p.sessions[fl.ses] = p.sessions[fl.ses].filter((e) => !fl.ids.includes(e.id));
      if (fl.fix === 'move') { const keys = Object.keys(p.sessions); const other = keys.find((k) => k !== fl.ses); const moved = p.sessions[fl.ses].filter((e) => fl.ids.includes(e.id)); p.sessions[fl.ses] = p.sessions[fl.ses].filter((e) => !fl.ids.includes(e.id)); if (other) p.sessions[other].push(...moved); else { p.sessions.B = moved; p.perWeek.B = 1; } }
      if (fl.fix === 'pull') { const k = Object.keys(p.sessions)[0]; if (!p.sessions[k].some((e) => e.id === 'remada')) p.sessions[k].push({ id: 'remada', sets: 4, reps: '8', kg: 40 }); const k2 = Object.keys(p.sessions)[1] || k; if (!p.sessions[k2].some((e) => e.id === 'puxada')) p.sessions[k2].push({ id: 'puxada', sets: 3, reps: '10', kg: 40 }); }
      if (fl.fix === 'add') { const map = { peito: 'supino', dorsais: 'remada', quadriceps: 'leg_press', posteriores: 'flexora', ombros: 'desenv' }; const id = map[fl.muscle]; const k = Object.keys(p.sessions)[Object.keys(p.sessions).length - 1]; if (!Object.values(p.sessions).some((l) => l.some((e) => e.id === id))) p.sessions[k].push({ id, sets: 3, reps: '10', kg: 20 }); }
    });
    return p;
  };

  // ---------- corpo e recuperação ----------
  S.fatigue = () => {
    const f = {}; Object.keys(D.MUSCLES).forEach((m) => { f[m] = 0; });
    const now = Date.now();
    S.state.workouts.forEach((w) => {
      const h = (now - (w.ts || Date.parse(w.d))) / 3.6e6; if (h > 96) return;
      const dec = Math.max(0, 1 - h / 72);
      w.ex.forEach((e) => { const x = D.EX[e.id]; if (!x) return; const n = e.sets.length; f[x.prim] += n * dec; x.sec.forEach((s) => { f[s] += n * 0.5 * dec; }); });
    });
    return f;
  };
  S.recovery = () => { const f = S.fatigue(); const r = {}; Object.keys(f).forEach((m) => { r[m] = Math.round(S.clamp(100 - f[m] * 7, 0, 100)); }); return r; };
    S.bodyLoad = () => {
    const f = S.fatigue(); let tot = 0; Object.values(f).forEach((x) => { tot += x; });
    const now = Date.now(); let km = 0; S.state.runs.forEach((r) => { const h = (now - (r.ts || Date.parse(r.d))) / 3.6e6; if (h < 48) km += r.km * (1 - h / 48); });
    const streak = S.streak();
    return Math.round(S.clamp(tot * 1.6 + km * 3 + Math.max(0, streak - 5) * 3, 0, 100));
  };

  // ---------- conquistas ----------
  S.proteinDays = () => { const t = S.targets(); const days = new Set(S.state.meals.map((m) => m.d)); let n = 0; days.forEach((d) => { if (S.dayTotals(d).p >= t.p * 0.95) n++; }); return n; };
  S.weeksMet = () => { let n = 0; const per = S.plannedPerWeek(); for (let w = 1; w <= 8; w++) { const end = S.dayOffset(-7 * (w - 1)), start = S.dayOffset(-7 * w + 1); const c = S.state.workouts.filter((x) => x.d >= start && x.d <= end).length; if (c >= per) n++; else break; } return n; };
  S.unlocked = () => {
    const st = S.state.stats, lvl = S.level(S.state.xp), maxRun = Math.max(0, ...S.state.runs.map((r) => r.km));
    return {
      faixa: Math.max(st.maxStreak || 0, S.streak()) >= 12, touca: st.early >= 10, fone: st.runs >= 20, oculos: st.matchesFull >= 5, medalha: st.prs >= 1,
      munhequeira: st.sets >= 100, tenis: st.km >= 100, cachecol: S.proteinDays() >= 30, estrela: S.weeksMet() >= 4, nota: st.runs >= 10,
      lvl10: lvl >= 10, lvl15: lvl >= 15, km10: maxRun >= 10
    };
  };
})(window.PS);

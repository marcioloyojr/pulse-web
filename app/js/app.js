// Pulse — roteador, eventos, animações e conexão com o Claude
(function () {
  const S = window.PS, V = window.PV, U = V.U, R = window.PR, H = window.PH, A = window.PA;
  const ROUTES = ['inicio', 'perfil', 'dieta', 'refeicao', 'desafios', 'treino', 'famosos', 'sessao', 'corrida', 'esportes', 'tenis', 'tecnica', 'jogo', 'raquete', 'diario', 'partida', 'corpo', 'mascote', 'evolucao', 'historico', 'avisos', 'diagnostico', 'volei', 'tenisc', 'movimento', 'quadra', 'conta', 'execucao', 'eu'].concat(window.PRoutesX || []);
  const P = window.PApp = { db: null, uid: null, user: null, sample: null, downloads: null, challenges: [], board: [] };
  const root = document.getElementById('app');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let route = null;

  const st = document.createElement('style'); st.textContent = window.PM.css; document.head.appendChild(st);

  // ---------- animações ----------
  const anims = {};
  const stageFix = (svg) => svg.replace('style="position: absolute; inset: 0"', '');
  const mkAnim = (key, Cls, svgFn, panelFn) => {
    const inst = new Cls(); let lastPanel = '';
    inst.setState = (p) => {
      const onlyT = Object.keys(p).every((k) => k === 't');
      Object.assign(inst.state, p);
      if (!onlyT) { P.render(); return; }
      const stage = document.getElementById('anim-stage'), panel = document.getElementById('anim-panel');
      if (!stage) return;
      const v = inst.renderVals();
      stage.innerHTML = stageFix(svgFn(v));
      const html = panelFn(v);
      const key = html.replace(/m\d+/g, ''); if (panel && key !== lastPanel) { panel.innerHTML = html; lastPanel = key; }
    };
    inst.running = false;
    anims[key] = inst; return inst;
  };
  const REG = { tec: [() => A.Tec, (v) => A.tecSVG(v), (v) => R.tecPanel(v), 'tecnica'], jogo: [() => A.Jogo, (v) => A.jogoSVG(v), (v) => R.jogoPanel(v), 'jogo'], mov: [() => A.Move, (v) => A.moveSVG(v), (v) => R.tecPanel(v), 'movimento'], quad: [() => A.Quadra, (v) => A.quadraSVG(v), (v) => R.quadraPanel(v), 'quadra'] };
  const ROUTE_ANIM = { tecnica: 'tec', jogo: 'jogo', movimento: 'mov', quadra: 'quad' };
  const anim = (key) => {
    const inst = anims[key] || mkAnim(key, REG[key][0](), REG[key][1], REG[key][2]);
    if ((key === 'mov' || key === 'quad') && inst.state.sport !== U.qs && (U.qs === 'volei' || U.qs === 'tenis')) { inst.state.sport = U.qs; inst.state.t = 0; if (key === 'mov') inst.state.tech = Object.keys(A.MOVES[U.qs])[0]; else inst.state.sc = 'a'; }
    return inst;
  };
  P.tecVals = () => anim('tec').renderVals();
  P.jogoVals = () => anim('jogo').renderVals();
  P.animVals = (k) => anim(k).renderVals();
  const syncAnims = () => {
    Object.entries(REG).forEach(([k, r]) => {
      const inst = anims[k]; if (!inst) return;
      if (route === r[3] && !inst.running) { inst.running = true; inst.componentDidMount(); }
      if (route !== r[3] && inst.running) { inst.running = false; inst.componentWillUnmount(); }
    });
  };
  H.anim = (v) => {
    const inst = ROUTE_ANIM[route] ? anim(ROUTE_ANIM[route]) : null; if (!inst) return false;
    const vals = inst.renderVals();
    if (v === 'togglePlay') vals.togglePlay();
    else { const [list, i] = v.split(':'); const it = vals[list] && vals[list][+i]; if (it) it.pick(); }
    return false;
  };

  // ---------- render ----------
  P.render = () => {
    const a = document.activeElement, focus = a && a !== document.body && root.contains(a) ? { id: a.id, f: a.getAttribute('data-f'), s: a.selectionStart, e: a.selectionEnd } : null;
    let html;
    try { html = R[route](); } catch (er) { console.error(er); html = `<section class="hero">${V.top(['Pulse'])}<h1 class="h1">Algo deu errado.</h1><p class="note">${V.e(String(er && er.message || er))}</p><a class="btn" href="#inicio">Voltar ao início</a></section>`; }
    try { window.PM && window.PM.keep && window.PM.keep(); } catch (er) { }
    if (window.PPAL) html = window.PPAL.map(html);
    root.innerHTML = html.replace(/style="position: absolute; inset: 0"/g, '');
    // Safari/Firefox: o vidro do topo refrata os blobs (cena); no Chrome refrata ao vivo
    root.querySelectorAll('.hero').forEach((h) => { if (h.querySelector('.glass') && h.querySelector(':scope > .lg-backdrop')) h.classList.add('lg-scene'); });
    renderNav();
    if (focus) {
      const el = (focus.id && document.getElementById(focus.id)) || (focus.f && root.querySelector(`[data-f="${focus.f}"]`));
      if (el) { el.focus({ preventScroll: true }); try { if (focus.s != null) el.setSelectionRange(focus.s, focus.e); } catch (er) { } }
    }
    if (route === 'desafios' || route === 'amigos' || route === 'eu') resolveNames();
    try { window.PNarr && window.PNarr.bind(route); } catch (er) { console.error(er); }
    try { window.PMove && window.PMove.bind(route); } catch (er) { console.error(er); }
    (window.PAfterRender || []).forEach((f) => { try { f(route); } catch (er) { console.error(er); } });
  };

  // ---------- toast ----------
  let toastT = null;
  P.toast = (msg, mood = 'happy') => {
    let el = document.getElementById('toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast glass'; el.setAttribute('role', 'status'); el.innerHTML = '<span class="tin" style="display:flex;align-items:center;gap:10px"></span>'; document.body.appendChild(el); }
    const tin = el.querySelector('.tin');
    tin.innerHTML = `${V.mascot({ mood, size: 34 })}<span></span>`;
    tin.lastChild.textContent = msg;
    if (el.style.display === 'block') { el.style.display = 'none'; void el.offsetWidth; }
    el.style.display = 'block';
    clearTimeout(toastT); toastT = setTimeout(() => { el.style.display = 'none'; }, 2800);
  };

  // ---------- rotas e transição ----------
  const nav = document.getElementById('nav');
  let navSync = false;
  const renderNav = () => {
    const cur = V.tabOf(route);
    if (!nav.firstChild) {
      nav.innerHTML = V.tabbar(route);
      // arrastar a lente até outra aba também navega (o toque já navega pelo link)
      nav.addEventListener('lg:change', (ev) => { if (navSync) return; const t = ev.detail && ev.detail.tab; const h = t && t.getAttribute('href'); if (h && V.tabOf(location.hash.slice(1)) !== h.slice(1)) location.hash = h; });
      return;
    }
    const tabs = [...nav.querySelectorAll('[role=tab]')];
    tabs.forEach((a) => { if (a.getAttribute('href') === '#' + cur) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    const i = V.TABS.indexOf(cur), bar = nav.querySelector('.lg-tabs');
    if (bar && tabs[i] && tabs[i].getAttribute('aria-selected') !== 'true') {
      if (bar.lgSelect) { navSync = true; try { bar.lgSelect(i); } finally { navSync = false; } }
      else tabs.forEach((a, j) => a.setAttribute('aria-selected', String(j === i)));
    }
  };
  const DEPTH = { transferir: 1, exame: 2, exames: 1, amigos: 1, plano: 1, planos: 1, execucao: 2, conta: 2, historico: 1, avisos: 1, diagnostico: 2, volei: 1, tenisc: 1, movimento: 2, quadra: 2, desafios: 1, corpo: 1, mascote: 1, evolucao: 2, perfil: 1, refeicao: 1, sessao: 1, famosos: 1, tenis: 1, tecnica: 2, jogo: 2, raquete: 2, diario: 2, partida: 2 };
  const EASE = 'cubic-bezier(.16,1,.3,1)';
  let tap = { x: innerWidth / 2, y: innerHeight * 0.85, t: 0 }, token = 0, curOut = null;
  document.addEventListener('pointerdown', (ev) => { tap = { x: ev.clientX, y: ev.clientY, t: Date.now() }; }, true);
  const direction = (from, to) => {
    const a = V.TABS.indexOf(V.tabOf(from)), b = V.TABS.indexOf(V.tabOf(to));
    if (a !== b) return b > a ? 1 : -1;
    return (DEPTH[to] || 0) >= (DEPTH[from] || 0) ? 1 : -1;
  };
  // conteúdo novo entra em camadas: blobs → títulos → seções → barras
  // entrada limpa: só opacidade no conteiro (transform num ancestral desloca o que é fixo), blocos sobem 8px em sequência
  const EASE_OUT = 'cubic-bezier(.2,.8,.2,1)';
  const enter = () => {
    if (reduce) return;
    root.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: EASE_OUT });
    [...root.querySelectorAll('.hero > :not(.blobs):not(.blob):not(.grain), .wrap > *, .lv > *, .home > *, .eu > *')].slice(0, 8).forEach((el, i) => {
      const t = { duration: 340, delay: 30 + i * 32, easing: EASE_OUT, fill: 'backwards' };
      if (el.matches('.glass') || el.querySelector('.glass')) { el.animate([{ transform: 'translate3d(0,8px,0)' }, { transform: 'none' }], t); return; }
      el.animate([{ opacity: 0, transform: 'translate3d(0,8px,0)' }, { opacity: 1, transform: 'none' }], t);
    });
    [...root.querySelectorAll('.bar i')].slice(0, 30).forEach((el, i) => { el.style.transformOrigin = 'left center'; el.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 600, delay: 120 + i * 14, easing: EASE_OUT, fill: 'backwards' }); });
  };
  const HIDDEN = ['esportes', 'tenis', 'tecnica', 'jogo', 'raquete', 'diario', 'partida', 'volei', 'tenisc', 'movimento', 'quadra'];
  const go = () => {
    const h = (location.hash || '').replace('#', '');
    if (HIDDEN.includes(h)) { history.replaceState(null, '', '#inicio'); }
    const next = ROUTES.includes(h) && !HIDDEN.includes(h) ? h : 'inicio';
    const first = route === null, changed = next !== route;
    const apply = () => { route = next; if (ROUTE_ANIM[next]) anim(ROUTE_ANIM[next]); P.render(); syncAnims(); if (changed) window.scrollTo(0, 0); };
    const my = ++token; if (curOut) { curOut.cancel(); curOut = null; }
    if (!changed || first || reduce) { apply(); return; }
    const out = curOut = root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
    out.onfinish = () => { if (my !== token) return; apply(); out.cancel(); curOut = null; enter(); };
  };
  window.addEventListener('hashchange', go);

  // ---------- eventos ----------
  const setPath = (path, val) => {
    const [k, ...rest] = path.split('.');
    let obj = k in U ? U : S.state;
    if (!rest.length) { obj[k] = val; return obj === S.state; }
    if (obj[k] == null) obj[k] = {};
    let o = obj[k]; for (let i = 0; i < rest.length - 1; i++) o = o[rest[i]];
    o[rest[rest.length - 1]] = val; return obj === S.state;
  };
  root.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-a]'); if (!el || el.disabled) return;
    const fn = H[el.getAttribute('data-a')]; if (!fn) return;
    if (el.tagName !== 'A') ev.preventDefault();
    let r;
    try { r = fn(el.getAttribute('data-v'), el, ev); } catch (er) { console.error(er); P.toast('Algo deu errado.', 'tired'); }
    if (r === false) return;
    P.render();
    if (r && typeof r.then === 'function') r.then(P.render, (er) => { console.error(er); P.render(); });
  });
  root.addEventListener('input', (ev) => {
    const el = ev.target, f = el.getAttribute && el.getAttribute('data-f'); if (!f) return;
    let val = el.value; if (el.hasAttribute('data-num')) val = val === '' ? 0 : +String(val).replace(',', '.');
    setPath(f, val);
    if (el.type === 'range') { const o = document.getElementById('pf-hv'); if (o) o.textContent = (val / 100).toFixed(2).replace('.', ','); return; }
    if (el.hasAttribute('data-live')) P.render();
  });
  root.addEventListener('change', (ev) => {
    const el = ev.target;
    if (el.getAttribute && el.getAttribute('data-file')) { const fn = H[el.getAttribute('data-file')]; if (fn) fn(el.files && (el.multiple ? [...el.files] : el.files[0])); el.value = ''; return; }
    const f = el.getAttribute && el.getAttribute('data-f'); if (!f) return;
    const isState = !(f.split('.')[0] in U);
    if (isState) S.commit();
    if (el.type === 'range') P.render();
  });
  root.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' && ev.target.id === 'tt-msg') { ev.preventDefault(); const b = root.querySelector('[data-a="tt-send"]'); if (b && !b.disabled) b.click(); }
  });

  // cronômetros: corrida (tempo, km e pace do GPS) e descanso entre séries
  let gpsShown = false;
  setInterval(() => {
    const r = S.state.runLive;
    if (route === 'corrida' && r && r.running) {
      const el = (r.acc + Date.now() - r.t0) / 1000, c = document.getElementById('run-clock'); if (c) c.textContent = S.hhmm(el);
      if (r.gps && S.liveTrack) { const t = S.liveTrack(), k = document.getElementById('run-km'), p = document.getElementById('run-pace'); if (k) k.textContent = S.fmt(t.km, 2); if (p) p.textContent = t.km > 0.05 ? S.pace(el, t.km) : '—'; if (r.gpsOk && !gpsShown) { gpsShown = true; P.render(); } }
    }
    if (!r) gpsShown = false;
    const rest = U.rest;
    if (rest && !rest.done) {
      const left = (rest.end - Date.now()) / 1000, c = document.getElementById('rest-clock'); if (c) c.textContent = S.hhmm(Math.max(0, left));
      if (left <= 0) { rest.done = true; try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (er) { } P.toast('Descanso acabou: próxima série!', 'jump'); setTimeout(() => { if (U.rest === rest) { U.rest = null; if (route === 'sessao') P.render(); } }, 1500); }
    }
  }, 1000);

  // ---------- Claude ----------
  P.ask = async (prompt, files) => {
    const s = P.sample; if (!s) return null;
    try {
      const opts = { modelTier: 'default' };
      if (files && files.length) { const lim = await s.limits(); if (!lim || !lim.images) return null; opts.images = files; }
      const r = await s(prompt, opts); return r && r.text ? r.text.trim() : null;
    } catch (er) { if (er && er.code === 'not_granted') P.sample = null; return null; }
  };
  P.askJSON = async (prompt, files) => {
    const s = P.sample; if (!s) return null;
    try {
      const opts = { modelTier: 'default' };
      if (files && files.length) { const lim = await s.limits(); if (!lim || !lim.images) return null; opts.images = files; }
      const v = await s.json(prompt, opts); return v && typeof v === 'object' ? v : {};
    } catch (er) { if (er && er.code === 'not_granted') P.sample = null; return {}; }
  };

  // nomes dos amigos no ranking
  const resolveNames = async () => {
    if (!P.user) return;
    const els = [...root.querySelectorAll('[data-name]')].filter((x) => x.getAttribute('data-name') !== P.uid);
    if (!els.length) return;
    try { const ps = await P.user.profiles([...new Set(els.map((x) => x.getAttribute('data-name')))]); els.forEach((x) => { const p = ps && ps[x.getAttribute('data-name')]; x.textContent = (p && p.name) || 'Amigo'; }); } catch (er) { }
  };

  const docsOf = (snap) => (snap && (snap.docs || snap) || []).map((d) => Object.assign({ id: d.id }, typeof d.data === 'function' ? d.data() : d));
  async function connect() {
    if (!window.claude || typeof window.claude.use !== 'function') return;
    const [db, user, sample, downloads, mcp] = await Promise.all(['db', 'user', 'sample', 'downloads', 'mcp'].map((n) => window.claude.use(n).catch(() => null)));
    P.sample = sample; P.downloads = downloads; P.mcp = mcp;
    if (user) { P.user = user; try { P.uid = await user.id(); } catch (er) { } }
    if (db && P.uid) {
      P.db = db;
      await S.connect(db, P.uid);
      if (window.PStrava) setTimeout(() => window.PStrava.autoSync(), 1500);
      if (P._subs) { if (route !== 'tecnica' && route !== 'jogo') P.render(); return; }
      P._subs = true;
      try { db.collection('challenges').orderBy('created', 'desc').limit(20).onSnapshot((snap) => { P.challenges = docsOf(snap).map((c) => Object.assign(c, { title: String(c.title || 'Desafio').slice(0, 60), goal: +c.goal || 0 })); S.checkRanks && S.checkRanks(P.challenges, P.board, P.uid); if (route === 'desafios') P.render(); }, () => { }); } catch (er) { }
      try { db.collection('board').onSnapshot((snap) => { const m = S.month(); P.people = docsOf(snap).map(window.PSocial ? window.PSocial.clean : (b) => b); P.board = docsOf(snap).filter((b) => b.m === m).map((b) => ({ id: b.id, km: +b.km || 0, treinos: +b.treinos || 0, pontos: +b.pontos || 0, color: String(b.color || ''), joined: Array.isArray(b.joined) ? b.joined.map(String) : [] })); S.checkRanks && S.checkRanks(P.challenges, P.board, P.uid); if (route === 'desafios' || route === 'amigos' || route === 'eu') P.render(); }, () => { }); } catch (er) { }
    }
    if (route !== 'tecnica' && route !== 'jogo') P.render();
  }

  P.connect = connect;

  // ---------- início ----------
  S.load();
  go();
  connect();
})();

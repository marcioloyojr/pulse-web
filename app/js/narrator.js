// Pulse — narrador (Pulso que acompanha a rolagem), cápsula de capítulos, dial da semana e texto revelado.
// Um laço só, que dorme quando nada se move. Física por amortecimento exponencial e mola.
(function () {
  const V = window.PV, MQ = matchMedia('(prefers-reduced-motion: reduce)');
  const damp = (cur, goal, dt, tau = 52) => cur + (goal - cur) * (1 - Math.exp(-Math.min(dt, 48) / tau));
  function spring(s, goal, dt, k = 170, z = 0.5) {
    const h = Math.min(dt, 48) / 1000, n = Math.ceil(h / 0.004), d = h / n, w = 2 * z * Math.sqrt(k);
    for (let i = 0; i < n; i++) { s.v += (k * (goal - s.x) - w * s.v) * d; s.x += s.v * d; }
    return s;
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  window.PN = { damp, spring };

  // ---------- elementos fixos (fora do #app, que é animado na troca de tela) ----------
  const narr = document.createElement('div');
  narr.id = 'narr'; narr.hidden = true;
  narr.innerHTML = `<div class="narr-bub glass" id="narr-bub" data-glass-refraction="14" role="status" aria-live="polite" hidden><p class="nb-t"></p><div class="nb-row"><a class="nb-a" href="#"></a><button type="button" class="nb-x" aria-label="Fechar comentário do Pulso">×</button></div></div><button type="button" class="narr-btn" aria-expanded="false" aria-controls="narr-bub" aria-label="Pulso: comentar este capítulo"></button>`;
  const top = document.createElement('div');
  top.id = 'topcap'; top.hidden = true;
  // o menu é recriado quando a lista muda (o componente de vidro registra os itens ao nascer)
  let menuSig = '';
  const buildMenu = (items) => {
    const sig = items.map((x) => x.join(':')).join('|'); if (sig === menuSig) return; menuSig = sig;
    top.innerHTML = `<div class="lg-menu" data-placement="bottom"><button type="button" class="glass lg-button topcap-btn" data-glass-interactive aria-haspopup="menu" aria-label="Capítulos da página"><span class="tc-n">${items[0][1]}</span><span class="tc-name">${V.e(items[0][2])}</span><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button><div class="glass lg-menu-panel" role="menu" aria-label="Ir para o capítulo">${items.map(([id, n, name]) => `<button type="button" role="menuitem" data-go="${id}"><b>${n}</b> ${V.e(name)}</button>`).join('')}</div></div>`;
  };
  const mount = () => { document.body.appendChild(top); document.body.appendChild(narr); };
  if (document.body) mount(); else addEventListener('DOMContentLoaded', mount);
  const bub = narr.querySelector('.narr-bub'), btn = narr.querySelector('.narr-btn');

  // ---------- estado ----------
  let chaps = [], active = null, heroEl = null, dial = null, reveals = [], route = '';
  let lastY = scrollY, vel = 0, raf = 0, last = 0, bubT = 0, userClosed = false, moodNow = '';
  const pulse = { x: 0, v: 0 }, show = { x: 0, v: 0 }, pop = { x: 0, v: 0 }, capS = { x: 0, v: 0 };
  let wantShow = 0, wantPop = 0, wantCap = 0, tilt = 0;

  const setMood = (m) => { if (m === moodNow) return; moodNow = m; btn.innerHTML = V.mascot({ mood: m || 'idle', size: 58 }); };
  const say = (ch, auto) => {
    if (!ch) return;
    bub.querySelector('.nb-t').textContent = ch.dataset.say;
    const a = bub.querySelector('.nb-a'), href = ch.dataset.act;
    a.hidden = !href; if (href) { a.href = href; a.textContent = ch.dataset.actL; }
    setMood(ch.dataset.mood);
    bub.hidden = false; wantPop = 1; btn.setAttribute('aria-expanded', 'true');
    clearTimeout(bubT); if (auto) bubT = setTimeout(hideBub, 5500);
    wake();
  };
  const hideBub = () => { wantPop = 0; btn.setAttribute('aria-expanded', 'false'); wake(); };
  btn.addEventListener('click', () => { if (wantPop) { userClosed = true; hideBub(); } else { userClosed = false; say(active, false); } });
  bub.querySelector('.nb-x').addEventListener('click', () => { userClosed = true; hideBub(); });
  bub.querySelector('.nb-a').addEventListener('click', hideBub);
  top.addEventListener('lg:select', (ev) => { const id = ev.detail && ev.detail.item && ev.detail.item.dataset.go; const el = id && document.getElementById(id); if (el) { window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 70, behavior: MQ.matches ? 'auto' : 'smooth' }); el.querySelector('.chap-h') && el.querySelector('.chap-h').setAttribute('tabindex', '-1'); setTimeout(() => el.querySelector('.chap-h') && el.querySelector('.chap-h').focus({ preventScroll: true }), MQ.matches ? 0 : 500); } });

  // ---------- montar a cada render ----------
  let io = null;
  function bind(r) {
    route = r;
    const root = document.getElementById('app');
    chaps = r === 'inicio' ? [...root.querySelectorAll('[data-chap]')] : [];
    heroEl = r === 'inicio' ? root.querySelector('#home-mascot') : null;
    const on = chaps.length > 0;
    narr.hidden = !on; top.hidden = !on;
    if (!on) { active = null; wantShow = 0; wantPop = 0; wantCap = 0; show.x = 0; pop.x = 0; capS.x = 0; bub.hidden = true; paint(); return; }
    const list = chaps.map((c) => [c.id, c.dataset.n, c.dataset.name]);
    const ex = root.querySelector('.explore'); if (ex) { ex.id = 'ch-explorar'; list.push(['ch-explorar', '05', 'Explorar']); }
    buildMenu(list);
    if (io) io.disconnect();
    io = new IntersectionObserver((ents) => {
      // capítulo ativo = o mais alto que cruzou a faixa central da tela
      const vis = chaps.filter((c) => { const b = c.getBoundingClientRect(); return b.top < innerHeight * 0.55 && b.bottom > innerHeight * 0.3; });
      const next = vis[0] || null;
      if (next && next !== active) { active = next; if (!top.querySelector('.tc-n')) return; top.querySelector('.tc-n').textContent = next.dataset.n; top.querySelector('.tc-name').textContent = next.dataset.name; if (!userClosed && wantShow) say(next, true); else setMood(next.dataset.mood); }
    }, { threshold: [0, 0.25, 0.5, 0.75, 1], rootMargin: '-30% 0px -45% 0px' });
    chaps.forEach((c) => io.observe(c));
    // dial
    const w = root.querySelector('.dial-wrap');
    dial = w ? { w, rot: w.querySelector('.dial-rot'), labels: [...w.querySelectorAll('.dl')].map((g) => [g, +g.dataset.a]), days: [...w.querySelectorAll('.dial-day')], btns: [...w.querySelectorAll('[data-day]')], cur: +w.dataset.today, a: 0, goal: 0 } : null;
    if (dial) {
      dial.btns.forEach((b) => b.addEventListener('click', () => jumpDay(+b.dataset.day)));
      const p0 = dialP(); dial.a = dial.goal = MQ.matches ? -dial.cur * 24 : -p0 * 6 * 24;
      if (MQ.matches) pickDay(dial.cur, true);
    }
    reveals = [...root.querySelectorAll('.reveal')].map((p) => ({ p, words: [...p.querySelectorAll('span[style]')], lit: -1 }));
    active = null; userClosed = false; moodNow = '';
    setMood(chaps[0].dataset.mood);
    onScroll(); wake();
  }

  // ---------- dial: rolar gira os dias; tocar num dia leva até ele ----------
  function dialP() {
    if (!dial || MQ.matches) return 0;
    const stick = dial.w.firstElementChild, b = dial.w.getBoundingClientRect(), st = stick.offsetHeight, topOff = parseFloat(getComputedStyle(stick).top) || 76;
    return clamp((topOff - b.top) / Math.max(1, b.height - st), 0, 1);
  }
  function pickDay(i, quiet) {
    if (!dial || i === dial.cur && !quiet) return;
    dial.cur = i;
    dial.days.forEach((d) => { d.hidden = +d.dataset.i !== i; });
    dial.btns.forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.day === i)));
    if (!quiet) { try { navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive && navigator.vibrate(6); } catch (er) { } }
  }
  function jumpDay(i) {
    if (MQ.matches) { pickDay(i); dial.goal = dial.a = -i * 24; paint(); return; }
    const stick = dial.w.firstElementChild, b = dial.w.getBoundingClientRect(), st = stick.offsetHeight, topOff = parseFloat(getComputedStyle(stick).top) || 76;
    const y = scrollY + b.top - topOff + (i / 6) * (b.height - st) + 1;
    window.scrollTo({ top: y, behavior: 'smooth' });
  }

  // ---------- rolagem ----------
  function onScroll() {
    if (!chaps.length) return;
    const y = scrollY; vel = y - lastY; lastY = y;
    const hb = heroEl ? heroEl.getBoundingClientRect() : null;
    const heroGone = !hb || hb.bottom < 40;
    if (heroGone && !wantShow && active && !userClosed) setTimeout(() => { if (wantShow && active) say(active, true); }, 260);
    wantShow = heroGone ? 1 : 0; wantCap = heroGone ? 1 : 0;
    if (!heroGone && wantPop) hideBub();
    if (dial) { const p = dialP(); if (!MQ.matches) { dial.goal = -p * 6 * 24; pickDay(Math.round(p * 6)); } }
    reveals.forEach((r) => {
      const b = r.p.getBoundingClientRect(), q = clamp((innerHeight * 0.88 - b.top) / (b.height + innerHeight * 0.4), 0, 1);
      const n = MQ.matches ? r.words.length : Math.floor(q * r.words.length * 1.1);
      if (n !== r.lit) { r.lit = n; r.words.forEach((w, i) => w.classList.toggle('on', i < n)); }
    });
    wake();
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });

  // ---------- laço que dorme ----------
  function wake() { if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  function tick(t) {
    raf = 0; const dt = t - last; last = t;
    const rm = MQ.matches;
    if (rm) { show.x = wantShow; pop.x = wantPop; capS.x = wantCap; tilt = 0; pulse.x = 0; }
    else {
      spring(show, wantShow, dt, 210, 0.62); spring(pop, wantPop, dt, 260, 0.6); spring(capS, wantCap, dt, 240, 0.7);
      // o Pulso fica para trás na rolagem e volta com mola; inclina com a velocidade
      spring(pulse, clamp(-vel * 0.9, -26, 26), dt, 140, 0.45); vel = damp(vel, 0, dt, 60);
      tilt = damp(tilt, clamp(vel * 0.6, -14, 14), dt, 80);
      if (dial) dial.a = damp(dial.a, dial.goal, dt, 70);
    }
    paint();
    const moving = Math.abs(show.x - wantShow) > 0.002 || Math.abs(show.v) > 0.01 || Math.abs(pop.x - wantPop) > 0.002 || Math.abs(pop.v) > 0.01 || Math.abs(capS.x - wantCap) > 0.002 || Math.abs(pulse.x) > 0.05 || Math.abs(pulse.v) > 0.05 || Math.abs(vel) > 0.05 || (dial && Math.abs(dial.a - dial.goal) > 0.02);
    if (moving && !rm) raf = requestAnimationFrame(tick);
    if (pop.x < 0.01 && !wantPop) bub.hidden = true;
  }
  function paint() {
    const s = Math.max(0, show.x);
    btn.style.translate = `0 ${(pulse.x + (1 - s) * 90).toFixed(2)}px`;
    btn.style.scale = (0.4 + 0.6 * s).toFixed(4);
    btn.style.rotate = tilt.toFixed(2) + 'deg';
    btn.style.visibility = s < 0.02 ? 'hidden' : 'visible';
    const p = Math.max(0, pop.x);
    bub.style.scale = `${(0.55 + 0.45 * p).toFixed(4)} ${(0.35 + 0.65 * p).toFixed(4)}`;
    bub.style.translate = `0 ${((1 - p) * 26).toFixed(2)}px`;
    bub.style.visibility = p < 0.02 ? 'hidden' : 'visible';
    const c = Math.max(0, capS.x);
    top.style.translate = `-50% ${((1 - c) * -80).toFixed(2)}px`;
    top.style.visibility = c < 0.02 ? 'hidden' : 'visible';
    if (dial && dial.rot) {
      dial.rot.style.rotate = dial.a.toFixed(2) + 'deg';
      // dias perto das pontas do arco somem para não brigar com o texto
      dial.labels.forEach(([g, a]) => { const o = clamp(1 - (Math.abs(a + dial.a) - 66) / 22, 0, 1).toFixed(3); if (g.__o !== o) { g.__o = o; g.style.opacity = o; } });
    }
  }

  window.PNarr = { bind };
})();

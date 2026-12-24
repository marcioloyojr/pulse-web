// Pulse — 6 personagens em vetor (guia "Personagens 3D e Expressões"): preto fosco, olhos brancos,
// humor só pelos olhos e pela postura. Animação por partes seguindo os fundamentos (comprimir e esticar,
// antecipação, continuidade, aceleração por molas, arcos, ação secundária).
window.PM = window.PM || {};
(function (M) {
  M.css = `@keyframes mTwinkle{0%,100%{opacity:.2;transform:scale(.6)}50%{opacity:1;transform:scale(1)}}@keyframes mzBob{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-2.6px) rotate(9deg)}}.mzF{transform-box:fill-box;transform-origin:center;animation:mzBob 2.8s ease-in-out infinite}@media (prefers-reduced-motion:reduce){.mzF{animation:none}}`;
  const CHARS = [['gota', 'Gota'], ['orelhas', 'Orelhas'], ['antena', 'Antena'], ['quadrado', 'Quadrado'], ['sino', 'Sino'], ['crista', 'Crista']];
  const NAME = Object.fromEntries(CHARS);
  const MOOD = { idle: 'neutro', happy: 'feliz', jump: 'feliz', focus: 'focado', spin: 'surpreso', surprise: 'surpreso', tired: 'cansado', think: 'curioso', float: 'neutro', neutro: 'neutro', feliz: 'feliz', focado: 'focado', surpreso: 'surpreso', cansado: 'cansado', curioso: 'curioso' };
  M.chars = () => CHARS.slice();
  M.charName = (id) => NAME[id] || NAME.gota;
  M.moods = () => [['neutro', 'Neutro', 'idle'], ['feliz', 'Feliz', 'happy'], ['focado', 'Focado', 'focus'], ['surpreso', 'Surpreso', 'surprise'], ['cansado', 'Cansado', 'tired'], ['curioso', 'Curioso', 'think']];
  M.preload = () => {};

  // anatomia (caixa 120 × 140, chão em 132)
  const C = {
    gota: { body: 'M71 13 C62 16 59 24 61 31 C78 44 95 59 95 85 C96 109 80 123 60 123 C40 123 24 109 25 85 C26 63 41 47 51 35 C57 27 62 17 71 13 Z', top: null, eyes: [[49, 77], [71, 77]], k: 1, sh: [[29, 92], [91, 92]], legs: [49, 71] },
    orelhas: { body: 'M60 26 C82 26 97 49 97 79 C97 107 82 123 60 123 C38 123 23 107 23 79 C23 49 38 26 60 26 Z', top: { back: 'M33 44 C29 34 30 22 33 12 C40 18 47 24 52 30 Z M87 44 C91 34 90 22 87 12 C80 18 73 24 68 30 Z', pivot: [60, 34] }, eyes: [[48, 72], [72, 72]], k: 1.05, sh: [[26, 90], [94, 90]], legs: [47, 73] },
    antena: { body: 'M37 52 C37 24 83 24 83 52 L83 101 C83 118 73 124 60 124 C47 124 37 118 37 101 Z', top: { front: 'M60 28 C59 20 61 13 66 9', ball: [67, 8], pivot: [60, 28] }, eyes: [[51, 58], [69, 58]], k: 0.86, sh: [[38, 86], [82, 86]], legs: [51, 69] },
    quadrado: { body: 'M44 32 H76 C90 32 97 39 97 53 V100 C97 115 88 123 74 123 H46 C32 123 23 115 23 100 V53 C23 39 30 32 44 32 Z', top: { circles: [[31, 33, 11.5], [89, 33, 11.5]], pivot: [60, 36] }, eyes: [[47, 70], [73, 70]], k: 1.05, sh: [[25, 88], [95, 88]], legs: [47, 73] },
    sino: { body: 'M60 25 C82 25 92 43 92 69 L95 108 Q89 116 83 110 Q77 118 71 112 Q65 119 59 112 Q53 119 47 112 Q41 118 35 110 Q29 116 25 108 L28 69 C28 43 38 25 60 25 Z', top: null, eyes: [[49, 62], [71, 62]], k: 0.98, sh: [[29, 84], [91, 84]], legs: [50, 70], hem: true },
    crista: { body: 'M60 42 C88 42 105 60 105 83 C105 107 87 123 60 123 C33 123 15 107 15 83 C15 60 32 42 60 42 Z', top: { front: 'M51 47 C52 33 58 22 66 15 C66 27 69 38 72 47 Z', pivot: [61, 46] }, eyes: [[48, 80], [72, 80]], k: 1.05, sh: [[18, 92], [102, 92]], legs: [48, 72] }
  };
  // braços: [ângulo do braço, ângulo do antebraço] a partir de "para baixo", positivo = para fora
  const POSE = {
    neutro: { L: [14, 6], R: [14, 6], tilt: 0, breath: 3.2, amp: 0.018 },
    feliz: { L: [138, 168], R: [138, 168], tilt: 0, breath: 2.4, amp: 0.02, hop: 2.6, wave: 1 },
    focado: { L: [52, -38], R: [52, -38], tilt: 0, breath: 2.2, amp: 0.012 },
    surpreso: { L: [78, 98], R: [78, 98], tilt: 0, breath: 2.8, amp: 0.016 },
    cansado: { L: [5, 1], R: [5, 1], tilt: 2, breath: 4.6, amp: 0.026, slump: 2.4 },
    curioso: { L: [10, 4], R: [24, 196], tilt: -6, breath: 3.4, amp: 0.016 }
  };
  const L1 = 15, L2 = 13, AW = 11;
  const eyePath = (mood, cx, cy, k, side) => {
    const s = (v) => (v * k).toFixed(2), X = (v) => (cx + v * k).toFixed(2), Y = (v) => (cy + v * k).toFixed(2);
    switch (mood) {
      case 'feliz': return `M${X(-7.5)} ${Y(3)} Q${X(0)} ${Y(-11)} ${X(7.5)} ${Y(3)} Q${X(5.8)} ${Y(4.6)} ${X(4.4)} ${Y(3.4)} Q${X(0)} ${Y(-3.6)} ${X(-4.4)} ${Y(3.4)} Q${X(-5.8)} ${Y(4.6)} ${X(-7.5)} ${Y(3)} Z`;
      case 'focado': { const d = side < 0 ? 1 : -1; return `M${X(-8 * d)} ${Y(-5)} L${X(8 * d)} ${Y(1.5)} Q${X(8.4 * d)} ${Y(8)} ${X(1 * d)} ${Y(8)} Q${X(-8.4 * d)} ${Y(7.6)} ${X(-8 * d)} ${Y(-5)} Z`; }
      case 'surpreso': return `M${X(-9.6)} ${Y(0)} A${s(9.6)} ${s(9.6)} 0 1 0 ${X(9.6)} ${Y(0)} A${s(9.6)} ${s(9.6)} 0 1 0 ${X(-9.6)} ${Y(0)} Z`;
      case 'cansado': { const o = side < 0 ? 1.6 : -1.6; return `M${X(-8.4)} ${Y(1 - o)} L${X(8.4)} ${Y(1 + o)} Q${X(7.6)} ${Y(8.6)} ${X(0)} ${Y(8.4)} Q${X(-7.6)} ${Y(8.6)} ${X(-8.4)} ${Y(1 - o)} Z`; }
      case 'curioso': { if (side < 0) return `M${X(-7)} ${Y(0)} A${s(7)} ${s(10.4)} 0 1 0 ${X(7)} ${Y(0)} A${s(7)} ${s(10.4)} 0 1 0 ${X(-7)} ${Y(0)} Z`; return `M${X(-5.2)} ${Y(-1)} Q${X(0)} ${Y(-5)} ${X(5.2)} ${Y(-1)} Q${X(5.6)} ${Y(5.8)} ${X(0)} ${Y(5.8)} Q${X(-5.6)} ${Y(5.8)} ${X(-5.2)} ${Y(-1)} Z`; }
      default: return `M${X(-6.4)} ${Y(0)} A${s(6.4)} ${s(9.4)} 0 1 0 ${X(6.4)} ${Y(0)} A${s(6.4)} ${s(9.4)} 0 1 0 ${X(-6.4)} ${Y(0)} Z`;
    }
  };
  const rad = (a) => a * Math.PI / 180;
  const armPts = (sh, side, a1, a2) => { const sx = side < 0 ? -1 : 1; const e = [sh[0] + sx * Math.sin(rad(a1)) * L1, sh[1] + Math.cos(rad(a1)) * L1]; const h = [e[0] + sx * Math.sin(rad(a2)) * L2, e[1] + Math.cos(rad(a2)) * L2]; return { e, h }; };
  const armD = (sh, p) => `M${sh[0].toFixed(1)} ${sh[1].toFixed(1)} Q${p.e[0].toFixed(1)} ${p.e[1].toFixed(1)} ${p.h[0].toFixed(1)} ${p.h[1].toFixed(1)}`;

  // risograph: grão de tinta (textura gerada uma vez)
  let GRAIN = null;
  const grain = () => {
    if (GRAIN !== null) return GRAIN;
    try { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const d = x.createImageData(64, 64); for (let i = 0; i < d.data.length; i += 4) { const r = Math.random(); const a = r > 0.93 ? 150 : r > 0.8 ? 60 : 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = 150; d.data[i + 3] = a; } x.putImageData(d, 0, 0); GRAIN = c.toDataURL(); } catch (er) { GRAIN = ''; }
    return GRAIN;
  };
  const riso = () => !!(window.PPAL && window.PPAL.riso());
  const INK = () => riso() ? { body: '#1A1A1A', lift: '#2C2C2C', mis: '#162DE6', eye: '#F3F1E7', shadow: '#162DE6' } : { body: '#1C1C20', lift: '#3B3B43', mis: '#2F54EB', eye: '#FFFFFF', shadow: '#000000' };

  let seq = 0;
  M.svg = function (o) {
    o = o || {};
    const id = NAME[o.char] ? o.char : 'gota', c = C[id], mood = MOOD[o.mood] || 'neutro', P = POSE[mood];
    const size = o.size || 120, stage = Math.max(1, Math.min(5, Number(o.stage || 2)));
    const u = 'z' + (++seq), ink = INK(), R = riso(), g = R ? grain() : '';
    const w = Math.round(size), h = Math.round(w * 140 / 120);
    const sc = { 1: 0.8, 2: 1, 3: 1.03, 4: 1.06, 5: 1.09 }[stage];
    const aL = armPts(c.sh[0], -1, P.L[0], P.L[1]), aR = armPts(c.sh[1], 1, P.R[0], P.R[1]);
    const top = c.top;
    const topBack = top && (top.back || top.circles) ? (top.back ? `<path d="${top.back}"/>` : top.circles.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')) : '';
    const topFront = top && top.front ? `<path d="${top.front}" ${top.ball ? 'fill="none" stroke-width="3.4" stroke-linecap="round"' : ''}/>${top.ball ? `<circle cx="${top.ball[0]}" cy="${top.ball[1]}" r="4.4" stroke="none"/>` : ''}` : '';
    const silhouette = (fill) => `<g class="zTb" fill="${fill}">${topBack}</g><path d="${c.body}" fill="${fill}"/><g class="zTf" fill="${fill}" stroke="${fill}">${topFront}</g>`;
    const arm = (cls, sh, p, col) => `<path class="${cls}" d="${armD(sh, p)}" fill="none" stroke="${col}" stroke-width="${AW}" stroke-linecap="round"/><circle class="${cls}h" cx="${p.h[0].toFixed(1)}" cy="${p.h[1].toFixed(1)}" r="6.8" fill="${col}"/>`;
    const legs = (col) => c.legs.map((x) => `<path d="M${x - 6.5} ${c.hem ? 112 : 118} V128 Q${x - 6.5} 132 ${x - 2} 132 H${x + 6.5} Q${x + 9.5} 132 ${x + 9.5} 129 Q${x + 9.5} 125.5 ${x + 5.5} 125.5 V${c.hem ? 112 : 118} Z" fill="${col}"/>`).join('');
    const eyes = c.eyes.map(([x, y], i) => `<path class="zE${i ? 'R' : 'L'}" d="${eyePath(mood, x, y, c.k, i ? 1 : -1)}" fill="${ink.eye}"/>`).join('');
    const tilt = P.tilt || 0, slump = P.slump || 0;
    const accIds = String(o.accessory || '').split(',').filter(Boolean), A = window.PAcc && accIds.length ? window.PAcc.layers(accIds, id, c, u + 'c') : { front: '', top: '', legs: '', hands: '', float: '' };
    const cuff = (sh, p) => { const t = 0.66, v = 1 - t; return [v * v * sh[0] + 2 * v * t * p.e[0] + t * t * p.h[0], v * v * sh[1] + 2 * v * t * p.e[1] + t * t * p.h[1]]; }, wL = cuff(c.sh[0], aL), wR = cuff(c.sh[1], aR);
    const handsAt = A.hands ? A.hands.replace('class="zwL"', `class="zwL" cx="${wL[0].toFixed(1)}" cy="${wL[1].toFixed(1)}"`).replace('class="zwR"', `class="zwR" cx="${wR[0].toFixed(1)}" cy="${wR[1].toFixed(1)}"`) : '';
    const sil = `<g id="${u}s">${silhouette(R ? ink.body : `url(#${u}b)`)}${R ? '' : `<path d="${c.body}" fill="none" stroke="#4A4A53" stroke-width="1.1" opacity=".5"/>`}${arm('zaL', c.sh[0], aL, R ? ink.body : `url(#${u}b)`)}${arm('zaR', c.sh[1], aR, R ? ink.body : `url(#${u}b)`)}</g>`;
    const defs = `<defs>
        <linearGradient id="${u}b" gradientUnits="userSpaceOnUse" x1="34" y1="18" x2="78" y2="128"><stop offset="0" stop-color="${ink.lift}"/><stop offset=".55" stop-color="${ink.body}"/><stop offset="1" stop-color="#101012"/></linearGradient>
        <radialGradient id="${u}r" cx=".34" cy=".26" r=".62"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
        <mask id="${u}rm" maskContentUnits="userSpaceOnUse"><rect x="0" y="0" width="120" height="140" fill="url(#${u}r)"/></mask>
        <clipPath id="${u}c"><path d="${c.body}"/></clipPath>
        ${R ? `<pattern id="${u}d" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(22)"><circle cx="1.6" cy="1.6" r=".85" fill="#5A5A66"/></pattern>
        <pattern id="${u}g" width="24" height="24" patternUnits="userSpaceOnUse"><image href="${g}" width="24" height="24"/></pattern>
        <mask id="${u}sm" mask-type="alpha" maskContentUnits="userSpaceOnUse"><use href="#${u}s"/></mask>` : ''}
      </defs>`;
    return `<span class="m mz" data-c="${id}" data-m="${mood}" data-s="${size}" style="display:inline-flex;width:${w}px;height:${h}px"><svg width="100%" height="100%" viewBox="0 0 120 140" role="img" aria-label="${NAME[id]}, ${mood}" style="overflow:visible">
      ${defs}
      <ellipse class="zSh" cx="60" cy="133" rx="${c.hem ? 30 : 28}" ry="3.6" fill="${ink.shadow}" opacity="${R ? 0.55 : 0.45}"/>
      <g class="zFig" style="transform-box:view-box;transform-origin:60px 132px;transform:scale(${sc})">
        ${R ? `<g class="zMisL" transform="translate(-1.6 1.3)">${legs(ink.mis)}</g>` : ''}
        <g class="zLegs">${legs(R ? ink.body : '#141416')}${A.legs}</g>
        <g class="zBd" transform="translate(60 128) rotate(${tilt}) scale(1 1) translate(-60 ${-128 + slump})">
          ${R ? `<g class="zMis" transform="translate(-1.6 1.3)">${silhouette(ink.mis)}${arm('zMaL', c.sh[0], aL, ink.mis)}${arm('zMaR', c.sh[1], aR, ink.mis)}</g>` : ''}
          ${sil}
          ${R ? `<g clip-path="url(#${u}c)"><rect x="0" y="0" width="120" height="140" fill="url(#${u}d)" mask="url(#${u}rm)"/></g>
          <rect x="0" y="0" width="120" height="140" fill="url(#${u}g)" mask="url(#${u}sm)" opacity=".7"/>` : ''}
          ${A.front}${handsAt}
          <g class="zEyes">${eyes}</g>${A.top}${A.float}
        </g>
      </g></svg></span>`;
  };

  // ---------------- animação ----------------
  const MQ = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: true };
  const spring = (s, goal, dt, k = 170, z = 0.55) => { const hh = Math.min(dt, 48) / 1000, n = Math.ceil(hh / 0.004), d = hh / n, w = 2 * z * Math.sqrt(k); for (let i = 0; i < n; i++) { s.v += (k * (goal - s.x) - w * s.v) * d; s.x += s.v * d; } return s; };
  const S = (x) => ({ x, v: 0 });
  const live = new Set(), grave = [];
  let raf = 0, last = 0, io = null;
  const pageXY = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2 + scrollX, r.top + r.height / 2 + scrollY]; };
  const ease = (x) => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
  function make(el) {
    if (el.__z) return;
    const id = el.dataset.c, mood = el.dataset.m, size = +el.dataset.s, c = C[id] || C.gota, P = POSE[mood] || POSE.neutro;
    const q = (s) => el.querySelector(s), qa = (s) => [...el.querySelectorAll(s)];
    const z = { el, id, mood, size, c, small: size < 48, vis: true,
      bd: q('.zBd'), legs: q('.zLegs'), misL: q('.zMisL'), sh: q('.zSh'), eL: q('.zEL'), eR: q('.zER'),
      arms: { L: [q('.zaL'), q('.zaLh'), q('.zMaL'), q('.zMaLh')], R: [q('.zaR'), q('.zaRh'), q('.zMaR'), q('.zMaRh')] },
      tops: qa('.zTb, .zTf'), wr: { L: q('.zwL'), R: q('.zwR') },
      sx: S(1), sy: S(1), by: S(0), tilt: S(P.tilt || 0), top: S(0), ex: S(0), ey: S(0),
      aL1: S(P.L[0]), aL2: S(P.L[1]), aR1: S(P.R[0]), aR2: S(P.R[1]),
      t: Math.random() * 10, blinkAt: 0, blink: -1, lookAt: 0, look: [0, 0], hopAt: 0, hop: -1, swap: null };
    z.blinkAt = z.t + 1.2 + Math.random() * 3; z.lookAt = z.t + 0.8 + Math.random() * 2; z.hopAt = z.t + 0.6 + Math.random();
    el.__z = z;
    z.pos = pageXY(el);
    // continuidade entre telas redesenhadas: herda o estado do mesmo personagem que acabou de sair dali
    const j = grave.findIndex((g) => g.id === id && Math.abs(g.size - size) < 3 && g.pos && Math.hypot(g.pos[0] - z.pos[0], g.pos[1] - z.pos[1]) < 60);
    if (j >= 0) {
      const o = grave.splice(j, 1)[0];
      ['sx', 'sy', 'by', 'tilt', 'top', 'ex', 'ey', 'aL1', 'aL2', 'aR1', 'aR2'].forEach((k) => { z[k] = o[k]; });
      z.t = o.t; z.blinkAt = o.blinkAt; z.lookAt = o.lookAt; z.hopAt = o.hopAt; z.look = o.look;
      if (o.mood !== mood) { // antecipação: fecha os olhos no formato antigo, encolhe, troca e abre
        z.eL.setAttribute('d', eyePath(o.mood, c.eyes[0][0], c.eyes[0][1], c.k, -1)); z.eR.setAttribute('d', eyePath(o.mood, c.eyes[1][0], c.eyes[1][1], c.k, 1));
        z.swap = { at: z.t + 0.075 }; z.blink = z.t; z.sy.v -= 2.4; z.sx.v += 1.5;
      }
    } else if (!z.small && !MQ.matches) { z.sy.x = 0.9; z.sx.x = 1.06; }
    live.add(z);
    if (io) io.observe(el);
    wake();
  }
  function kill(z) { live.delete(z); if (io) io.unobserve(z.el); grave.push(Object.assign({}, z, { at: performance.now() })); }
  function step(z, dt) {
    const s = dt / 1000; z.t += s;
    const P = POSE[z.mood] || POSE.neutro, c = z.c;
    const br = Math.sin(z.t * Math.PI * 2 / P.breath) * P.amp; // respiração: comprimir e esticar com volume constante
    let ty = 0, hsy = 0, hsx = 0;
    const hopEvery = z.mood === 'feliz' && !z.small ? (z.el.dataset.hop === '1' ? 1.05 : P.hop) : 0;
    if (hopEvery && z.hop < 0 && z.t > z.hopAt) z.hop = z.t;
    if (z.hop >= 0) { // antecipação → impulso em arco → queda → aterrissagem → acomodação
      const p = (z.t - z.hop) / 0.72;
      if (p < 0.18) { const a = ease(p / 0.18); hsy = -0.1 * a; hsx = 0.07 * a; }
      else if (p < 0.82) { const a = (p - 0.18) / 0.64, arc = Math.sin(a * Math.PI); ty = -12 * arc; hsy = 0.07 * (1 - a) - 0.02; hsx = -0.05 * (1 - a); }
      else if (p < 1) { const a = (p - 0.82) / 0.18; hsy = -0.09 * Math.sin(a * Math.PI); hsx = 0.07 * Math.sin(a * Math.PI); }
      else { z.hop = -1; z.hopAt = z.t + hopEvery * (0.8 + Math.random() * 0.4); }
    }
    spring(z.sy, 1 + br + hsy, dt, 260, 0.45); spring(z.sx, 1 - br * 0.6 + hsx, dt, 260, 0.45);
    spring(z.by, ty, dt, 900, 0.9);
    const sway = Math.sin(z.t * 1.1) * (z.mood === 'curioso' ? 1.6 : 0.4);
    spring(z.tilt, (P.tilt || 0) + sway, dt, 60, 0.6);
    const wave = P.wave && !z.small ? Math.sin(z.t * 7) * 14 : 0;
    const swing = Math.sin(z.t * Math.PI * 2 / P.breath + 0.6) * 2.2; // braços atrasados em relação ao corpo
    spring(z.aL1, P.L[0] + swing, dt, 150, 0.5); spring(z.aL2, P.L[1] + swing * 1.4, dt, 120, 0.45);
    spring(z.aR1, P.R[0] + swing, dt, 150, 0.5); spring(z.aR2, P.R[1] + swing * 1.4 + wave, dt, 120, 0.45);
    spring(z.top, -(z.sy.v * 6 + z.by.v * 0.25 + z.tilt.v * 0.6), dt, 110, 0.32); // continuidade do topo
    if (z.t > z.lookAt && z.mood !== 'focado') { z.look = Math.random() < 0.35 ? [0, 0] : [(Math.random() - 0.5) * 3.2, (Math.random() - 0.6) * 2]; z.lookAt = z.t + 1.6 + Math.random() * 2.6; }
    spring(z.ex, z.look[0], dt, 420, 0.8); spring(z.ey, z.look[1], dt, 420, 0.8);
    if (z.blink < 0 && z.t > z.blinkAt) z.blink = z.t;
    let bk = 1;
    if (z.blink >= 0) { const p = (z.t - z.blink) / 0.24; bk = p < 0.3 ? 1 - ease(p / 0.3) * 0.92 : p < 0.45 ? 0.08 : p < 1 ? 0.08 + ease((p - 0.45) / 0.55) * 0.92 : 1; if (p >= 1) { z.blink = -1; z.blinkAt = z.t + (z.mood === 'focado' ? 4 : 2.2) + Math.random() * 3.2; if (Math.random() < 0.18) z.blinkAt = z.t + 0.28; } }
    if (z.swap && z.t >= z.swap.at) { z.eL.setAttribute('d', eyePath(z.mood, c.eyes[0][0], c.eyes[0][1], c.k, -1)); z.eR.setAttribute('d', eyePath(z.mood, c.eyes[1][0], c.eyes[1][1], c.k, 1)); z.swap = null; }
    const slump = P.slump || 0, lift = Math.min(0, z.by.x * 0.55);
    z.bd.setAttribute('transform', `translate(60 ${(128 + z.by.x).toFixed(2)}) rotate(${z.tilt.x.toFixed(2)}) scale(${z.sx.x.toFixed(4)} ${z.sy.x.toFixed(4)}) translate(-60 ${(-128 + slump).toFixed(2)})`);
    z.legs.setAttribute('transform', `translate(0 ${lift.toFixed(2)})`);
    if (z.misL) z.misL.setAttribute('transform', `translate(-1.8 ${(1.4 + lift).toFixed(2)})`);
    z.sh.setAttribute('transform', `translate(60 133) scale(${(1 + z.by.x / 40).toFixed(3)} 1) translate(-60 -133)`);
    if (c.top) { const pv = c.top.pivot; z.tops.forEach((t) => t.setAttribute('transform', `rotate(${(z.top.x * (t.classList.contains('zTb') ? 0.6 : 1)).toFixed(2)} ${pv[0]} ${pv[1]})`)); }
    const ey = c.eyes, eT = (i) => `translate(${(ey[i][0] + z.ex.x).toFixed(2)} ${(ey[i][1] + z.ey.x).toFixed(2)}) scale(1 ${bk.toFixed(3)}) translate(${-ey[i][0]} ${-ey[i][1]})`;
    z.eL.setAttribute('transform', eT(0)); z.eR.setAttribute('transform', eT(1));
    [['L', c.sh[0], -1, z.aL1.x, z.aL2.x], ['R', c.sh[1], 1, z.aR1.x, z.aR2.x]].forEach(([k, sh, side, a1, a2]) => {
      const p = armPts(sh, side, a1, a2), d = armD(sh, p), A = z.arms[k];
      A[0].setAttribute('d', d); A[1].setAttribute('cx', p.h[0].toFixed(1)); A[1].setAttribute('cy', p.h[1].toFixed(1));
      if (A[2]) { A[2].setAttribute('d', d); A[3].setAttribute('cx', p.h[0].toFixed(1)); A[3].setAttribute('cy', p.h[1].toFixed(1)); }
      const W = z.wr[k]; if (W) { const t = 0.66, u1 = 1 - t, bx = u1 * u1 * sh[0] + 2 * u1 * t * p.e[0] + t * t * p.h[0], by = u1 * u1 * sh[1] + 2 * u1 * t * p.e[1] + t * t * p.h[1]; W.setAttribute('cx', bx.toFixed(1)); W.setAttribute('cy', by.toFixed(1)); }
    });
  }
  function tick(now) {
    raf = 0; const dt = Math.min(48, (now - last) || 16); last = now;
    const tn = performance.now(); for (let i = grave.length - 1; i >= 0; i--) if (tn - grave[i].at > 600) grave.splice(i, 1);
    let any = false;
    live.forEach((z) => { if (!z.el.isConnected) { kill(z); return; } if (!z.vis) return; any = true; step(z, dt); });
    if (any && !document.hidden) raf = requestAnimationFrame(tick);
  }
  function wake() { if (!raf && !MQ.matches && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  // guarda onde cada um está logo antes de a tela ser redesenhada (para a continuidade)
  M.keep = () => live.forEach((z) => { if (z.el.isConnected) z.pos = pageXY(z.el); });
  function scan(n) { if (!n.querySelectorAll) return; if (n.classList && n.classList.contains('mz')) make(n); n.querySelectorAll('.mz').forEach(make); }
  function boot() {
    if (typeof IntersectionObserver !== 'undefined') io = new IntersectionObserver((es) => { es.forEach((e) => { const z = e.target.__z; if (z) z.vis = e.isIntersecting; }); wake(); }, { rootMargin: '80px' });
    new MutationObserver((ms) => {
      ms.forEach((m) => m.removedNodes.forEach((n) => { if (!n.querySelectorAll) return; (n.classList && n.classList.contains('mz') ? [n] : [...n.querySelectorAll('.mz')]).forEach((el) => { if (el.__z && live.has(el.__z)) kill(el.__z); }); }));
      ms.forEach((m) => m.addedNodes.forEach(scan));
    }).observe(document.documentElement, { childList: true, subtree: true });
    scan(document.body);
    document.addEventListener('visibilitychange', wake);
    if (MQ.addEventListener) MQ.addEventListener('change', wake);
  }
  if (typeof document !== 'undefined' && document.addEventListener && typeof MutationObserver !== 'undefined') { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot(); }
})(window.PM);

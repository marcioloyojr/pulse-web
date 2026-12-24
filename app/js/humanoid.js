// Pulse — boneco anatômico para "Como fazer": corpo humano em vista lateral, montado sobre o esqueleto do PMove,
// com cada músculo em uma forma própria. Principal em amarelo, secundários em azul; a cor cresce com o esforço.
(function () {
  const C = {
    near: '#5B606C', far: '#3A3E47', mus: '#666B78', musF: '#43474F', line: 'rgba(0,0,0,.28)',
    prim: '#D8DB0B', sec: '#2A87B8', head: '#5B606C', hair: '#2A2C31'
  };
  const f1 = (n) => n.toFixed(1);
  const pt = (p) => f1(p[0]) + ' ' + f1(p[1]);
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const mul = (a, k) => [a[0] * k, a[1] * k];
  const lerpP = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const unit = (v) => { const n = Math.hypot(v[0], v[1]) || 1; return [v[0] / n, v[1] / n]; };
  // curva suave fechada passando perto dos pontos
  const smooth = (P) => { const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let d = 'M' + pt(m(P[P.length - 1], P[0])); for (let i = 0; i < P.length; i++) d += ' Q' + pt(P[i]) + ' ' + pt(m(P[i], P[(i + 1) % P.length])); return d + 'Z'; };
  // membro afinando: cápsula de a (raio r1) até b (raio r2)
  const limb = (a, b, r1, r2) => { const d = unit(sub(b, a)), n = [-d[1], d[0]], k = 1.33;
    const A1 = add(a, mul(n, r1)), A2 = add(a, mul(n, -r1)), B1 = add(b, mul(n, r2)), B2 = add(b, mul(n, -r2));
    return `M${pt(A1)} L${pt(B1)} C${pt(add(B1, mul(d, r2 * k)))} ${pt(add(B2, mul(d, r2 * k)))} ${pt(B2)} L${pt(A2)} C${pt(add(A2, mul(d, -r1 * k)))} ${pt(add(A1, mul(d, -r1 * k)))} ${pt(A1)}Z`; };
  // ventre muscular ao longo do membro; side = +1 frente (anterior), -1 trás
  const belly = (a, b, r1, r2, u0, u1, side, inset = 0.5) => { const d = unit(sub(b, a)), an = [d[1], -d[0]], o = [], i = [], N = 9;
    for (let s = 0; s <= N; s++) { const v = s / N, u = u0 + (u1 - u0) * v, c = lerpP(a, b, u), r = r1 + (r2 - r1) * u, w = Math.sin(Math.PI * v);
      o.push(add(c, mul(an, side * r * (0.56 + 0.42 * w)))); i.push(add(c, mul(an, side * r * (inset - (inset + 0.12) * w)))); }
    return smooth(o.concat(i.reverse())); };

  let tuned = false;
  const ink = () => (window.PPAL && !window.PPAL.riso()) ? { prim: '#FF8A7A', sec: '#8FA6FF' } : { prim: '#D8DB0B', sec: '#2A87B8' };
  function side(pat, J, eq, M, H) {
    const K = ink(); C.prim = K.prim; C.sec = K.sec;
    if (!tuned) { tuned = true; Object.assign(H.COL, { pad: '#4A4E57', mat: '#2E323A' }); } // aparelhos neutros: a cor fica só no músculo
    const q = J.q, prim = M.prim, sec = M.sec || [], ef = Math.max(0, Math.min(1, M.effort == null ? 1 : M.effort));
    const hot = (m) => m === prim ? 1 : sec.indexOf(m) >= 0 ? 2 : 0;
    const op = (lvl, far) => (lvl === 1 ? 0.62 + 0.38 * ef : 0.5 + 0.3 * ef) * (far ? 0.7 : 1);
    const paint = (m, d, far) => { const h = hot(m); if (!h) return `<path d="${d}" fill="${far ? C.musF : C.mus}"/>`; return `<path d="${d}" fill="${far ? C.musF : C.mus}"/><path d="${d}" fill="${h === 1 ? C.prim : C.sec}" opacity="${op(h, far).toFixed(2)}"/>`; };
    const out = [H.propsBack(pat, J)];
    // ---- tronco: eixo quadril→pescoço, f = frente ----
    const u = unit(sub(J.neck, J.hip)), f = [-u[1], u[0]], T = Math.hypot(J.neck[0] - J.hip[0], J.neck[1] - J.hip[1]);
    const P = (s, x) => add(J.hip, add(mul(u, s * T), mul(f, x)));
    const PL = (arr) => smooth(arr.map(([s, x]) => P(s, x)));
    const torso = PL([[1.02, 6], [0.92, 11.5], [0.76, 14.5], [0.6, 11.5], [0.42, 9.5], [0.2, 10.5], [0.02, 11], [-0.12, 8], [-0.14, -6], [-0.02, -12], [0.22, -10], [0.45, -10.5], [0.72, -13.5], [0.9, -11.5], [1.02, -6]]);
    // ---- membros ----
    const R = { ua: [7, 5.2], fa: [5.4, 3.6], th: [10.6, 6.6], sh: [7, 4] };
    const legSet = (L, far) => {
      const th = limb(J.hip, L.kn, R.th[0], R.th[1]), sh = limb(L.kn, L.an, R.sh[0], R.sh[1]);
      return `<path d="${th}" fill="${far ? C.far : C.near}"/><path d="${sh}" fill="${far ? C.far : C.near}"/>`
        + paint('quadriceps', belly(J.hip, L.kn, R.th[0], R.th[1], 0.12, 0.97, 1), far)
        + paint('posteriores', belly(J.hip, L.kn, R.th[0], R.th[1], 0.18, 0.95, -1), far)
        + paint('panturrilha', belly(L.kn, L.an, R.sh[0], R.sh[1], 0.06, 0.72, -1, 0.35), far)
        + H.shoe(L.an, L.to, far ? '#24262B' : '#2E3036');
    };
    const armSet = (A, far) => {
      const ua = limb(J.sho, A.el, R.ua[0], R.ua[1]), fa = limb(A.el, A.wr, R.fa[0], R.fa[1]);
      return `<path d="${fa}" fill="${far ? C.far : C.near}"/>` + paint('antebraco', belly(A.el, A.wr, R.fa[0], R.fa[1], 0.04, 0.66, 1, 0.1), far)
        + `<path d="${ua}" fill="${far ? C.far : C.near}"/>`
        + paint('biceps', belly(J.sho, A.el, R.ua[0], R.ua[1], 0.3, 0.95, 1), far)
        + paint('triceps', belly(J.sho, A.el, R.ua[0], R.ua[1], 0.26, 0.96, -1), far)
        + paint('ombros', limb(J.sho, lerpP(J.sho, A.el, 0.36), 8.2, 5.8), far);
    };
    const hand = (A, far) => { const d = unit(sub(A.wr, A.el)); return `<path d="${limb(A.wr, add(A.wr, mul(d, 6)), 4.2, 3.6)}" fill="${far ? C.far : C.near}"/>`; };
    // de trás para a frente
    out.push(legSet(J.L2, true), armSet(J.far, true), hand(J.far, true));
    out.push(paint('gluteos', smooth([P(0.08, -6), P(0.02, -12.5), P(-0.14, -13), P(-0.26, -8), P(-0.2, -1), P(-0.04, 0)]), false));
    out.push(`<path d="${torso}" fill="${C.near}"/>`);
    out.push(paint('peito', PL([[0.93, 7], [0.9, 12], [0.77, 14.2], [0.63, 11.6], [0.6, 6], [0.78, 3.5]]), false));
    out.push(paint('abdomen', PL([[0.57, 9.6], [0.4, 9.4], [0.2, 10.2], [0.05, 9.6], [0.06, 3.5], [0.56, 3.2]]), false));
    out.push(`<path d="M${pt(P(0.43, 4))} L${pt(P(0.43, 9.4))} M${pt(P(0.28, 4))} L${pt(P(0.28, 9.8))}" stroke="${C.line}" stroke-width="1"/>`);
    out.push(paint('dorsais', PL([[0.86, -11.8], [0.72, -13.3], [0.52, -11], [0.38, -10], [0.46, -4.5], [0.8, -5]]), false));
    out.push(paint('lombar', PL([[0.37, -10], [0.22, -10], [0.06, -11], [0.06, -5], [0.34, -4.5]]), false));
    out.push(paint('trapezio', PL([[1.04, -3.5], [0.98, -9], [0.86, -12], [0.84, -6.5], [0.95, -2.5]]), false));
    // cabeça
    const hu = unit([Math.sin((q.t + q.hd) * Math.PI / 180), -Math.cos((q.t + q.hd) * Math.PI / 180)]), hf = [-hu[1], hu[0]];
    const HP = (s, x) => add(J.head, add(mul(hu, s), mul(hf, x)));
    out.push(`<path d="${limb(J.neck, lerpP(J.neck, J.head, 0.55), 5, 4.6)}" fill="${C.near}"/>`);
    out.push(`<path d="${smooth([HP(12.5, 1), HP(10, 9), HP(2, 12.5), HP(-4, 12.8), HP(-8.5, 10), HP(-12, 5), HP(-12.5, -2), HP(-8, -10), HP(1, -12.5), HP(9, -9)])}" fill="${C.head}"/>`);
    out.push(`<path d="${smooth([HP(12.5, 1), HP(10.5, 8), HP(5, 9), HP(6, -2), HP(3, -11), HP(9.5, -8.5)])}" fill="${C.hair}"/>`);
    out.push(`<ellipse cx="${f1(HP(0, -1)[0])}" cy="${f1(HP(0, -1)[1])}" rx="2.2" ry="3" fill="${C.far}"/>`);
    // perna e braço da frente
    out.push(legSet(J.L1, false));
    const armFocus = ['biceps', 'triceps', 'antebraco'].indexOf(prim) >= 0;
    if (!armFocus) out.push(armSet(J.near, false));
    out.push(H.propsFront(pat, J, eq));
    if (armFocus) out.push(armSet(J.near, false));
    out.push(hand(J.near, false));
    return out.join('');
  }


  // ---------------- vista de frente (elevação lateral, crossover, encolhimento, abdutora) ----------------
  function front(pat, q, eq, M, H) {
    const K = ink(); C.prim = K.prim; C.sec = K.sec; if (!tuned) { tuned = true; Object.assign(H.COL, { pad: '#4A4E57', mat: '#2E323A' }); }
    const prim = M.prim, sec = M.sec || [], ef = Math.max(0, Math.min(1, M.effort == null ? 1 : M.effort));
    const hot = (m) => m === prim ? 1 : sec.indexOf(m) >= 0 ? 2 : 0;
    const paint = (m, d) => { const h = hot(m); return `<path d="${d}" fill="${C.mus}"/>` + (h ? `<path d="${d}" fill="${h === 1 ? C.prim : C.sec}" opacity="${(h === 1 ? 0.62 + 0.38 * ef : 0.5 + 0.3 * ef).toFixed(2)}"/>` : ''); };
    const cx = 130, seated = !!pat.seated, hipY = seated ? 160 : 140, neckY = hipY - 62, up = q.shrug || 0, shY = neckY + 7 - up, out = [];
    if (pat.cables) out.push(`<circle cx="14" cy="16" r="7" fill="${H.COL.steel}"/><circle cx="246" cy="16" r="7" fill="${H.COL.steel}"/>`);
    if (seated) out.push(`<rect x="${cx - 36}" y="${hipY + 8}" width="72" height="9" rx="4" fill="${H.COL.bench}"/><rect x="${cx - 3}" y="${hipY + 17}" width="6" height="${H.G - hipY - 17}" fill="${H.COL.steel}"/>`);
    // pernas
    const lg = q.lg || 2;
    [-1, 1].forEach((s) => {
      const hp = [cx + s * 10, hipY + 2];
      let kn, an;
      if (seated) { kn = add(hp, [s * Math.sin(lg * Math.PI / 180) * 28, 12]); an = add(kn, [s * 1, 40]); }
      else { kn = add(hp, [s * 4, 44]); an = add(kn, [s * 2, 42]); }
      out.push(`<path d="${limb(hp, kn, seated ? 11.5 : 10.4, 7.4)}" fill="${C.near}"/><path d="${limb(kn, an, 7, 4.2)}" fill="${C.near}"/>`);
      out.push(paint('quadriceps', limb(lerpP(hp, kn, 0.18), lerpP(hp, kn, 0.9), seated ? 8.6 : 7.6, 5.4)));
      if (seated) out.push(paint('gluteos', smooth([[hp[0] + s * 4, hp[1] - 10], [hp[0] + s * 13, hp[1] - 4], [hp[0] + s * 13, hp[1] + 6], [hp[0] + s * 6, hp[1] + 4]])));
      out.push(`<ellipse cx="${f1(an[0] + s * 3)}" cy="${f1(an[1] + 3)}" rx="9.5" ry="4.8" fill="#2E3036"/>`);
      if (seated) out.push(`<rect x="${f1(kn[0] + s * 10 - 4)}" y="${f1(kn[1] - 10)}" width="8" height="20" rx="4" fill="${H.COL.pad}"/>`);
    });
    // tronco
    const torso = smooth([[cx - 23, shY - 1], [cx, neckY - 1], [cx + 23, shY - 1], [cx + 21, neckY + 24], [cx + 15, hipY - 20], [cx + 18, hipY + 6], [cx, hipY + 9], [cx - 18, hipY + 6], [cx - 15, hipY - 20], [cx - 21, neckY + 24]]);
    out.push(`<path d="${torso}" fill="${C.near}"/>`);
    [-1, 1].forEach((s) => out.push(paint('peito', smooth([[cx + s * 1.5, neckY + 9], [cx + s * 17, neckY + 10], [cx + s * 19, neckY + 21], [cx + s * 9, neckY + 28], [cx + s * 1.5, neckY + 26]]))));
    out.push(paint('abdomen', smooth([[cx - 9, neckY + 31], [cx + 9, neckY + 31], [cx + 10, hipY - 6], [cx, hipY + 2], [cx - 10, hipY - 6]])));
    out.push(`<path d="M${cx} ${neckY + 31} V${hipY - 2} M${cx - 9} ${neckY + 41} H${cx + 9} M${cx - 9.5} ${neckY + 50} H${cx + 9.5}" stroke="${C.line}" stroke-width="1"/>`);
    out.push(paint('trapezio', smooth([[cx - 6, neckY - 6 - up * 0.4], [cx + 6, neckY - 6 - up * 0.4], [cx + 19, shY - 2], [cx + 8, shY + 1], [cx - 8, shY + 1], [cx - 19, shY - 2]])));
    // cabeça
    const hy = neckY - 20 - up * 0.3;
    out.push(`<path d="${limb([cx, neckY + 2], [cx, hy + 6], 5.6, 5)}" fill="${C.near}"/><ellipse cx="${cx}" cy="${hy}" rx="12.4" ry="14" fill="${C.head}"/><path d="M${cx - 12.4} ${hy - 2} Q${cx - 12} ${hy - 15} ${cx} ${hy - 14.6} Q${cx + 12} ${hy - 15} ${cx + 12.4} ${hy - 2} Q${cx} ${hy - 8} ${cx - 12.4} ${hy - 2}Z" fill="${C.hair}"/>`);
    // braços
    [-1, 1].forEach((s) => {
      const sh = [cx + s * 21, shY + 1], ab = q.ab || 0, el = add(sh, [s * Math.sin(ab * Math.PI / 180) * H.LEN.UA, Math.cos(ab * Math.PI / 180) * H.LEN.UA]);
      const fa = ab + (q.el || 0), wr = add(el, [s * Math.sin(fa * Math.PI / 180) * H.LEN.FA, Math.cos(fa * Math.PI / 180) * H.LEN.FA]);
      if (pat.cables) out.push(H.line([s > 0 ? 246 : 14, 16], wr, H.COL.cable, 1.6));
      out.push(`<path d="${limb(sh, el, 7, 5.2)}" fill="${C.near}"/><path d="${limb(el, wr, 5.4, 3.6)}" fill="${C.near}"/>`);
      out.push(paint('biceps', limb(lerpP(sh, el, 0.32), lerpP(sh, el, 0.88), 4.4, 3.6)), paint('antebraco', limb(lerpP(el, wr, 0.06), lerpP(el, wr, 0.62), 4, 3)));
      out.push(paint('ombros', limb(sh, lerpP(sh, el, 0.36), 8.6, 6)));
      if (eq === 'dumbbell') out.push(H.dumb(wr, 0, true));
      out.push(`<circle cx="${f1(wr[0])}" cy="${f1(wr[1])}" r="5" fill="${C.near}"/>`);
    });
    return out.join('');
  }

  // ---------------- mapa do corpo (frente e costas) ----------------
  const MAP = {
    core: '<ellipse cx="30" cy="14" rx="7.6" ry="9.2"/><rect x="26.4" y="21" width="7.2" height="8" rx="2"/><path d="M18 30 C22 27 38 27 42 30 L44 46 C43 56 41 64 41 72 L19 72 C19 64 17 56 16 46 Z"/><path d="M19 69 L41 69 L43.4 83 L16.6 83 Z"/>',
    side: '<path d="M17 29 C12 30 9.6 34 9.8 40 L10.4 56 L15.6 56 L17.8 40 Z"/><path d="M10.3 57.4 L15.7 57.4 L14.2 78 L10.6 78 Z"/><ellipse cx="12.4" cy="82" rx="2.7" ry="3.8"/><path d="M17.2 82 L29.5 82 L28.7 108 L19 108 C17.4 99 16.9 90 17.2 82 Z"/><path d="M19 109.4 L28.5 109.4 L27.2 136 L21 136 C19.5 127 18.8 118 19 109.4 Z"/><path d="M20.4 136.6 L27.6 136.6 L28.4 140.5 L19.6 140.5 Z"/>',
    front: {
      peito: 'M30 31 C26 30 21 30 18.6 33 L18.6 43 C22 46 26 46 30 44 Z',
      ombros: 'M17 29.4 C12.4 30.4 10.2 34 10.2 39 L15.8 41 L18.2 33 Z',
      biceps: 'M10.6 41.6 L15.6 42.6 L15.3 55 L11 55 Z',
      antebraco: 'M10.6 58.6 L15.4 58.6 L14.3 72 L10.9 72 Z',
      abdomen: 'M24.5 47 L29.4 46.5 L29.4 68.5 L22.5 68.5 C22 62 22.8 54 24.5 47 Z',
      quadriceps: 'M18 84 L28.8 84 L28.2 104 C25 107 21 107 19 104 C17.8 97 17.6 90 18 84 Z'
    },
    back: {
      trapezio: 'M30 25.5 L30 42 C25 38 21 34 19 30 C23 28 27 27 30 25.5 Z',
      ombros: 'M17 29.4 C12.4 30.4 10.2 34 10.2 39 L15.8 41 L18.2 33 Z',
      triceps: 'M10.6 41.6 L15.6 42.6 L15.3 55 L11 55 Z',
      antebraco: 'M10.6 58.6 L15.4 58.6 L14.3 72 L10.9 72 Z',
      dorsais: 'M18.6 36 C22 40 26 44 29.4 46 L29.4 58 C25 56 21 52 18.6 48 Z',
      lombar: 'M23 59 L29.4 59 L29.4 68.5 L22.6 68.5 Z',
      gluteos: 'M18 71.5 C23 70.5 27 71.5 29.4 73 L29.4 84.5 C25 86.5 21 86 17.4 83 Z',
      posteriores: 'M18.4 87.5 L28.6 87.5 L28.2 106 C25 108 21 108 19 106 Z',
      panturrilha: 'M19.2 111 L28.2 111 C28 120 27 127 24.8 132.5 L20.8 132.5 C19.4 125 19 118 19.2 111 Z'
    }
  };
  function bodyMap(prim, sec, o = {}) {
    sec = sec || []; const K = ink(); C.prim = K.prim; C.sec = K.sec;
    const col = o.color || ((m) => m === prim ? C.prim : sec.indexOf(m) >= 0 ? C.sec : '#3E424B');
    const attr = (m) => o.act ? ` data-a="${o.act}" data-v="${m}" style="cursor:pointer"${o.sel === m ? ' stroke="#F3F1E7" stroke-width="1.4"' : ''}` : '';
    const half = (set) => Object.entries(set).map(([m, d]) => { const c = col(m); const [fill, stroke] = Array.isArray(c) ? c : [c]; return `<path d="${d}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="1.2"` : ''} data-m="${m}"${attr(m)}/>`; }).join('');
    const mirror = (x) => `<g transform="translate(60 0) scale(-1 1)">${x}</g>`;
    const fig = (set, x, label) => `<g transform="translate(${x} 0)"><g fill="#2A2D33">${MAP.core}${MAP.side}${mirror(MAP.side)}</g>${half(set)}${mirror(half(set))}<text x="30" y="153" text-anchor="middle" font-size="9" fill="#8E929C" font-family="Helvetica,Arial,sans-serif">${label}</text></g>`;
    return `<svg viewBox="0 0 130 158" width="${o.w || 120}" role="img" aria-label="Músculos trabalhados">${fig(MAP.front, 2, 'Frente')}${fig(MAP.back, 68, 'Costas')}</svg>`;
  }
  const NAMES = { peito: 'Peito', ombros: 'Ombros', biceps: 'Bíceps', triceps: 'Tríceps', antebraco: 'Antebraço', abdomen: 'Abdômen', dorsais: 'Dorsais', lombar: 'Lombar', trapezio: 'Trapézio', gluteos: 'Glúteos', quadriceps: 'Quadríceps', posteriores: 'Posteriores da coxa', panturrilha: 'Panturrilha' };
  window.PMoveSkin = { side, front, bodyMap, NAMES, C };
})();

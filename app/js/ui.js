// Pulse — peças de interface compartilhadas
window.PV = window.PV || {};
(function (V) {
  const S = window.PS, D = window.PD, M = window.PM;
  V.U = { treinoTab: 'meu', ses: 'A', refMode: 'desc', refText: '', refItems: null, refType: null, refBusy: false, refErr: '', refPhoto: null,
    sport: 'tt', dietDay: null, chatBusy: false, picker: null, chSheet: false, rq: { side: 'fh', q: '', type: 'all' },
    diary: null, match: null, corpoSel: 'peito', famous: 'arnold', perfil: null, foodBusy: false, toast: null, runForm: { km: '', mm: '', ss: '' }, ttMsg: '', pickQ: '', chDraft: null };
  V.e = S.esc;
  V.lbl = (t, cls = '', st = '') => `<span class="lbl ${cls}" style="${st}">${t}</span>`;
  V.sechead = (l, r = '') => `<div class="sechead">${V.lbl(l)}${r ? (r.startsWith('<') ? r : `<span class="meta">${r}</span>`) : ''}</div>`;
  V.bar = (pct, color, cls = '') => `<div class="bar ${cls}"><i style="width:${S.clamp(pct, 0, 100)}%;background:${color}"></i></div>`;
  V.seg = (items, act, cur, cols) => `<div class="seg" role="tablist" style="grid-template-columns:repeat(${cols || items.length},minmax(0,1fr))">${items.map(([id, label]) => `<button role="tab" aria-selected="${id === cur}" data-a="${act}" data-v="${V.e(id)}">${label}</button>`).join('')}</div>`;
  V.chip = (label, act, val, on, extra = '') => `<button class="chip" aria-pressed="${!!on}" data-a="${act}" data-v="${V.e(val)}" ${extra}>${label}</button>`;
  V.stepper = (label, val, act, step) => `<div class="field">${label}<div class="stepper"><button aria-label="Diminuir ${label}" data-a="${act}" data-v="${-step}">−</button><b>${val}</b><button aria-label="Aumentar ${label}" data-a="${act}" data-v="${step}">+</button></div></div>`;
  V.mascotOpts = (extra = {}) => {
    const st = S.state, col = D.COLORS.find((c) => c[0] === st.mascot.color) || D.COLORS[0];
    return Object.assign({ color: col[2], glow: col[3], stage: S.stage(S.level(st.xp))[0], accessory: (st.mascot.acc || []).join(','), char: st.mascot.char || 'gota' }, extra);
  };
  V.mascot = (extra) => { const o = V.mascotOpts(extra); if (M.preload) M.preload(o.char); return M.svg(o); };
  V.blobs = (list) => '<div class="lg-backdrop blobs" aria-hidden="true">' + list.map(([x, y, w, h, c, o]) => `<div class="blob" aria-hidden="true" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${c};opacity:${o}"></div>`).join('') + '<div class="grain" aria-hidden="true"></div></div>';
  const CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>';
  const ROOTS = /^(Pulse( · teste)?|Treino|Dieta|Corrida|Perfil)$/;
  V.topRing = (lvl) => {
    const S = window.PS, xp = (S && S.state.xp) || 0, a = S ? S.xpFor(lvl) : 0, b = S ? S.xpFor(lvl + 1) : 1, p = Math.max(0, Math.min(1, (xp - a) / ((b - a) || 1))), C = 2 * Math.PI * 16.5;
    return `<a class="tl-lvl" href="#evolucao" aria-label="Nível ${lvl}: ${Math.round(p * 100)}% do caminho até o próximo"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16.5" class="tr"/><circle cx="20" cy="20" r="16.5" class="tp" stroke-dasharray="${(C * p).toFixed(1)} ${C.toFixed(1)}"/></svg><span class="tl-n"><small>Nível</small><b>${lvl}</b></span></a>`;
  };
  // cabeçalho: à esquerda quem você é (ou o caminho de volta), no meio onde você está, à direita um dado que importa nesta tela
  V.top = (items) => {
    const [l = '', m = '', r = ''] = items;
    let left;
    if (l.startsWith('<')) left = l.includes('<svg') ? l : l.replace(/>\s*←\s*([^<]*)</, (x, t) => `>${CHEV}<span>${t}</span><`);
    else if (ROOTS.test(l)) left = `<a class="tl-me" href="#eu" aria-label="Seu perfil">${V.mascot({ size: 54, mood: 'idle', stage: 2 })}</a>`;
    else left = `<span class="tl-sec">${l}</span>`;
    const lv = /^Nível (\d+)$/.exec(r || '');
    const right = lv ? V.topRing(+lv[1]) : r ? `<span class="tl-chip">${r}</span>` : '<span class="tl-pad" aria-hidden="true"></span>';
    return `<header class="topline">${left}<span class="tl-mid">${m}</span>${right}</header>`;
  };
  V.back = (route, label) => `<a class="back" href="#${route}" aria-label="Voltar para ${label}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg><span>${label}</span></a>`;
  V.say = (text, mood = 'idle', size = 54, extra = {}) => `<div class="say">${V.mascot(Object.assign({ mood, size }, extra))}<p>${text}</p></div>`;
  const ICONS = {
    inicio: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
    treino: 'M6 7v10M3 9.5v5M18 7v10M21 9.5v5M6 12h12',
    dieta: 'M12 8c0-2.5 1.5-4.5 3.5-5M8 8.5c-3 0-5 2.5-5 6 0 3.5 2.5 6.5 5 6.5 1.5 0 2.5-.6 4-.6s2.5.6 4 .6c2.5 0 5-3 5-6.5 0-3.5-2-6-5-6-1.6 0-2.6.7-4 .7S9.6 8.5 8 8.5z',
    corrida: 'M14.5 4.5a1.5 1.5 0 1 0 0 .01M9 20l2.5-5 3 2.5V21M11.5 15 13 9.5l3.5 3H20M13 9.5 9.5 10 7 13',
    esportes: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM5 6.5c3 2 4 5.5 3 11M19 6.5c-3 2-4 5.5-3 11',
    eu: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5c1.2-3.8 4.2-5.5 7.5-5.5s6.3 1.7 7.5 5.5'
  };
  const TABMAP = { eu: 'eu', execucao: 'treino', inicio: 'inicio', desafios: 'eu', corpo: 'eu', mascote: 'eu', evolucao: 'eu', perfil: 'eu', treino: 'treino', sessao: 'treino', famosos: 'treino', dieta: 'dieta', refeicao: 'dieta', corrida: 'corrida', esportes: 'esportes', tenis: 'esportes', tecnica: 'esportes', jogo: 'esportes', raquete: 'esportes', diario: 'esportes', partida: 'esportes', historico: 'eu', avisos: 'inicio', diagnostico: 'eu', volei: 'esportes', tenisc: 'esportes', movimento: 'esportes', quadra: 'esportes', conta: 'eu' };
  V.ICON = (k) => ICONS[k] || ICONS.inicio;
  V.TABS = ['inicio', 'treino', 'dieta', 'corrida', 'eu'];
  Object.assign(TABMAP, { plano: 'treino', planos: 'treino', amigos: 'eu', exame: 'dieta', exames: 'dieta', transferir: 'eu' });
  V.tabOf = (route) => TABMAP[route] || 'inicio';
  V.tabbar = (route) => { const cur = TABMAP[route] || 'inicio'; return `<div class="lg-progressive-blur tabbar-blur" data-direction="bottom" data-blur="10" data-layers="5" aria-hidden="true"></div><nav class="tabbar glass lg-tabs" data-size="large" data-lens-magnify="1.2" data-lens-refraction="8" data-lens-dispersion="0.06" aria-label="Navegação principal"><div class="lg-tabs-list" role="tablist">${[['inicio', 'Início'], ['treino', 'Treino'], ['dieta', 'Dieta'], ['corrida', 'Corrida'], ['eu', 'Perfil']].map(([id, l]) => `<a role="tab" draggable="false" href="#${id}" aria-selected="${id === cur}" ${id === cur ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[id]}"/></svg><span>${l}</span></a>`).join('')}</div></nav>`; };
  V.weekday = () => ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][new Date().getDay()];
  V.dm = (d) => d ? d.slice(8, 10) + '.' + d.slice(5, 7) : '';
  V.greet = () => { const h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; };
})(window.PV);

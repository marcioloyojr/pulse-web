// Pulse — Dieta reorganizada: um dia por vez (escolhido na faixa da semana), o que falta para a meta,
// refeições por horário e gráficos e tabelas que respondem ao toque.
(function () {
  const S = window.PS, V = window.PV, R = window.PR, H = window.PH, D = window.PD, U = V.U, e = V.e;
  const COL = { p: '#2F54EB', c: '#FF8A7A', f: '#8FA6FF' };
  const TYPES = ['Café da manhã', 'Almoço', 'Lanche', 'Jantar'];
  const WD = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const MICRO = [['fib', 'Fibras', 'g'], ['vc', 'Vitamina C', 'mg'], ['vd', 'Vitamina D', 'mcg'], ['ca', 'Cálcio', 'mg'], ['fe', 'Ferro', 'mg'], ['k', 'Potássio', 'mg'], ['mg', 'Magnésio', 'mg'], ['zn', 'Zinco', 'mg'], ['va', 'Vitamina A', 'mcg'], ['b12', 'Vitamina B12', 'mcg']];
  const TIPS = { fib: 'feijão, aveia, frutas com casca e salada', vc: 'laranja, morango, mamão e brócolis', vd: 'sardinha, salmão e ovos; vale checar no exame de sangue', ca: 'leite, iogurte, queijo branco e sardinha', fe: 'feijão, lentilha, carne vermelha magra e grão-de-bico', k: 'banana, batata, feijão e abacate', mg: 'castanhas, aveia, espinafre e chocolate amargo', zn: 'carne, frango, ovos e sementes de abóbora', va: 'cenoura, abóbora, manga e couve', b12: 'carne, peixe, ovos e laticínios' };
  const dObj = (d) => new Date(d + 'T12:00:00');
  const dayName = (d) => d === S.today() ? 'Hoje' : d === S.dayOffset(-1) ? 'Ontem' : WD[dObj(d).getDay()] + ' ' + V.dm(d);
  const ring = (p, size, stroke, color, track) => { const r = size / 2 - stroke / 2 - 1, C = 2 * Math.PI * r, q = Math.max(0, Math.min(1, p)); return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true" style="transform:rotate(-90deg);display:block"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${track || 'var(--track)'}" stroke-width="${stroke}"/>${q > 0 ? `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${(C * q).toFixed(1)} ${C.toFixed(1)}"/>` : ''}</svg>`; };
  const lvl = (v) => v >= 90 ? 'ok' : v >= 60 ? 'mid' : 'low';

  const oldDieta = R.dieta;
  R.dieta = () => {
    const st = S.state; if (!st.profile) return oldDieta();
    const t = S.targets(), today = S.today();
    const days = []; for (let i = 6; i >= 0; i--) days.push(S.dayOffset(-i));
    if (!U.dDay || !days.includes(U.dDay)) U.dDay = today;
    const d = U.dDay, isToday = d === today, tot = Object.fromEntries(days.map((x) => [x, S.dayTotals(x)])), dt = tot[d];
    const meals = st.meals.filter((m) => m.d === d);
    // ---------- topo ----------
    const strip = days.map((x) => { const k = tot[x].kcal, p = k / t.kcal; return `<button type="button" class="dd${x === d ? ' on' : ''}" aria-pressed="${x === d}" data-a="dt-day" data-v="${x}" aria-label="${dayName(x)}: ${S.fmt(k)} kcal"><span class="dd-w">${x === today ? 'Hoje' : WD[dObj(x).getDay()]}</span><span class="dd-r">${ring(p, 34, 4, p > 1.12 ? '#8FA6FF' : '#FF8A7A', 'rgba(255,255,255,.12)')}<b>${dObj(x).getDate()}</b></span></button>`; }).join('');
    const left = t.kcal - dt.kcal, leftP = t.p - dt.p;
    const say = !meals.length ? (isToday ? 'Nada registrado ainda. Comece pelo café da manhã.' : 'Nada registrado neste dia.') : left > 80 ? `Faltam <b>${S.fmt(left)} kcal</b>${leftP > 5 ? ` e <b>${S.fmt(leftP)} g de proteína</b>` : ''}.` : left < -250 ? `Passou <b>${S.fmt(-left)} kcal</b> da meta.` : 'Meta de calorias batida.';
    const macro = (k, label) => { const v = dt[k], g = t[k]; return `<div class="dm"><div class="dm-h"><span><i style="background:${COL[k]}"></i>${label}</span><b>${S.fmt(v)}<small> / ${S.fmt(g)} g</small></b></div><span class="dm-b"><i style="width:${Math.min(100, v / g * 100).toFixed(0)}%;background:${COL[k]}"></i></span></div>`; };
    const wd = S.waterDay(d), wp = wd / t.water;
    const hero = `<section class="hero dt-hero">${V.blobs([[170, 30, 260, 260, '#FF8A7A', .45], [100, 230, 190, 170, '#2F54EB', .4]])}${V.top(['Dieta', dayName(d), Math.round(dt.kcal / t.kcal * 100) + '% da meta'])}
      <div class="dd-strip" role="group" aria-label="Escolha o dia">${strip}</div>
      <div class="dk"><div class="dk-ring">${ring(dt.kcal / t.kcal, 128, 11, '#FF8A7A', 'rgba(255,255,255,.12)')}<span><b>${S.fmt(dt.kcal)}</b><small>de ${S.fmt(t.kcal)} kcal</small></span></div>
        <div class="dk-m">${macro('p', 'Proteína')}${macro('c', 'Carboidrato')}${macro('f', 'Gordura')}</div></div>
      <p class="dk-say">${say}</p>
      ${isToday ? `<a class="btn cob dt-go" href="#refeicao" data-a="dt-add" data-v="">+ Registrar refeição</a>
      <div class="dt-tiles"><div class="dt-w"><span class="dt-wr">${ring(wp, 44, 5, '#8FA6FF', 'rgba(255,255,255,.12)')}</span><div class="grow"><b>Água</b><span>${S.fmt(wd / 1000, 2)} de ${S.fmt(t.water / 1000, 1)} L</span></div><button class="chip" data-a="water" data-v="250" aria-label="Mais um copo de água">+ copo</button></div></div>` : `<button class="btn ghost dt-go" data-a="dt-day" data-v="${today}">Voltar para hoje</button>`}
    </section>`;
    // ---------- refeições por horário ----------
    const slot = (type) => { const ms = meals.filter((m) => m.type === type);
      if (!ms.length) return isToday ? `<a class="ml empty" href="#refeicao" data-a="dt-add" data-v="${type}"><span class="ml-t">${type}</span><span class="ml-plus">+ Registrar</span></a>` : `<div class="ml empty"><span class="ml-t">${type}</span><span class="sub" style="font-size:13px">Sem registro</span></div>`;
      return ms.map((m) => { const x = S.mealTotals(m), sum = x.p * 4 + x.c * 4 + x.f * 9 || 1; return `<button type="button" class="ml" data-a="h-edit" data-v="meals:${m.id}" aria-label="Editar ${e(type)}, ${S.fmt(x.kcal)} kcal"><span class="ml-top"><span class="ml-t">${type}</span><b>${S.fmt(x.kcal)} kcal</b></span><span class="ml-i">${m.items.map((i) => e(i.name)).join(', ')}</span><span class="ml-bar"><i style="width:${(x.p * 4 / sum * 100).toFixed(0)}%;background:${COL.p}"></i><i style="width:${(x.c * 4 / sum * 100).toFixed(0)}%;background:${COL.c}"></i><i style="width:${(x.f * 9 / sum * 100).toFixed(0)}%;background:${COL.f}"></i></span></button>`; }).join(''); };
    const other = meals.filter((m) => !TYPES.includes(m.type));
    const mealsSec = `<section class="sec" style="gap:8px">${V.sechead('Refeições · ' + dayName(d).toLowerCase(), meals.length ? meals.length + (meals.length > 1 ? ' registros' : ' registro') : '')}<div class="mls">${TYPES.map(slot).join('')}${other.map((m) => slot(m.type)).join('')}</div></section>`;
    // ---------- gráfico por dia ----------
    const M = U.dMetric || 'kcal';
    const val = (x) => M === 'kcal' ? tot[x].kcal : M === 'p' ? tot[x].p : S.waterDay(x) / 1000;
    const goal = M === 'kcal' ? t.kcal : M === 'p' ? t.p : t.water / 1000, unit = M === 'kcal' ? 'kcal' : M === 'p' ? 'g' : 'L';
    const top = Math.max(goal * 1.3, ...days.map(val)) || 1, hpx = 140;
    const bars = days.map((x) => { const v = val(x), h = v / top * hpx, on = x === d;
      const inner = M === 'kcal' && v > 0 ? (() => { const T = tot[x], s = T.p * 4 + T.c * 4 + T.f * 9 || 1; return ['f', 'c', 'p'].map((k) => `<i style="height:${((k === 'f' ? T.f * 9 : T[k] * 4) / s * 100).toFixed(1)}%;background:${COL[k]}"></i>`).join(''); })() : `<i style="height:100%;background:${M === 'p' ? COL.p : COL.f}"></i>`;
      return `<button type="button" class="cb${on ? ' on' : ''}" data-a="dt-day" data-v="${x}" aria-pressed="${on}" aria-label="${dayName(x)}: ${S.fmt(v, M === 'agua' ? 1 : 0)} ${unit}">${on ? `<span class="cb-v">${S.fmt(v, M === 'agua' ? 1 : 0)}</span>` : ''}<span class="cb-c" style="height:${Math.max(v > 0 ? 3 : 0, h).toFixed(0)}px">${inner}</span><span class="cb-l">${x === today ? 'Hoje' : WD[dObj(x).getDay()]}</span></button>`; }).join('');
    const logged = days.filter((x) => val(x) > 0), avg = logged.length ? logged.reduce((a, x) => a + val(x), 0) / logged.length : 0, hit = logged.filter((x) => M === 'kcal' ? Math.abs(val(x) - goal) <= goal * 0.1 : val(x) >= goal * 0.95).length;
    const chart = `<section class="sec" style="gap:10px">${V.sechead('Por dia', 'toque numa barra')}${V.seg([['kcal', 'Calorias'], ['p', 'Proteína'], ['agua', 'Água']], 'dt-metric', M)}
      <div class="cbs" style="height:${hpx + 44}px"><span class="cb-goal" style="bottom:${(goal / top * hpx + 22).toFixed(0)}px"><em>meta ${S.fmt(goal, M === 'agua' ? 1 : 0)}</em></span>${bars}</div>
      ${M === 'kcal' ? `<div class="cb-leg"><span><i style="background:${COL.p}"></i>Proteína</span><span><i style="background:${COL.c}"></i>Carboidrato</span><span><i style="background:${COL.f}"></i>Gordura</span></div>` : ''}
      <p class="note" style="margin:0;font-size:13.5px">${logged.length ? `Média de <b>${S.fmt(avg, M === 'agua' ? 1 : 0)} ${unit}</b> nos dias registrados · <b>${hit} de ${logged.length}</b> ${M === 'kcal' ? 'dias perto da meta' : 'dias na meta'}.` : 'Registre refeições para ver a semana.'}</p></section>`;
    // ---------- vitaminas e minerais ----------
    const ld = days.filter((x) => tot[x].kcal > 0), n = ld.length || 1;
    const mic = MICRO.map(([k, name, u]) => { const a = ld.reduce((s, x) => s + (tot[x][k] || 0), 0) / n; return { k, name, u, a, p: Math.round(a / (t[k] || 1) * 100) }; });
    const F = U.dMicF || 'todos', list = F === 'baixo' ? mic.filter((m) => m.p < 90) : mic;
    const sel = mic.find((m) => m.k === U.dNut);
    const sources = (k) => { const by = {}; st.meals.filter((m) => days.includes(m.d)).forEach((m) => m.items.forEach((i) => { if (i[k]) by[i.name] = (by[i.name] || 0) + i[k]; })); return Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([nm]) => nm); };
    const detail = sel ? (() => { const src = sources(sel.k); return `<div class="mi-d" role="region" aria-label="${sel.name}"><div class="mi-dh"><b>${sel.name}</b><span class="mi-p ${lvl(sel.p)}">${sel.p}%</span></div><p>Média de <b>${S.fmt(sel.a, sel.a < 10 ? 1 : 0)} ${sel.u}</b> por dia registrado. A recomendação para você é ${S.fmt(t[sel.k], t[sel.k] < 10 ? 1 : 0)} ${sel.u}.</p>${src.length ? `<p><b>De onde veio:</b> ${src.map(e).join(', ')}.</p>` : ''}${sel.p < 90 ? `<p><b>Para subir:</b> ${TIPS[sel.k]}.</p>` : ''}</div>`; })() : '';
    const micSec = `<section class="sec" style="gap:10px">${V.sechead('Vitaminas e minerais', 'média de 7 dias')}${ld.length ? `<div class="chips">${V.chip('Todos', 'dt-micf', 'todos', F === 'todos')}${V.chip('Abaixo da meta · ' + mic.filter((m) => m.p < 90).length, 'dt-micf', 'baixo', F === 'baixo')}</div>
      <div class="mis">${list.map((m) => `<button type="button" class="mi${m.k === U.dNut ? ' on' : ''}" aria-pressed="${m.k === U.dNut}" data-a="dt-nut" data-v="${m.k}"><span class="mi-r">${ring(m.p / 100, 46, 5, m.p >= 90 ? '#8FA6FF' : m.p >= 60 ? '#FF8A7A' : '#FF6961')}<b>${Math.min(999, m.p)}</b></span><span class="mi-n">${m.name}</span></button>`).join('') || '<p class="empty">Tudo dentro da meta nesta semana.</p>'}</div>${detail || '<p class="sub" style="margin:0;font-size:13px">Toque num nutriente para ver de onde ele veio e como subir.</p>'}` : '<p class="empty">Registre refeições para ver vitaminas e minerais.</p>'}</section>`;
    // ---------- para ficar de olho ----------
    const watch = [['na', 'Sódio', 2000, 'mg', 'limite da OMS'], ['sug', 'Açúcar adicionado', t.sug, 'g', 'ideal abaixo'], ['sat', 'Gordura saturada', t.sat, 'g', 'ideal abaixo']].map(([k, name, lim, u, ref]) => { const a = ld.reduce((s, x) => s + (tot[x][k] || 0), 0) / n, p = a / lim, over = p > 1;
      return `<div class="wt"><div class="wt-h"><b>${name}</b><span class="${over ? 'bad' : 'good'}">${S.fmt(k === 'na' ? a / 1000 : a, 1)} ${k === 'na' ? 'g' : u}</span></div><span class="wt-b"><i style="width:${Math.min(100, p / 1.5 * 100).toFixed(0)}%" class="${over ? 'over' : ''}"></i><em style="left:${(100 / 1.5).toFixed(1)}%"></em></span><span class="wt-s">Média por dia · ${ref} de ${S.fmt(k === 'na' ? lim / 1000 : lim, k === 'na' ? 1 : 0)} ${k === 'na' ? 'g' : u}</span></div>`; }).join('');
    const watchSec = `<section class="sec" style="gap:12px">${V.sechead('Para ficar de olho', '7 dias')}${watch}</section>`;
    // ---------- histórico em lista ----------
    const hd = []; for (let i = 0; i < 14; i++) { const x = S.dayOffset(-i); if (st.meals.some((m) => m.d === x)) hd.push(x); }
    const hist = `<section class="sec" style="gap:0">${V.sechead('Histórico', 'toque num dia')}${hd.length ? hd.map((x) => { const T = S.dayTotals(x), ms = st.meals.filter((m) => m.d === x), open = U.dOpen === x, w = Math.min(100, T.kcal / t.kcal * 100);
      return `<div class="hr${open ? ' open' : ''}"><button type="button" class="hr-h" data-a="dt-open" data-v="${x}" aria-expanded="${open}"><span class="hr-d">${dayName(x)}</span><span class="hr-b"><i style="width:${w.toFixed(0)}%"></i></span><b>${S.fmt(T.kcal)}</b><span class="sub hr-n">${ms.length} ref.</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 10l4 4 4-4"/></svg></button>${open ? `<div class="hr-x">${ms.map((m) => { const mt = S.mealTotals(m); return `<div class="hr-m"><div class="grow"><b>${e(m.type)} · ${S.fmt(mt.kcal)} kcal</b><span>${m.items.map((i) => e(i.name)).join(', ')}</span></div><button class="chip" data-a="h-edit" data-v="meals:${m.id}">Editar</button></div>`; }).join('')}<div class="hr-t"><span>P ${S.fmt(T.p)} g</span><span>C ${S.fmt(T.c)} g</span><span>G ${S.fmt(T.f)} g</span><span>Fibras ${S.fmt(T.fib)} g</span></div></div>` : ''}</div>`; }).join('') : '<p class="empty">Os dias com refeições aparecem aqui.</p>'}<a class="row" href="#historico" data-a="hist-go" data-v="meals"><div class="grow"><span class="t">Histórico completo</span><span class="s">Todos os registros, com editar e apagar</span></div><span class="sub">›</span></a></section>`;
    const menu = isToday && R.menuCard ? R.menuCard() : '';
    return hero + `<div class="wrap">${mealsSec}${chart}${micSec}${watchSec}${menu}${hist}<p class="note" style="font-size:12px">Valores estimados a partir de tabelas de composição de alimentos. Não substituem um nutricionista.</p></div>`;
  };
  H['dt-day'] = (x) => { U.dDay = x; };
  H['dt-metric'] = (m) => { U.dMetric = m; };
  H['dt-nut'] = (k) => { U.dNut = U.dNut === k ? null : k; };
  H['dt-micf'] = (f) => { U.dMicF = f; };
  H['dt-open'] = (x) => { U.dOpen = U.dOpen === x ? null : x; };
  H['dt-add'] = (type) => { U.refItems = null; U.refEditId = null; U.refDate = null; U.refType = type || null; return false; };
})();

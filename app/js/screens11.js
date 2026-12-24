// Pulse — Corrida e Perfil no mesmo estilo do Início, Treino e Dieta: o mais importante no topo,
// gráficos que respondem ao toque e os detalhes em telas próprias.
(function () {
  const S = window.PS, V = window.PV, R = window.PR, H = window.PH, D = window.PD, U = V.U, e = V.e;
  const WD = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const dObj = (d) => new Date(d + 'T12:00:00');
  const dayName = (d) => d === S.today() ? 'Hoje' : d === S.dayOffset(-1) ? 'Ontem' : WD[dObj(d).getDay()] + ' ' + V.dm(d);
  const ring = (p, size, stroke, color, track) => { const r = size / 2 - stroke / 2 - 1, C = 2 * Math.PI * r, q = Math.max(0, Math.min(1, p)); return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true" style="transform:rotate(-90deg);display:block"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${track || 'var(--track)'}" stroke-width="${stroke}"/>${q > 0 ? `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${(C * q).toFixed(1)} ${C.toFixed(1)}"/>` : ''}</svg>`; };
  const cut = (html, needle) => { const i = html.indexOf(needle); if (i < 0) return ''; const a = html.lastIndexOf('<section', i), b = html.indexOf('</section>', i); return a >= 0 && b > 0 ? html.slice(a, b + 10) : ''; };

  // =================== CORRIDA ===================
  const oldCorrida = R.corrida;
  R.corrida = () => {
    const st = S.state, rl = st.runLive;
    if (rl || U.gpx) return oldCorrida(); // correndo, pausado, salvando ou importando: a tela focada de sempre
    const runs = st.runs, today = S.today(), kmM = S.kmMonth(), avg = S.avgPace();
    const days = []; { const wk = dObj(S.weekKey()); for (let i = 0; i < 7; i++) { const x = new Date(wk); x.setDate(wk.getDate() + i); days.push(x.toISOString().slice(0, 10)); } }
    const kmDay = (d) => runs.filter((r) => r.d === d).reduce((a, r) => a + r.km, 0);
    const kmW = days.reduce((a, d) => a + kmDay(d), 0), goal = Math.max(1, (st.goals && st.goals.km ? st.goals.km : 40) / 4.3);
    const plan = st.runPlan ? S.runPlanWeek(st.runPlan, S.runPlanIdx(st.runPlan)) : null;
    const doneW = runs.filter((r) => S.inWeek(r.d)).length;
    const nextS = plan ? plan.sessions[Math.min(doneW, plan.sessions.length - 1)] : null;
    const maxD = Math.max(goal / 3, ...days.map(kmDay));
    const strip = days.map((d) => { const k = kmDay(d), fut = d > today; return `<div class="rw-d${d === today ? ' on' : ''}${fut ? ' fut' : ''}" aria-label="${dayName(d)}: ${S.fmt(k, 1)} km"><span class="rw-b"><i style="height:${(k / maxD * 100).toFixed(0)}%"></i></span><span class="rw-l">${d === today ? 'Hoje' : WD[dObj(d).getDay()].slice(0, 1)}</span></div>`; }).join('');
    const left = Math.max(0, goal - kmW);
    const hero = `<section class="hero dark rn-hero">${V.blobs([[40, 90, 300, 300, '#2F54EB', .6], [230, 10, 160, 160, '#FF8A7A', .3]])}${V.top(['Corrida', plan ? `Plano ${st.runPlan.goal} km · semana ${plan.week}` : 'Sua semana', S.fmt(kmM, 1) + ' km no mês'])}
      <div class="rw"><div class="rw-ring">${ring(kmW / goal, 120, 11, '#FF8A7A', 'rgba(255,255,255,.12)')}<span><b>${S.fmt(kmW, 1)}</b><small>de ${S.fmt(goal, 1)} km</small></span></div><div class="rw-days">${strip}</div></div>
      <p class="dk-say">${left > 0.05 ? `Faltam <b>${S.fmt(left, 1)} km</b> para a meta da semana.` : 'Meta da semana batida.'}</p>
      ${nextS ? `<div class="rn-next"><span class="sub">Próxima do plano</span><b>${e(nextS.t)} · ${S.fmt(nextS.km, 1)} km</b><span>${e(nextS.d)} · ${nextS.pace} /km</span></div>` : ''}
      <button class="btn cob dt-go" data-a="run-start"><svg width="16" height="16" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>Começar a correr</button>
      <div class="rn-alt"><button class="chip" data-a="rn-add" aria-expanded="${!!U.runAdd}">Registrar corrida feita</button><label class="chip">Importar .gpx<input class="sr" type="file" accept=".gpx,.tcx,application/gpx+xml,application/xml,text/xml" data-file="run-gpx"></label></div>
    </section>`;
    const f = U.runForm || {};
    const form = U.runAdd ? `<section class="sec" style="gap:10px">${V.sechead('Registrar corrida feita')}<div class="grid3"><label class="field">Km<input type="text" inputmode="decimal" data-f="runForm.km" value="${e(f.km || '')}"></label><label class="field">Min<input type="number" inputmode="numeric" data-f="runForm.mm" value="${e(f.mm || '')}"></label><label class="field">Seg<input type="number" inputmode="numeric" data-f="runForm.ss" value="${e(f.ss || '')}"></label></div><button class="btn" data-a="run-save">Salvar</button></section>` : '';
    // gráfico das últimas corridas + detalhe da escolhida
    const last = runs.slice(-10), M = U.rMetric || 'pace';
    let chart = '', detail = '';
    if (last.length) {
      const sel = last.find((r) => r.id === U.rSel) || last[last.length - 1];
      const val = (r) => M === 'pace' ? r.sec / r.km : r.km;
      const vals = last.map(val), mx = Math.max(...vals), mn = Math.min(...vals);
      const h = (v) => M === 'pace' ? 30 + (mx - v) / ((mx - mn) || 1) * 90 : 14 + v / mx * 106; // pace: mais rápido = barra mais alta
      chart = `<section class="sec" style="gap:10px">${V.sechead('Suas corridas', 'toque numa barra')}${V.seg([['pace', 'Ritmo'], ['km', 'Distância']], 'rn-metric', M)}
        <div class="rbs">${last.map((r) => { const on = r.id === sel.id; return `<button type="button" class="rb${on ? ' on' : ''}" data-a="rn-sel" data-v="${r.id}" aria-pressed="${on}" aria-label="${dayName(r.d)}: ${S.fmt(r.km, 1)} km a ${S.pace(r.sec, r.km)} por km">${on ? `<span class="cb-v">${M === 'pace' ? S.pace(r.sec, r.km) : S.fmt(r.km, 1)}</span>` : ''}<span class="rb-c${r.pr ? ' pr' : ''}" style="height:${h(val(r)).toFixed(0)}px"></span><span class="cb-l">${V.dm(r.d).slice(0, 5)}</span></button>`; }).join('')}</div>
        <p class="note" style="margin:0;font-size:13px">${M === 'pace' ? 'Barra mais alta, corrida mais rápida.' : 'Quilômetros de cada corrida.'}${last.some((r) => r.pr) ? ' Em amarelo, recordes.' : ''}</p></section>`;
      const g = runs.filter((r) => r.id !== sel.id && Math.abs(r.km - sel.km) / sel.km <= 0.25 && r.ts < sel.ts).sort((a, b) => a.sec / a.km - b.sec / b.km)[0];
      const diff = g ? (sel.km - sel.sec / (g.sec / g.km)) * 1000 : null;
      const sp = sel.splits || [], best = sp.length ? Math.min(...sp) : 0;
      detail = `<section class="rn-det">${V.sechead(dayName(sel.d), sel.pr ? '<span class="eq-fix">Recorde</span>' : '+' + sel.pts + ' pontos')}
        <div class="rn-stats"><div><b>${S.fmt(sel.km, 2)}</b><span>km</span></div><div><b>${S.hhmm(sel.sec)}</b><span>tempo</span></div><div><b>${S.pace(sel.sec, sel.km)}</b><span>/km</span></div></div>
        ${sel.path ? `<svg class="rn-map" viewBox="0 0 300 160" role="img" aria-label="Percurso"><path d="${sel.path}" fill="none" stroke="#FF8A7A" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>` : ''}
        ${sp.length ? `<div class="rn-sp">${sp.map((s, i) => `<div><span>km ${i + 1}</span><span class="rn-spb"><i style="width:${Math.round(best / s * 100)}%"${s === best ? ' class="b"' : ''}></i></span><b>${S.hhmm(s)}</b></div>`).join('')}</div>` : ''}
        ${diff != null ? `<div class="row"><div class="grow"><span class="t">vs. seu fantasma de ${V.dm(g.d)}</span><span class="s">${S.fmt(g.km, 1)} km a ${S.pace(g.sec, g.km)} /km</span></div><b class="${diff >= 0 ? 'good' : 'bad'}">${diff >= 0 ? '+' : ''}${S.fmt(diff)} m</b></div>` : ''}
        ${avg ? `<div class="row"><div class="grow"><span class="t">vs. seu ritmo médio</span><span class="s">média das últimas corridas: ${S.hhmm(avg)} /km</span></div><b class="${sel.sec / sel.km <= avg ? 'good' : 'bad'}">${sel.sec / sel.km <= avg ? 'mais rápida' : 'mais lenta'}</b></div>` : ''}
        <button class="btn ghost sm" data-a="h-edit" data-v="runs:${sel.id}">Editar esta corrida</button></section>`;
    } else chart = `<section class="sec">${V.sechead('Suas corridas')}<p class="empty">Sua primeira corrida aparece aqui, com ritmo, percurso e parciais.</p></section>`;
    // recordes
    const b5 = runs.filter((r) => r.km >= 5).reduce((b, r) => !b || r.sec / r.km < b.sec / b.km ? r : b, null), longest = runs.reduce((b, r) => !b || r.km > b.km ? r : b, null), tot = runs.reduce((a, r) => a + r.km, 0);
    const recs = runs.length ? `<section class="sec" style="gap:10px">${V.sechead('Seus recordes')}<div class="rn-rec"><button type="button" data-a="rn-sel" data-v="${b5 ? b5.id : ''}" ${b5 ? '' : 'disabled'}><b>${b5 ? S.pace(b5.sec, b5.km) : '—'}</b><span>melhor ritmo em 5 km ou mais</span></button><button type="button" data-a="rn-sel" data-v="${longest.id}"><b>${S.fmt(longest.km, 1)} km</b><span>corrida mais longa</span></button><div><b>${S.fmt(tot, 0)} km</b><span>no total, em ${runs.length} corrida${runs.length > 1 ? 's' : ''}</span></div></div></section>` : '';
    const old = oldCorrida();
    const planSec = cut(old, st.runPlan ? `Plano ${st.runPlan.goal} km` : 'Plano por objetivo');
    const strava = R.stravaCard ? (R.stravaCard() || '') : '';
    return hero + `<div class="wrap">${form}${strava}${chart}${detail}${planSec}${recs}<a class="row" href="#historico" data-a="hist-go" data-v="runs"><div class="grow"><span class="t">Histórico de corridas</span><span class="s">${runs.length} corrida(s) · editar ou apagar</span></div><span class="sub">›</span></a><p class="note" style="font-size:12px">Pontos: 10 por km, mais um bônus quando você corre abaixo do seu ritmo médio. Recorde de ritmo em 5 km ou mais vale +15.</p></div>`;
  };
  H['rn-add'] = () => { U.runAdd = !U.runAdd; if (!U.runForm) U.runForm = { km: '', mm: '', ss: '' }; };
  H['rn-metric'] = (m) => { U.rMetric = m; };
  H['rn-sel'] = (id) => { if (id) U.rSel = id; };

  // =================== PERFIL ===================
  const oldEu = R.eu;
  R.eu = () => {
    const st = S.state; if (!st.profile) return oldEu();
    const html = oldEu();
    const lvl = S.level(st.xp), stg = S.stage(lvl), streak = S.streak(), a0 = S.xpFor(lvl), a1 = S.xpFor(lvl + 1);
    const mon = S.month(), kmM = st.runs.filter((r) => S.month(r.d) === mon).reduce((a, r) => a + r.km, 0), wkM = st.workouts.filter((w) => S.month(w.d) === mon).length;
    const wk = st.workouts.filter((w) => S.inWeek(w.d)).length, per = S.plannedPerWeek(), t = S.targets();
    const dietDays = [...new Set(st.meals.filter((m) => S.inWeek(m.d)).map((m) => m.d))];
    const diet = dietDays.length ? Math.round(dietDays.reduce((a, d) => { const x = S.dayTotals(d); return a + Math.min(1, x.p / t.p) * 0.6 + Math.min(1, 1 - Math.abs(x.kcal - t.kcal) / t.kcal) * 0.4; }, 0) / dietDays.length * 100) : 0;
    const kmW = st.runs.filter((r) => S.inWeek(r.d)).reduce((a, r) => a + r.km, 0), kmGoal = (st.goals && st.goals.km ? st.goals.km : 40) / 4.3;
    // próxima peça
    const un = S.unlocked(), P = window.PAccUI ? window.PAccUI.progress() : {}, A = window.PAcc;
    const nextAcc = A ? A.LIST.filter(([id]) => !un[id] && P[id]).map(([id, name]) => ({ id, name, p: P[id][0] / P[id][1], txt: `${S.fmt(Math.min(P[id][0], P[id][1]))} de ${S.fmt(P[id][1])} ${P[id][2]}` })).sort((x, y) => y.p - x.p)[0] : null;
    const hero = `<section class="hero eu-hero">${V.blobs([[-60, 0, 300, 260, '#2F54EB', .5], [220, 90, 200, 200, '#FF8A7A', .3]])}${V.top(['Perfil', 'Estágio ' + stg[1], 'Nível ' + lvl])}
      <div class="pf-id"><a class="pf-m" href="#mascote" aria-label="Personagem e acessórios">${V.mascot({ mood: 'happy', size: 124 })}</a><div class="grow"><h1 class="h1">${e((st.profile.name || 'Você').split(' ')[0])}.</h1>
        <div class="pf-xp"><span>${S.fmt(st.xp - a0)} de ${S.fmt(a1 - a0)} XP para o nível ${lvl + 1}</span>${V.bar((st.xp - a0) / ((a1 - a0) || 1) * 100, 'linear-gradient(to right,#2F54EB,#FF8A7A)', 't6')}</div></div></div>
      ${nextAcc ? `<a class="pf-acc" href="#mascote"><span class="pf-ar">${V.mascot({ size: 40, mood: 'idle', accessory: nextAcc.id })}</span><span class="grow"><b>Próxima peça: ${nextAcc.name}</b><span>${nextAcc.txt}</span><span class="acc-bar" style="width:100%"><i style="width:${Math.round(nextAcc.p * 100)}%"></i></span></span><span class="sub">›</span></a>` : ''}
    </section>`;
    const tiles = `<div class="pf-tiles">${[[streak, 'dias seguidos', '#avisos'], [S.fmt(st.xp), 'XP total', '#evolucao'], [wkM, 'treinos no mês', '#historico', 'workouts'], [S.fmt(kmM, 1), 'km no mês', '#corrida']].map(([n, l, h, hv]) => `<a href="${h}"${hv ? ` data-a="hist-go" data-v="${hv}"` : ''}><span class="num">${n}</span><span>${l}</span></a>`).join('')}</div>`;
    const week = `<section class="sec">${V.sechead('Sua semana', 'toque para abrir')}<div class="pf-rings">${[['Treino', wk / per, `${wk} de ${per}`, '#2F54EB', 'treino'], ['Dieta', diet / 100, dietDays.length ? `${dietDays.length} dia${dietDays.length > 1 ? 's' : ''}` : 'sem registro', '#FF8A7A', 'dieta'], ['Corrida', kmW / kmGoal, `${S.fmt(kmW, 1)} de ${S.fmt(kmGoal, 1)} km`, '#8FA6FF', 'corrida']].map(([l, p, d, c, r]) => `<a href="#${r}"><span class="pf-r">${ring(p, 76, 8, c)}<b>${Math.round(Math.min(9.99, p) * 100)}%</b></span><b>${l}</b><span class="sub">${d}</span></a>`).join('')}</div></section>`;
    // atividade: 12 semanas
    const act = {}; st.workouts.forEach((w) => { (act[w.d] = act[w.d] || { w: 0, r: 0, m: 0 }).w++; }); st.runs.forEach((r) => { (act[r.d] = act[r.d] || { w: 0, r: 0, m: 0 }).r++; }); st.meals.forEach((m) => { (act[m.d] = act[m.d] || { w: 0, r: 0, m: 0 }).m++; });
    const start = dObj(S.weekKey()); start.setDate(start.getDate() - 7 * 11);
    const cells = []; for (let i = 0; i < 84; i++) { const x = new Date(start); x.setDate(start.getDate() + i); cells.push(x.toISOString().slice(0, 10)); }
    const lvlOf = (d) => { const a = act[d]; if (!a) return 0; return Math.min(3, (a.w ? 1.6 : 0) + (a.r ? 1.4 : 0) + (a.m ? 0.6 : 0)) | 0 || 1; };
    const selD = U.pfDay && act[U.pfDay] ? U.pfDay : null;
    const heat = `<section class="sec" style="gap:8px">${V.sechead('Atividade', '12 semanas')}<div class="pf-heat" role="grid" aria-label="Dias com atividade">${cells.map((d) => `<button type="button" class="hc l${d > S.today() ? 'x' : lvlOf(d)}${d === selD ? ' on' : ''}${d === S.today() ? ' td' : ''}" data-a="pf-day" data-v="${d}" aria-label="${dayName(d)}" ${d > S.today() ? 'disabled' : ''}></button>`).join('')}</div>
      <p class="note" style="margin:0;font-size:13px">${selD ? `<b>${dayName(selD)}:</b> ${[act[selD].w ? act[selD].w + ' treino' + (act[selD].w > 1 ? 's' : '') : '', act[selD].r ? act[selD].r + ' corrida' + (act[selD].r > 1 ? 's' : '') : '', act[selD].m ? act[selD].m + ' refeição' + (act[selD].m > 1 ? 'ões' : '') + ' registrada' + (act[selD].m > 1 ? 's' : '') : ''].filter(Boolean).join(', ')}.` : 'Cada quadrado é um dia: mais escuro, mais coisa feita. Toque para ver o que foi.'}</p></section>`;
    // você vs você: força por exercício
    const byEx = {}; st.workouts.slice().sort((a, b) => a.d < b.d ? -1 : 1).forEach((w) => (w.ex || []).forEach((x) => { const ex = D.EX[x.id]; if (!ex || ex.bw || !(x.sets || []).length) return; const best = Math.max(...x.sets.map(([kg, r]) => S.e1rm(kg, r))); (byEx[x.id] = byEx[x.id] || []).push([w.d, best]); }));
    const exIds = Object.keys(byEx).sort((a, b) => byEx[b].length - byEx[a].length).slice(0, 4);
    let vs = '';
    if (exIds.length) {
      const id = exIds.includes(U.vsEx) ? U.vsEx : exIds[0], pts = byEx[id].slice(-10), ys = pts.map((p) => p[1]), mn = Math.min(...ys), mx = Math.max(...ys);
      const W = 300, Hh = 110, X = (i) => pts.length > 1 ? 14 + i / (pts.length - 1) * (W - 28) : W / 2, Y = (v) => 14 + (1 - (v - mn) / ((mx - mn) || 1)) * (Hh - 28);
      const dlt = ys.length > 1 ? (ys[ys.length - 1] / ys[0] - 1) * 100 : 0;
      vs = `<section class="sec" style="gap:10px">${V.sechead('Você vs. você', 'força estimada')}<div class="chips">${exIds.map((x) => V.chip(D.EX[x].name, 'pf-vs', x, x === id)).join('')}</div>
        <div class="pf-ln"><svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Evolução de ${e(D.EX[id].name)}"><path d="${pts.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' ')}" fill="none" stroke="#FF8A7A" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>${pts.map((p, i) => `<circle cx="${X(i).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="${i === pts.length - 1 ? 5 : 3}" fill="${i === pts.length - 1 ? '#FF8A7A' : '#2F54EB'}"/>`).join('')}</svg>
        <div class="pf-lnv"><b>${S.fmt(ys[ys.length - 1])} kg</b><span>1RM estimado hoje</span><b class="${dlt >= 0 ? 'good' : 'bad'}">${dlt >= 0 ? '+' : ''}${S.fmt(dlt)}%</b><span>desde ${V.dm(pts[0][0])}</span></div></div></section>`;
    }
    const others = R.versus ? R.versus().filter((x) => !/1RM|kg/.test(x.label)) : [];
    const vsRows = others.length ? `<section class="sec" style="gap:0">${others.map((x) => `<div class="row"><div class="grow"><span class="t">${x.label}</span><span class="s">${x.before} → ${x.now}</span></div><b class="${x.good ? 'good' : 'bad'}">${x.delta}</b></div>`).join('')}<a class="row" href="#desafios"><div class="grow"><span class="t">Desafios e metas</span><span class="s">${st.joined.length ? st.joined.length + ' desafio(s) com amigos' : 'Crie um desafio e chame seus amigos'}</span></div><span class="sub">›</span></a></section>` : `<a class="row" href="#desafios"><div class="grow"><span class="t">Desafios e metas</span><span class="s">Crie um desafio e chame seus amigos</span></div><span class="sub">›</span></a>`;
    const colors = cut(html, V.sechead('Cores')), settings = cut(html, V.sechead('Ajustes'));
    return hero + `<div class="wrap eu">${tiles}${week}${heat}${vs}${vsRows}${colors}${settings}</div>`;
  };
  H['pf-day'] = (d) => { U.pfDay = U.pfDay === d ? null : d; };
  H['pf-vs'] = (id) => { U.vsEx = id; };
})();

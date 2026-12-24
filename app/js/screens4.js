// Pulse — telas novas e melhorias: histórico, vôlei/tênis, corrida com GPS, dieta ampliada, avisos, backup, diagnóstico, tour
window.PR = window.PR || {}; window.PH = window.PH || {};
(function (R, H) {
  const S = window.PS, D = window.PD, V = window.PV, U = window.PV.U, e = V.e, A = window.PA;
  const P = () => window.PApp;
  const APP_URL = 'https://claude.ai/artifact/2cdL1SBN5gJiZRs7jN2b34';
  Object.assign(U, { histTab: 'workouts', confirm: null, wEdit: null, rEdit: null, refEditId: null, refDate: null, fq: '', fgrp: '', fsel: null, rest: null, howOpen: false, exSheet: null, qs: 'volei', qMsg: '', qBusy: false, tourStep: 0, diag: null, gpx: null, menuBusy: false, importMsg: '', planGoal: '10', planDays: 3 });

  // ================= PULSO: mais falas =================
  R.pulsoMsg = () => {
    const st = S.state, load = S.bodyLoad(), rec = S.recovery(), t = S.targets(), h = new Date().getHours();
    if (!st.workouts.length && !st.meals.length && !st.runs.length && !st.diary.length) return { text: 'Eu sou o Pulso. Registre seu primeiro treino, refeição ou corrida e eu começo a te acompanhar.', mood: 'happy' };
    if (load > 80) return { text: `Seu corpo está em ${load}% de carga. Hoje é dia de descanso ativo: caminhe, alongue e durma bem.`, mood: 'tired' };
    const pool = [];
    const ses = S.nextSession(), list = st.plan.sessions[ses] || [];
    const mus = [...new Set(list.map((x) => D.EX[x.id] && D.EX[x.id].prim).filter(Boolean))];
    const low = mus.map((m) => [m, rec[m]]).filter(([, r]) => r < 75).sort((a, b) => a[1] - b[1])[0];
    if (mus.length) pool.push(`Hoje é o treino ${ses}: ${mus.slice(0, 3).map((m) => D.MUSCLES[m].toLowerCase()).join(', ')}.` + (low ? ` Seu ${D.MUSCLES[low[0]].toLowerCase()} ainda está em ${low[1]}% — vá leve nele.` : ''));
    const y = S.dayTotals(S.dayOffset(-1)); if (y.kcal > 300 && y.p < t.p * 0.8) pool.push(`Ontem faltou proteína (${S.fmt(y.p)} de ${t.p} g). Coloque uma fonte de proteína em cada refeição hoje.`);
    const wd = S.waterDay(); if (h >= 11 && wd < t.water * 0.4) pool.push(`Você bebeu só ${S.fmt(wd / 1000, 1)} L de água até agora. Sua meta é ${S.fmt(t.water / 1000, 1)} L.`);
    const streak = S.streak(); if (streak >= 3) pool.push(`${streak} dias seguidos! Eu cresço a cada treino que você registra.`);
    const lastRun = st.runs[st.runs.length - 1]; if (lastRun && S.inLastDays(lastRun.d, 2)) pool.push(`Boa corrida de ${S.fmt(lastRun.km, 1)} km. Hoje suas panturrilhas pedem alongamento.`);
    if (st.runPlan) { const wk = S.runPlanWeek(st.runPlan, S.runPlanIdx(st.runPlan)); pool.push(`Semana ${wk.week} de ${wk.of} do seu plano de ${st.runPlan.goal} km: ${wk.sessions.map((x) => x.t.toLowerCase()).join(', ')}.`); }
    const lastD = st.diary[st.diary.length - 1]; if (lastD && lastD.notes && S.inLastDays(lastD.d, 3)) pool.push(`Você anotou: “${lastD.notes.slice(0, 60)}”. Quer que eu te mostre o movimento certo?`);
    const prs = st.stats.prs; if (prs) pool.push(`Você já bateu ${prs} recorde${prs > 1 ? 's' : ''}. O próximo está a uma série de distância.`);
    if (h < 10) pool.push('Bom começo de dia: um café da manhã com proteína segura sua fome até o almoço.');
    if (h >= 21) pool.push('Dormir 7 a 9 horas é o treino que ninguém vê. Seus músculos crescem agora.');
    const wk = st.workouts.filter((w) => S.inWeek(w.d)).length, per = S.plannedPerWeek();
    if (wk >= per) pool.push(`Você cumpriu os ${per} treinos que previu nesta semana. Agora é manter.`);
    const pick = pool.length ? pool[(new Date().getDate() + new Date().getHours()) % pool.length] : 'Registre algo hoje e eu te digo como foi.';
    return { text: pick, mood: wk >= per ? 'happy' : 'idle' };
  };

  // ================= INÍCIO: avisos + tour =================
  const oldInicio = R.inicio;
  R.inicio = () => {
    let html = oldInicio();
    if (!S.state.profile) return html;
    const n = S.avisos().length;
    html = html.replace('<div class="grid3">', `<a href="#avisos" class="row" style="border:0;padding:0 0 4px"><span class="dot" style="width:10px;height:10px;background:${n ? '#FF4FA3' : 'var(--track)'}"></span><div class="grow"><span class="t">Avisos do Pulso</span><span class="s">${n ? n + ' aviso' + (n > 1 ? 's' : '') + ' para hoje' : 'Nada pendente'}</span></div><span class="sub">→</span></a><div class="grid3">`);
    if (!S.state.tourDone) html += R.tour();
    return html;
  };
  const TOUR = [['Eu sou o Pulso.', 'Vou te acompanhar no treino, na dieta, na corrida e no esporte. Quanto mais você registra, mais eu cresço.', 'happy'], ['Treino', 'Monte seu treino, deixe eu analisar e registre cada série ao vivo. Peso e repetições viram pontos.', 'think'], ['Dieta', 'Registre refeições por foto, descrição ou busca. Eu somo calorias, macros, vitaminas e água.', 'idle'], ['Corrida', 'Use o GPS ou importe o arquivo do seu relógio. Escolha um objetivo e eu monto o plano.', 'float']];
  R.tour = () => { const i = U.tourStep, x = TOUR[i]; return `<div class="sheet"><div role="dialog" aria-label="Boas-vindas" style="align-items:center;text-align:center">${V.mascot({ mood: x[2], size: 120 })}${V.lbl((i + 1) + ' de ' + TOUR.length, 'sub')}<h2 class="h2" style="margin:0">${x[0]}</h2><p class="note" style="margin:0">${x[1]}</p><div style="display:flex;gap:6px">${TOUR.map((_, j) => `<i class="dot" style="background:${j === i ? '#2F54EB' : 'var(--track)'}"></i>`).join('')}</div><button class="btn" data-a="tour-next">${i < TOUR.length - 1 ? 'Próximo' : 'Começar'}</button><button class="link" data-a="tour-end">Pular</button></div></div>`; };
  H['tour-next'] = () => { if (U.tourStep < TOUR.length - 1) U.tourStep++; else H['tour-end'](); };
  H['tour-end'] = () => { S.state.tourDone = true; U.tourStep = 0; S.commit(); };

  // ================= AVISOS =================
  R.avisos = () => {
    const list = S.avisos();
    return `<section class="hero">${V.blobs([[-40, 60, 260, 220, '#2F54EB', .35], [220, 120, 200, 200, '#FF8A7A', .35]])}${V.top([V.back('inicio', 'Início'), 'Avisos', V.dm(S.today())])}<h1 class="h1">Avisos<br>do Pulso.</h1><p class="note">${window.PULSE_INDEP ? 'Para receber os lembretes no celular, ative em Perfil → Conta e notificações.' : 'O Pulso te avisa aqui dentro do app. Notificações no celular não estão disponíveis nesta versão.'}</p></section>
    <div class="wrap"><section class="sec">${list.length ? list.map((a) => `<a class="row" href="#${a.r}" style="gap:12px">${V.mascot({ mood: a.mood, size: 44 })}<div class="grow"><span class="t">${e(a.t)}</span><span class="s" style="line-height:1.4">${e(a.b)}</span></div><span class="sub">→</span></a>`).join('') : '<p class="empty">Nada pendente. Bom trabalho!</p>'}</section></div>`;
  };

  // ================= HISTÓRICO =================
  const EFF = { leve: 'Leve', mod: 'Moderado', dif: 'Difícil' };
  R.historico = () => {
    const st = S.state, tab = U.histTab;
    const rows = {
      workouts: () => st.workouts.slice().reverse().slice(0, 60).map((w) => [w.id, `Treino ${e(w.ses)} · ${w.ex.length} exercícios`, `${V.dm(w.d)} · ${S.fmt(w.vol)} kg · ${w.ex.map((x) => e(D.EX[x.id] ? D.EX[x.id].name : x.id)).join(', ')}`, w.pts]),
      runs: () => st.runs.slice().reverse().slice(0, 60).map((r) => [r.id, `${S.fmt(r.km, 2)} km · ${S.hhmm(r.sec)}`, `${V.dm(r.d)} · ${S.pace(r.sec, r.km)} /km${r.gps ? ' · GPS' : ''}${r.src === 'gpx' ? ' · arquivo' : r.src === 'strava' ? ' · Strava' : ''}`, r.pts]),
      meals: () => st.meals.slice().reverse().slice(0, 80).map((m) => [m.id, `${e(m.type)} · ${S.fmt(S.mealTotals(m).kcal)} kcal`, `${V.dm(m.d)} · ${m.items.map((i) => e(i.name)).join(', ')}`, null]),
      sports: () => [...st.diary.map((x) => ['diary', x]), ...st.matches.map((x) => ['matches', x])].sort((a, b) => (b[1].ts || 0) - (a[1].ts || 0)).slice(0, 60).map(([k, x]) => [k + ':' + x.id, k === 'diary' ? `${D.SPORTS[x.sport || 'tt'].name} · treino de ${x.min} min` : `${D.SPORTS[x.sport || 'tt'].name} · ${x.won ? 'vitória' : 'derrota'} ${x.w}×${x.l}`, k === 'diary' ? `${V.dm(x.d)} · ${EFF[x.effort] || ''}${x.what && x.what.length ? ' · ' + x.what.map(e).join(', ') : ''}` : `${V.dm(x.d)} · ${e(x.opp || 'Adversário')} · índice ${x.idx}`, x.pts])
    };
    const list = rows[tab]();
    const kindOf = (id) => tab === 'sports' ? id.split(':') : [tab, id];
    return `<section class="hero">${V.blobs([[180, 40, 240, 220, '#2F54EB', .35]])}${V.top([V.back('inicio', 'Início'), 'Histórico', ''])}<h1 class="h1">Tudo o que<br>você registrou.</h1><div style="margin-top:12px">${V.seg([['workouts', 'Treinos'], ['runs', 'Corridas'], ['meals', 'Refeições'], ['sports', 'Esportes']], 'hist-tab', tab)}</div></section>
    <div class="wrap"><section class="sec">${list.length ? list.map(([id, t, s, pts]) => { const [k, rid] = kindOf(id); return `<div class="row" style="align-items:flex-start"><div class="grow"><span class="t">${t}</span><span class="s" style="line-height:1.4">${s}</span></div><div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px">${pts != null ? `<b class="cob">+${pts}</b>` : ''}<span style="display:flex;gap:10px"><button class="link" data-a="h-edit" data-v="${k}:${rid}">Editar</button><button class="link" style="color:var(--bad)" data-a="h-del" data-v="${k}:${rid}">Apagar</button></span></div></div>`; }).join('') : '<p class="empty">Nada registrado aqui ainda.</p>'}</section></div>
    ${U.confirm ? `<div class="sheet" data-a="sheet-bg"><div role="dialog" aria-label="Confirmar"><span class="lbl">Apagar registro</span><p style="margin:0;font-size:17px">Apagar <b>${e(U.confirm.label)}</b>? Os pontos desse registro também saem do seu total. Não dá para desfazer.</p><button class="btn" style="background:var(--bad);color:#fff" data-a="h-del-ok">Apagar</button><button class="btn ghost" data-a="sheet-close">Cancelar</button></div></div>` : ''}
    ${U.wEdit ? R.wEditSheet() : ''}${U.rEdit ? R.rEditSheet() : ''}`;
  };
  H['hist-tab'] = (v) => { U.histTab = v; };
  H['sheet-bg'] = (v, el, ev) => { if (ev.target === el) { U.confirm = null; U.wEdit = null; U.rEdit = null; U.exSheet = null; } else return false; };
  H['sheet-close'] = () => { U.confirm = null; U.wEdit = null; U.rEdit = null; U.exSheet = null; };
  H['h-del'] = (v) => { const [k, id] = v.split(':'); const x = S.find(k, id); if (!x) return; U.confirm = { k, id, label: { workouts: 'o treino ' + x.ses, runs: 'a corrida de ' + S.fmt(x.km, 2) + ' km', meals: 'a refeição ' + x.type, diary: 'o treino de ' + D.SPORTS[x.sport || 'tt'].name, matches: 'a partida' }[k] + ' de ' + V.dm(x.d) }; };
  H['h-del-ok'] = () => { const c = U.confirm; U.confirm = null; S.removeEntry(c.k, c.id); P().toast('Registro apagado.', 'think'); };
  H['h-edit'] = (v) => {
    const [k, id] = v.split(':'), x = S.find(k, id); if (!x) return;
    const copy = JSON.parse(JSON.stringify(x));
    if (k === 'workouts') { U.wEdit = copy; return; }
    if (k === 'runs') { U.rEdit = { id, d: x.d, km: String(x.km).replace('.', ','), mm: Math.floor(x.sec / 60), ss: x.sec % 60 }; return; }
    if (k === 'meals') { U.refItems = copy.items; U.refType = copy.type; U.refEditId = id; U.refDate = copy.d; U.refMode = 'busca'; location.hash = 'refeicao'; return; }
    if (k === 'diary') { U.diary = Object.assign(copy, { editId: id }); location.hash = 'diario'; return; }
    if (k === 'matches') { U.match = Object.assign(copy, { editId: id, sport: copy.sport || 'tt' }); location.hash = 'partida'; }
  };
  R.wEditSheet = () => { const w = U.wEdit; return `<div class="sheet" data-a="sheet-bg"><div role="dialog" aria-label="Editar treino"><span class="lbl">Editar treino ${e(w.ses)}</span><label class="field">Data<input type="date" data-f="wEdit.d" value="${e(w.d)}"></label>
    ${w.ex.map((x, i) => `<div style="display:flex;flex-direction:column;gap:6px;padding:8px 0;border-top:1px solid var(--rule2)"><div style="display:flex;justify-content:space-between"><b>${e(D.EX[x.id] ? D.EX[x.id].name : x.id)}</b><button class="link" style="color:var(--bad)" data-a="we-rmex" data-v="${i}">Remover</button></div>${x.sets.map(([kg, r], j) => `<div style="display:grid;grid-template-columns:30px 1fr 1fr 30px;gap:6px;align-items:center"><span class="sub">${j + 1}</span><label class="sr" for="we-${i}-${j}-0">Peso</label><input id="we-${i}-${j}-0" class="input" style="height:40px" type="number" inputmode="decimal" data-num="1" data-f="wEdit.ex.${i}.sets.${j}.0" value="${kg}"><input class="input" style="height:40px" type="number" inputmode="numeric" data-num="1" data-f="wEdit.ex.${i}.sets.${j}.1" value="${r}" aria-label="Repetições"><button class="chip" style="width:30px;padding:0;justify-content:center" aria-label="Remover série" data-a="we-rmset" data-v="${i}:${j}">×</button></div>`).join('')}<span class="sub" style="font-size:11px">kg · repetições (em exercícios de peso corporal, o kg inclui o seu peso)</span></div>`).join('')}
    <button class="btn" data-a="we-save">Salvar alterações</button><button class="btn ghost" data-a="sheet-close">Cancelar</button></div></div>`; };
  H['we-rmex'] = (v) => { U.wEdit.ex.splice(+v, 1); };
  H['we-rmset'] = (v) => { const [i, j] = v.split(':').map(Number); U.wEdit.ex[i].sets.splice(j, 1); if (!U.wEdit.ex[i].sets.length) U.wEdit.ex.splice(i, 1); };
  H['we-save'] = () => { const w = U.wEdit, old = S.find('workouts', w.id); if (!w.ex.length) { U.confirm = { k: 'workouts', id: w.id, label: 'o treino ' + w.ses }; U.wEdit = null; return; } const bonus = (old.pts || 0) - S.workoutPts(old.ex); w.pts = Math.max(0, Math.round(S.workoutPts(w.ex) + bonus)); w.vol = Math.round(w.ex.reduce((a, x) => a + x.sets.reduce((b, [kg, r]) => b + kg * r, 0), 0)); S.replaceEntry('workouts', w.id, w); U.wEdit = null; P().toast('Treino atualizado.'); };
  R.rEditSheet = () => { const r = U.rEdit; return `<div class="sheet" data-a="sheet-bg"><div role="dialog" aria-label="Editar corrida"><span class="lbl">Editar corrida</span><label class="field">Data<input type="date" data-f="rEdit.d" value="${e(r.d)}"></label><div class="grid3"><label class="field">Km<input type="text" inputmode="decimal" data-f="rEdit.km" value="${e(r.km)}"></label><label class="field">Min<input type="number" data-f="rEdit.mm" value="${e(r.mm)}"></label><label class="field">Seg<input type="number" data-f="rEdit.ss" value="${e(r.ss)}"></label></div><button class="btn" data-a="re-save">Salvar alterações</button><button class="btn ghost" data-a="sheet-close">Cancelar</button></div></div>`; };
  H['re-save'] = () => { const r = U.rEdit, old = S.find('runs', r.id), km = parseFloat(String(r.km).replace(',', '.')), sec = (+r.mm || 0) * 60 + (+r.ss || 0); if (!(km > 0) || !(sec > 0)) { P().toast('Informe distância e tempo.'); return; } const nx = Object.assign({}, old, { d: r.d || old.d, km, sec, pts: S.runPts(km, sec) + (old.pr ? 15 : 0) }); if (Math.abs(nx.km - old.km) > 0.05) { delete nx.splits; } S.replaceEntry('runs', r.id, nx); U.rEdit = null; P().toast('Corrida atualizada.'); };

  // ================= REFEIÇÃO: busca, edição =================
  const oldRef = R.refeicao;
  R.refeicao = () => {
    if (U.refMode !== 'busca') {
      let html = oldRef().replace(V.seg([['cam', 'Câmera'], ['gal', 'Galeria'], ['desc', 'Descrever']], 'ref-mode', U.refMode), V.seg([['cam', 'Câmera'], ['gal', 'Galeria'], ['desc', 'Descrever'], ['busca', 'Buscar']], 'ref-mode', U.refMode));
      if (U.refItems) html = html.replace('<button class="btn" data-a="ref-add">Adicionar ao dia</button>', `<button class="link" data-a="ref-mode" data-v="busca">+ Adicionar alimento pela busca</button><button class="btn" data-a="ref-add">${U.refEditId ? 'Salvar alterações' : 'Adicionar ao dia'}</button>`);
      return html;
    }
    // modo busca (claro)
    const q = (U.fq || '').toLowerCase().trim(), grp = U.fgrp, p = S.state.profile || {};
    const list = D.FOODS.filter((f) => (!grp || f.grp === grp) && (!q || f.alias.some((a) => a.includes(q)))).slice(0, 40);
    const sel = U.fsel ? D.FOODS[U.fsel.i] : null;
    const units = sel ? [['g', 1], ...Object.entries(sel.por)] : [];
    const g = sel ? Math.round(U.fsel.qty * (U.fsel.unit === 'g' ? 1 : sel.por[U.fsel.unit] || 100)) : 0;
    const prev = sel ? S.foodItem(sel, g) : null;
    const warn = (f) => ((p.restr || []).includes('Lactose') && f.lac) || ((p.restr || []).includes('Glúten') && f.glu) || ((p.restr || []).includes('Vegano') && f.ani);
    const base = oldRef();
    const itemsPart = base.indexOf('<div class="wrap">') >= 0 ? base.slice(base.indexOf('<div class="wrap">')) : '';
    const itemsHtml = itemsPart.replace('<button class="btn" data-a="ref-add">Adicionar ao dia</button>', `<button class="btn" data-a="ref-add">${U.refEditId ? 'Salvar alterações' : 'Adicionar ao dia'}</button>`);
    return `<section class="hero" style="padding-bottom:16px">${V.blobs([[200, 40, 240, 220, '#FF8A7A', .45], [-40, 200, 220, 200, '#2F54EB', .3]])}${V.top([V.back('dieta', 'Dieta'), U.refEditId ? 'Editar refeição' : 'Registrar refeição', ''])}
      <div style="margin:14px 0">${V.seg([['cam', 'Câmera'], ['gal', 'Galeria'], ['desc', 'Descrever'], ['busca', 'Buscar']], 'ref-mode', 'busca')}</div>
      <input id="food-q" class="input frost" placeholder="Buscar entre ${D.FOODS.length} alimentos" data-f="fq" data-live="1" value="${e(U.fq)}" aria-label="Buscar alimento">
      <div class="chips scroll" style="margin-top:10px">${V.chip('Todos', 'f-grp', '', !grp)}${D.FOOD_GROUPS.map((x) => V.chip(x, 'f-grp', x, grp === x)).join('')}</div></section>
    <div class="wrap" style="padding-bottom:0">
      ${sel ? `<section class="sec" style="gap:10px;padding:14px;border-radius:22px;background:rgba(47,84,235,.07)"><div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font-size:18px">${e(sel.name)}</b><span class="sub" style="font-size:12px">${sel.kcal} kcal / 100 g</span></div>
        <div class="chips">${units.map(([u]) => V.chip(u, 'f-unit', u, U.fsel.unit === u)).join('')}</div>
        <div style="display:flex;align-items:center;justify-content:space-between"><div class="stepper" style="width:170px"><button aria-label="Menos" data-a="f-qty" data-v="-1">−</button><b>${S.fmt(U.fsel.qty, 1)}</b><button aria-label="Mais" data-a="f-qty" data-v="1">+</button></div><span class="note">${g} g · <b style="color:var(--ink)">${S.fmt(prev.kcal)} kcal</b> · P ${S.fmt(prev.p)} g</span></div>
        <div class="grid2"><button class="btn ghost" data-a="f-cancel">Cancelar</button><button class="btn" data-a="f-add">Adicionar</button></div></section>` : ''}
      <section class="sec">${list.length ? list.map((f) => `<button class="row" style="width:100%;border:0;border-bottom:1px solid var(--rule2);background:none;text-align:left" data-a="f-pick" data-v="${f.i}"><div class="grow"><span class="t">${e(f.name)}${warn(f) ? ' <span class="pill" style="background:rgba(255,59,48,.12);color:var(--bad)">restrição</span>' : ''}</span><span class="s">${f.grp} · ${f.kcal} kcal · P ${S.fmt(f.p, 1)} g / 100 g</span></div><span class="cob">+</span></button>`).join('') : '<p class="empty">Nada encontrado. Tente “Descrever”: o Claude reconhece qualquer alimento.</p>'}</section>
    </div>${U.refItems ? itemsHtml : ''}`;
  };
  H['f-grp'] = (v) => { U.fgrp = v; };
  H['f-pick'] = (v) => { const f = D.FOODS[+v]; const unit = Object.keys(f.por)[0] || 'g'; U.fsel = { i: +v, unit, qty: unit === 'g' ? 100 : 1 }; window.scrollTo({ top: 0, behavior: 'smooth' }); };
  H['f-unit'] = (v) => { U.fsel.unit = v; U.fsel.qty = v === 'g' ? 100 : 1; };
  H['f-qty'] = (v) => { const step = U.fsel.unit === 'g' ? 10 : 0.5; U.fsel.qty = Math.max(step, +(U.fsel.qty + step * +v).toFixed(1)); };
  H['f-cancel'] = () => { U.fsel = null; };
  H['f-add'] = () => { const f = D.FOODS[U.fsel.i], g = Math.round(U.fsel.qty * (U.fsel.unit === 'g' ? 1 : f.por[U.fsel.unit] || 100)); (U.refItems = U.refItems || []).push(S.foodItem(f, g)); U.fsel = null; P().toast(f.name + ' adicionado.'); };
  const oldRefAdd = H['ref-add'];
  H['ref-add'] = () => {
    if (!U.refEditId) { if (U.refDate) { const d = U.refDate; U.refDate = null; S.state.meals.push({ id: S.uid(), d, ts: Date.now(), type: U.refType || 'Lanche', src: U.refMode, items: U.refItems }); U.refItems = null; S.commit({ months: [S.month(d)] }); location.hash = 'dieta'; return; } return oldRefAdd(); }
    const old = S.find('meals', U.refEditId); const nx = Object.assign({}, old, { items: U.refItems, type: U.refType || old.type });
    S.replaceEntry('meals', U.refEditId, nx); U.refEditId = null; U.refItems = null; U.refType = null; U.refDate = null; P().toast('Refeição atualizada.'); location.hash = 'historico';
  };
  const oldRefMode = H['ref-mode']; H['ref-mode'] = (v) => { oldRefMode(v); U.fsel = null; };

  // ================= DIETA: água, cardápio, mais micronutrientes =================
  const oldDieta = R.dieta;
  R.dieta = () => {
    const st = S.state; if (!st.profile) return oldDieta();
    let html = oldDieta();
    const t = S.targets(), wd = S.waterDay();
    const water = `<section class="sec" style="gap:10px">${V.sechead('Água hoje', S.fmt(wd / 1000, 2) + ' de ' + S.fmt(t.water / 1000, 1) + ' L')}${V.bar(wd / t.water * 100, 'linear-gradient(to right,#5FE3D8,#2F54EB)', 't6')}<div class="grid3"><button class="chip" style="justify-content:center;height:42px" data-a="water" data-v="-250">− 250 ml</button><button class="chip" style="justify-content:center;height:42px" data-a="water" data-v="250">+ 1 copo</button><button class="chip" style="justify-content:center;height:42px" data-a="water" data-v="500">+ 500 ml</button></div><span class="sub" style="font-size:12px">Meta: 35 ml por kg de peso. Em dias de treino longo ou calor, beba mais.</span></section>`;
    const menu = R.menuCard();
    html = html.replace(`<section class="sec">${V.sechead('Macros da semana', 'média por dia registrado')}`, water + menu + `<a class="row" href="#historico" data-a="hist-go" data-v="meals"><div class="grow"><span class="t">Histórico de refeições</span><span class="s">Ver, editar ou apagar</span></div><span class="sub">→</span></a><section class="sec">${V.sechead('Macros da semana', 'média por dia registrado')}`);
    // micronutrientes extras
    const days = []; for (let i = 6; i >= 0; i--) days.push(S.dayOffset(-i));
    const tot = days.map((d) => S.dayTotals(d)); const logged = tot.filter((x) => x.kcal > 0).length || 1;
    const avg = (k) => tot.reduce((a, x) => a + (x[k] || 0), 0) / logged;
    const extra = [['Potássio', avg('k') / t.k], ['Magnésio', avg('mg') / t.mg], ['Zinco', avg('zn') / t.zn], ['Vit. A', avg('va') / t.va], ['Vit. B12', avg('b12') / t.b12]].map(([k, r]) => [k, Math.round(r * 100)]);
    const col = (v) => v >= 90 ? 'var(--good)' : v >= 60 ? 'var(--warn)' : 'var(--bad)';
    const extraHtml = extra.map(([k, v]) => `<div style="border-top:2px solid ${col(v)};padding-top:6px"><span class="num" style="font-size:24px;color:${col(v)}">${v}%</span><br><span class="sub2" style="font-size:12px;font-weight:600">${k}</span></div>`).join('');
    html = html.replace(/(<section class="sec" style="gap:12px">[\s\S]*?Vitaminas e minerais[\s\S]*?<div class="grid3">)/, '$1' + extraHtml);
    return html;
  };
  H.water = (v) => { S.addWater(+v); S.commit(); if (+v > 0 && S.waterDay() >= S.targets().water && S.waterDay() - +v < S.targets().water) P().toast('Meta de água batida!', 'happy'); };
  H['hist-go'] = (v) => { U.histTab = v; };
  // cardápio do dia
  const allowed = (f, p) => { const r = p.restr || []; if (r.includes('Lactose') && f.lac) return false; if (r.includes('Glúten') && f.glu) return false; if (r.includes('Vegano') && f.ani) return false; if (r.includes('Vegetariano') && f.ani && !f.lac && !/ovo|clara|omelete/i.test(f.name)) return false; if (r.includes('Diabetes') && f.sug > 5) return false; if (r.includes('Hipertensão') && f.na > 400) return false; if (r.includes('Amendoim') && /amendoim/i.test(f.name)) return false; if (r.includes('Frutos do mar') && /camarão|sardinha|salmão|atum|sushi|temaki/i.test(f.name)) return false; const dis = (p.dislikes || '').toLowerCase(); if (dis && f.alias.some((a) => a.length > 3 && dis.includes(a))) return false; return f.grp !== 'Doces e lanches' && f.grp !== 'Suplementos' && f.grp !== 'Bebidas'; };
  S.localMenu = () => {
    const p = S.state.profile, t = S.targets(), seed = [...S.today()].reduce((a, c) => a + c.charCodeAt(0), 0);
    const pool = (grp, re) => D.FOODS.filter((f) => f.grp === grp && allowed(f, p) && (!re || re.test(f.name)));
    const pick = (arr, k) => arr.length ? arr[(seed + k) % arr.length] : null;
    const T = [
      ['Café da manhã', 0.25, [['Carboidratos', /pão|tapioca|cuscuz|aveia|crepioca|torrada/i, 60], ['Laticínios', /leite|iogurte|kefir|bebida vegetal/i, 200], ['Proteínas', /ovo cozido|omelete|clara|peito de peru/i, 50], ['Frutas', /banana|mamão|maçã|laranja|morango|pera|manga|abacaxi|kiwi|goiaba|melão|tangerina|uva/i, 120]]],
      ['Almoço', 0.35, [['Carboidratos', /arroz|batata|mandioca|macarrão|quinoa|inhame|mandioquinha/i, 150], ['Leguminosas', null, 100], ['Proteínas', /frango|carne|patinho|alcatra|tilápia|merluza|salmão|lombo|ovo/i, 120], ['Verduras e legumes', null, 100], ['Gorduras boas', /azeite/i, 5]]],
      ['Lanche', 0.15, [['Frutas', /banana|mamão|maçã|laranja|morango|pera|manga|abacaxi|kiwi|goiaba|melão|tangerina|uva/i, 130], ['Laticínios', /iogurte|kefir/i, 170], ['Gorduras boas', /castanha|amêndoa|nozes|amendoim/i, 20]]],
      ['Jantar', 0.25, [['Proteínas', /frango|carne|tilápia|merluza|omelete|ovo|patinho/i, 120], ['Carboidratos', /arroz|batata|mandioca|cuscuz|inhame|abóbora/i, 120], ['Verduras e legumes', null, 120]]]
    ];
    return T.map(([type, share, comps], mi) => {
      let items = comps.map(([grp, re, gBase], ci) => { let f = pick(pool(grp, re), mi * 7 + ci * 3); if (!f) f = pick(pool(grp), mi + ci); return f ? [f, gBase, grp] : null; }).filter(Boolean);
      const kcal0 = items.reduce((a, [f, g]) => a + f.kcal * g / 100, 0) || 1;
      const k = S.clamp(t.kcal * share / kcal0, 0.6, 1.9);
      return { type, items: items.map(([f, g, grp]) => { const kk = grp === 'Verduras e legumes' || grp === 'Gorduras boas' ? 1 : grp === 'Proteínas' || grp === 'Laticínios' ? Math.min(k, 1.3) : grp === 'Frutas' ? Math.min(k, 1.2) : k; return S.foodItem(f, Math.round(g * kk / 5) * 5); }) };
    });
  };
  R.menuCard = () => {
    const m = S.state.menu && S.state.menu.d === S.today() ? S.state.menu : null;
    const head = V.sechead('Cardápio de hoje', m ? m.src : 'para as suas metas');
    if (!m) return `<section class="sec" style="gap:10px">${head}<p class="note" style="margin:0">Eu monto um dia de refeições que bate suas metas, respeitando suas restrições e o que você não gosta.</p><button class="btn ghost" data-a="menu-gen" ${U.menuBusy ? 'disabled' : ''}>${U.menuBusy ? 'Montando…' : 'Montar cardápio de hoje'}</button></section>`;
    const tk = m.meals.reduce((a, x) => a + S.mealTotals(x).kcal, 0), tp = m.meals.reduce((a, x) => a + S.mealTotals(x).p, 0);
    return `<section class="sec" style="gap:6px">${head}<span class="note" style="margin:0">${S.fmt(tk)} kcal · ${S.fmt(tp)} g de proteína no total</span>${m.meals.map((x, i) => { const tt = S.mealTotals(x), done = (m.done || []).includes(i); return `<div style="padding:10px 0;border-bottom:1px solid var(--rule2);display:flex;flex-direction:column;gap:4px"><div style="display:flex;justify-content:space-between;align-items:baseline"><b>${e(x.type)}</b><span class="sub" style="font-size:12px">${S.fmt(tt.kcal)} kcal · P ${S.fmt(tt.p)} g</span></div><span class="s" style="font-size:13px;color:var(--sub2);line-height:1.45">${x.items.map((it) => e(it.name) + ' ' + it.g + ' g').join(' · ')}</span>${done ? V.lbl('Registrada', 'good') : `<button class="link" style="align-self:flex-start" data-a="menu-log" data-v="${i}">Comi isso → registrar</button>`}</div>`; }).join('')}<button class="link" data-a="menu-gen" ${U.menuBusy ? 'disabled' : ''}>${U.menuBusy ? 'Montando…' : 'Montar outro'}</button></section>`;
  };
  H['menu-gen'] = async () => {
    U.menuBusy = true; P().render();
    const p = S.state.profile, t = S.targets();
    const ai = await P().askJSON(`Você é nutricionista esportivo brasileiro. Monte o cardápio de HOJE para esta pessoa, com comida comum no Brasil e porções em gramas.
Perfil: ${p.sex === 'h' ? 'homem' : 'mulher'}, ${p.h} cm, ${p.w} kg, ${p.age} anos, objetivo ${p.goal}, ${p.meals} refeições por dia, cozinha em ${p.cook}, treina às ${p.train}.
Restrições: ${(p.restr || []).join(', ') || 'nenhuma'}. Não gosta de: ${p.dislikes || 'nada'}.
Metas do dia: ${t.kcal} kcal, ${t.p} g proteína, ${t.c} g carboidrato, ${t.f} g gordura.
Responda só JSON: {"meals":[{"type":"Café da manhã","items":[{"name":"...","g":0,"kcal":0,"p":0,"c":0,"f":0,"fib":0,"na":0}]}]} com ${Math.min(6, Math.max(3, p.meals || 4))} refeições.`);
    let meals = null;
    if (ai && Array.isArray(ai.meals) && ai.meals.length) meals = ai.meals.slice(0, 6).map((m) => ({ type: String(m.type || 'Refeição').slice(0, 30), items: (Array.isArray(m.items) ? m.items : []).slice(0, 8).map((x) => { const it = { name: String(x.name || 'Alimento').slice(0, 50), g: Math.max(1, Math.round(+x.g || 100)) }; S.NUT.forEach((n) => { it[n] = Math.max(0, +x[n] || 0); }); return it; }) })).filter((m) => m.items.length);
    S.state.menu = { d: S.today(), src: meals ? 'feito pelo Claude' : 'feito no aparelho', meals: meals || S.localMenu(), done: [] };
    U.menuBusy = false; S.commit();
  };
  H['menu-log'] = (v) => { const m = S.state.menu, x = m.meals[+v], d = S.today(); S.state.meals.push({ id: S.uid(), d, ts: Date.now(), type: x.type, src: 'cardapio', items: JSON.parse(JSON.stringify(x.items)) }); (m.done = m.done || []).push(+v); S.commit({ months: [S.month(d)] }); P().toast(x.type + ' registrado.'); };

  // ================= PERFIL: backup e diagnóstico =================
  const oldPerfil = R.perfil;
  R.perfil = () => {
    const html = oldPerfil();
    const extra = `<section class="sec" style="gap:10px">${V.sechead('Seus dados')}<p class="note" style="margin:0">${window.PULSE_STANDALONE ? 'Nesta versão de teste, seus dados ficam só neste celular. Faça um backup de vez em quando.' : window.PULSE_INDEP ? (window.PAuth && window.PAuth.user() ? 'Seus dados ficam salvos na sua conta do Pulse. Você também pode guardar uma cópia.' : 'Sem conta, seus dados ficam só neste celular. Entre na sua conta ou faça backup.') : 'Seus dados ficam salvos na sua conta do Claude. Você também pode guardar uma cópia.'}</p><div class="grid2"><button class="btn ghost" data-a="bk-export">Exportar backup</button><label class="btn ghost">Importar backup<input class="sr" type="file" accept=".json,application/json" data-file="bk-import"></label></div>${U.importMsg ? `<p class="note" style="margin:0;color:var(--${U.importMsg.startsWith('Backup') ? 'good' : 'bad'})">${e(U.importMsg)}</p>` : ''}<a class="row" href="#historico"><div class="grow"><span class="t">Histórico completo</span><span class="s">Editar ou apagar treinos, corridas, refeições e partidas</span></div><span class="sub">→</span></a><a class="row" href="#diagnostico"><div class="grow"><span class="t">Diagnóstico do app</span><span class="s">Teste salvamento, Claude, GPS e desafios</span></div><span class="sub">→</span></a><button class="link" data-a="tour-again">Ver o tour de novo</button></section>`;
    const i = html.lastIndexOf('</div>');
    return html.slice(0, i) + extra + html.slice(i);
  };
  H['tour-again'] = () => { S.state.tourDone = false; U.tourStep = 0; S.commit(); location.hash = 'inicio'; };
  H['bk-export'] = async () => {
    const data = S.exportJSON(), name = 'pulse-backup-' + S.today() + '.json';
    const dl = P().downloads;
    if (dl) { try { await dl.save({ filename: name, data }); P().toast('Backup salvo.'); return; } catch (er) { /* cai no plano B */ } }
    try { const b = new Blob([data], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); P().toast('Backup salvo.'); }
    catch (er) { try { await navigator.clipboard.writeText(data); P().toast('Backup copiado para a área de transferência.'); } catch (e2) { P().toast('Não consegui salvar o backup aqui.'); } }
  };
  H['bk-import'] = (file) => { if (!file) return; const rd = new FileReader(); rd.onload = () => { const err = S.importJSON(String(rd.result)); U.importMsg = err || 'Backup importado.'; U.perfil = null; P().render(); }; rd.readAsText(file); };

  // ================= DIAGNÓSTICO =================
  R.diagnostico = () => {
    const d = U.diag;
    const row = (k, r) => `<div class="row"><span style="width:26px;font-size:18px;color:var(--${r ? (r[0] === true ? 'good' : r[0] === false ? 'bad' : 'warn') : 'sub'})">${r ? (r[0] === true ? '✓' : r[0] === false ? '✕' : '!') : '…'}</span><div class="grow"><span class="t">${k}</span><span class="s">${r ? e(r[1]) : 'aguardando'}</span></div></div>`;
    return `<section class="hero">${V.blobs([[-40, 60, 260, 220, '#2F54EB', .35]])}${V.top([V.back('perfil', 'Perfil'), 'Diagnóstico', ''])}<h1 class="h1">Está tudo<br>funcionando?</h1><p class="note">Toque em testar. Se algo der errado, copie o relatório e me mande na conversa.</p></section>
    <div class="wrap"><button class="btn" data-a="diag-run" ${d && d.running ? 'disabled' : ''}>${d && d.running ? 'Testando…' : 'Testar agora'}</button>
      ${d ? `<section class="sec">${[['Salvar no aparelho', 'ls'], [window.PULSE_INDEP ? 'Servidor conectado' : 'Claude conectado', 'claude'], ['Sua conta', 'user'], ['Salvar na conta', 'db'], ['Desafios com amigos', 'social'], ['Claude responde (texto)', 'sample'], ['Claude analisa fotos', 'images'], ['Exportar arquivo', 'dl'], ['GPS', 'gps'], ['Tela ligada na corrida', 'wake']].map(([k, id]) => row(k, d[id])).join('')}</section><button class="btn ghost" data-a="diag-copy">Copiar relatório</button>` : ''}</div>`;
  };
  H['diag-run'] = async () => {
    const d = U.diag = { running: true }, Pp = P();
    const set = (k, v) => { d[k] = v; Pp.render(); };
    try { localStorage.setItem('pulse.diag', '1'); set('ls', [localStorage.getItem('pulse.diag') === '1', 'localStorage funcionando']); } catch (er) { set('ls', [false, 'bloqueado neste navegador']); }
    const inClaude = !!(window.claude && window.claude.use);
    set('claude', window.PULSE_INDEP ? [window.PAuth && window.PAuth.configured ? !!(window.PAuth && window.PAuth.user()) : false, !(window.PAuth && window.PAuth.configured) ? 'servidor não configurado (config.js)' : window.PAuth.user() ? 'conta conectada' : 'entre na sua conta'] : [inClaude ? true : null, inClaude ? 'aberto pelo claude.ai' : 'versão fora do Claude: recursos do Claude desligados']);
    if (Pp.uid && Pp.user) { let name = ''; try { const ps = await Pp.user.profiles([Pp.uid]); name = (ps && ps[Pp.uid] && ps[Pp.uid].name) || ''; } catch (er) { } set('user', [true, name ? 'conectado como ' + name : 'conectado']); } else set('user', [inClaude ? false : null, inClaude ? 'não consegui identificar sua conta' : 'sem conta nesta versão']);
    if (Pp.db && Pp.uid) {
      try { const ref = Pp.db.collection('data/users/' + Pp.uid + '/diag').doc('teste'), stamp = Date.now(); await ref.set({ t: stamp }); const got = await ref.get(); const ok = got && got.exists && (typeof got.data === 'function' ? got.data().t : got.t) === stamp; set('db', [!!ok, ok ? 'escrita e leitura ok · sincronização: ' + S.syncState : 'gravou mas não li de volta']); } catch (er) { set('db', [false, 'erro: ' + ((er && (er.code || er.message)) || er)]); }
      set('social', [true, (Pp.challenges || []).length + ' desafio(s) · ' + (Pp.board || []).length + ' pessoa(s) no placar deste mês']);
    } else { set('db', [inClaude ? false : null, inClaude ? 'banco indisponível' : 'dados só no aparelho']); set('social', [null, 'precisa do app aberto no Claude']); }
    if (Pp.sample) { const r = await Pp.ask('Responda apenas a palavra OK.'); set('sample', [!!r, r ? 'respondeu: ' + r.slice(0, 20) : 'sem resposta (permissão negada ou limite)']); try { const lim = await Pp.sample.limits(); set('images', [!!(lim && lim.images), lim && lim.images ? 'liberado' : 'não liberado nesta conta']); } catch (er) { set('images', [false, 'não consegui consultar']); } }
    else { set('sample', [null, 'indisponível nesta versão']); set('images', [null, 'indisponível nesta versão']); }
    set('dl', [Pp.downloads ? true : null, Pp.downloads ? 'pelo Claude' : 'pelo navegador']);
    if (!navigator.geolocation) set('gps', [false, 'este navegador não tem GPS']);
    else await new Promise((res) => { navigator.geolocation.getCurrentPosition((pos) => { set('gps', [true, 'precisão ~' + Math.round(pos.coords.accuracy) + ' m']); res(); }, (er) => { set('gps', [false, er.code === 1 ? 'permissão negada ou bloqueada nesta página' : 'sem sinal agora']); res(); }, { timeout: 12000, enableHighAccuracy: true }); });
    set('wake', ['wakeLock' in navigator ? true : null, 'wakeLock' in navigator ? 'suportado' : 'não suportado: deixe a tela ligada manualmente']);
    d.running = false;
  };
  H['diag-copy'] = async () => { const d = U.diag || {}; const txt = 'Diagnóstico Pulse ' + new Date().toISOString() + '\n' + Object.entries(d).filter(([k]) => k !== 'running').map(([k, v]) => k + ': ' + (v[0] === true ? 'ok' : v[0] === false ? 'falhou' : 'n/a') + ' — ' + v[1]).join('\n') + '\n' + navigator.userAgent; try { await navigator.clipboard.writeText(txt); P().toast('Relatório copiado.'); } catch (er) { P().toast('Não consegui copiar.'); } };

  // ================= TREINO: editar exercício, reordenar, como fazer =================
  const oldTreino = R.treino;
  R.treino = () => {
    let html = oldTreino();
    if (U.treinoTab === 'meu') {
      const list = S.state.plan.sessions[U.ses] || [];
      // troca a linha de controles por uma linha que abre a folha de edição
      list.forEach((x, i) => {
        const re = new RegExp(`<div style="display:flex;align-items:center;gap:4px"><button class="chip" style="width:32px;padding:0;justify-content:center" data-a="tr-sets" data-v="${i}:-1"[\\s\\S]*?data-a="tr-rm" data-v="${i}" aria-label="Remover">×</button></div>`);
        html = html.replace(re, `<button class="chip" style="gap:4px" data-a="tr-ex" data-v="${i}" aria-label="Editar ${e(D.EX[x.id] ? D.EX[x.id].name : '')}"><b>${x.sets}×${e(x.reps)}</b>${x.kg ? '<span class="sub">· ' + S.fmt(x.kg, 1) + ' kg</span>' : ''}<span class="sub">›</span></button>`);
      });
    }
    html = html.replace('<a class="btn cob" href="#sessao">', '<a class="row" href="#historico" data-a="hist-go" data-v="workouts"><div class="grow"><span class="t">Histórico de treinos</span><span class="s">Ver, editar ou apagar</span></div><span class="sub">→</span></a><a class="btn cob" href="#sessao">');
    if (U.exSheet != null) html += R.exSheet();
    return html;
  };
  const REPS = ['3–5', '5', '6–8', '8', '8–10', '10', '10–12', '12', '12–15', '15–20', '30 s', '45 s', '60 s'];
  R.exSheet = () => {
    const list = S.state.plan.sessions[U.ses] || [], i = U.exSheet, x = list[i]; if (!x) { U.exSheet = null; return ''; }
    const ex = D.EX[x.id], how = D.HOW[x.id];
    return `<div class="sheet" data-a="sheet-bg"><div role="dialog" aria-label="Editar exercício"><span class="lbl">Treino ${U.ses} · exercício ${i + 1} de ${list.length}</span><h2 class="h2" style="margin:0">${e(ex.name)}</h2><span class="sub" style="font-size:13px">${D.MUSCLES[ex.prim]}${ex.sec.length ? ' + ' + ex.sec.map((s) => D.MUSCLES[s].toLowerCase()).join(', ') : ''}</span>
      <div class="grid2">${V.stepper('Séries', x.sets, 'ex-sets', 1)}${V.stepper(ex.bw ? 'Carga extra (kg)' : 'Carga alvo (kg)', S.fmt(x.kg || 0, 1), 'ex-kg', 2.5)}</div>
      <span class="field">Repetições</span><div class="chips">${REPS.map((r) => V.chip(r, 'ex-reps', r, x.reps === r)).join('')}</div>
      ${how ? `<div style="padding:12px;border-radius:18px;background:rgba(47,84,235,.07);display:flex;flex-direction:column;gap:6px">${V.lbl('Como fazer', 'cob')}<span style="font-size:14px"><b>Posição:</b> ${how[0]}</span><span style="font-size:14px"><b>Execução:</b> ${how[1]}</span><span style="font-size:14px;color:var(--bad)"><b>Evite:</b> ${how[2]}</span></div>` : ''}
      <div class="grid3"><button class="btn ghost sm" style="width:100%" data-a="ex-move" data-v="-1" ${i === 0 ? 'disabled' : ''}>↑ Subir</button><button class="btn ghost sm" style="width:100%" data-a="ex-move" data-v="1" ${i === list.length - 1 ? 'disabled' : ''}>↓ Descer</button><button class="btn ghost sm" style="width:100%;color:var(--bad)" data-a="ex-rm">Remover</button></div>
      <button class="btn" data-a="sheet-close">Pronto</button></div></div>`;
  };
  const curEx = () => S.state.plan.sessions[U.ses][U.exSheet];
  H['tr-ex'] = (v) => { U.exSheet = +v; };
  H['ex-sets'] = (v) => { const x = curEx(); x.sets = S.clamp(x.sets + +v, 1, 10); S.state.planSrc = 'Meu treino'; S.commit(); };
  H['ex-kg'] = (v) => { const x = curEx(); x.kg = Math.max(0, +((x.kg || 0) + +v).toFixed(1)); S.commit(); };
  H['ex-reps'] = (v) => { curEx().reps = v; S.state.planSrc = 'Meu treino'; S.commit(); };
  H['ex-move'] = (v) => { const l = S.state.plan.sessions[U.ses], i = U.exSheet, j = i + +v; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; U.exSheet = j; S.commit(); };
  H['ex-rm'] = () => { S.state.plan.sessions[U.ses].splice(U.exSheet, 1); U.exSheet = null; S.state.planSrc = 'Meu treino'; S.commit(); };
  // picker mostra mais exercícios automaticamente (usa D.EX)

  // ---------- sessão ao vivo: descanso e como fazer ----------
  const oldSessao = R.sessao;
  R.sessao = () => {
    let html = oldSessao(); const L = S.state.live; if (!L) return html;
    const list = S.state.plan.sessions[L.ses] || [], cur = list[L.i] || list[0]; if (!cur) return html;
    const how = D.HOW[cur.id];
    const rest = U.rest && U.rest.end > Date.now() - 1500 ? U.rest : null;
    const restHtml = rest ? `<div style="border-radius:22px;padding:14px;background:linear-gradient(135deg,rgba(47,84,235,.14),rgba(255,138,122,.16));display:flex;align-items:center;justify-content:space-between;gap:10px"><div>${V.lbl('Descanso', 'cob')}<br><span class="num" id="rest-clock" style="font-size:44px">${S.hhmm(Math.max(0, (rest.end - Date.now()) / 1000))}</span></div><div style="display:flex;gap:6px"><button class="chip" data-a="rest-add" data-v="-15">−15 s</button><button class="chip" data-a="rest-add" data-v="15">+15 s</button><button class="chip" data-a="rest-skip">Pular</button></div></div>` : '';
    const howHtml = how ? `<button class="link" style="align-self:flex-start" data-a="how-toggle">${U.howOpen ? 'Esconder como fazer' : 'Como fazer'}</button>${U.howOpen ? `<div style="padding:12px;border-radius:18px;background:rgba(47,84,235,.07);display:flex;flex-direction:column;gap:6px;font-size:14px"><span><b>Posição:</b> ${how[0]}</span><span><b>Execução:</b> ${how[1]}</span><span style="color:var(--bad)"><b>Evite:</b> ${how[2]}</span></div>` : ''}` : '';
    html = html.replace(/(<section class="sec" style="gap:10px"><div style="display:flex;justify-content:space-between;align-items:baseline"><h2 class="h2">[\s\S]*?<\/div>)/, '$1' + howHtml + restHtml);
    return html;
  };
  const oldLiveSet = H['live-set'];
  H['live-set'] = () => {
    const L = S.state.live, cur = (S.state.plan.sessions[L.ses] || [])[L.i]; const ex = cur && D.EX[cur.id];
    oldLiveSet();
    const sec = !ex ? 90 : ex.comp ? (parseInt(cur.reps) <= 6 ? 150 : 120) : 75;
    U.rest = { end: Date.now() + sec * 1000, total: sec, done: false };
  };
  H['rest-add'] = (v) => { if (U.rest) U.rest.end += +v * 1000; };
  H['rest-skip'] = () => { U.rest = null; };
  H['how-toggle'] = () => { U.howOpen = !U.howOpen; };
  const oldFinish = H['live-finish']; H['live-finish'] = () => { U.rest = null; oldFinish(); };

  // ================= CORRIDA: GPS, GPX, plano por objetivo =================
  const T = { pts: [], watch: null, wake: null };
  P.track = T; window.PTrack = T;
  const savePts = () => { try { localStorage.setItem('pulse.track', JSON.stringify(T.pts.slice(-5000))); } catch (er) { } };
  try { const raw = localStorage.getItem('pulse.track'); if (raw) T.pts = JSON.parse(raw) || []; } catch (er) { }
  const startGPS = () => {
    if (!navigator.geolocation) return false;
    try {
      T.watch = navigator.geolocation.watchPosition((pos) => {
        const p = { lat: pos.coords.latitude, lon: pos.coords.longitude, t: pos.timestamp || Date.now(), acc: pos.coords.accuracy };
        const rl = S.state.runLive; if (!rl || !rl.running) return;
        if (p.acc > 50) return;
        T.pts.push(p); if (T.pts.length % 10 === 0) savePts();
        rl.gpsOk = true; rl.gpsErr = '';
      }, (er) => { const rl = S.state.runLive; if (!rl) return; if (er.code === 1) { rl.gps = false; rl.gpsErr = 'GPS bloqueado nesta página'; P().toast('GPS bloqueado aqui: no fim, informe a distância do relógio.', 'think'); stopGPS(); P().render(); } else if (!rl.gpsOk) { rl.gpsErr = 'procurando sinal de GPS'; } }, { enableHighAccuracy: true, maximumAge: 2000, timeout: 30000 });
    } catch (er) { return false; }
    return true;
  };
  const stopGPS = () => { try { if (T.watch != null) navigator.geolocation.clearWatch(T.watch); } catch (er) { } T.watch = null; try { if (T.wake) T.wake.release(); } catch (er) { } T.wake = null; };
  const keepAwake = async () => { try { if ('wakeLock' in navigator) T.wake = await navigator.wakeLock.request('screen'); } catch (er) { } };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.state.runLive && S.state.runLive.running && S.state.runLive.gps) keepAwake(); });
  S.liveTrack = () => { const pts = T.pts; let m = 0; for (let i = 1; i < pts.length; i++) { const d = S.dist(pts[i - 1], pts[i]); if (d < 300) m += d; } return { km: m / 1000 }; };
  // retoma o GPS se a página recarregar no meio da corrida
  setTimeout(() => { const rl = S.state.runLive; if (rl && rl.running && rl.gps && T.watch == null) { startGPS(); keepAwake(); } }, 500);

  R.corrida = () => {
    const st = S.state, rl = st.runLive, el = rl ? (rl.acc + (rl.running ? Date.now() - rl.t0 : 0)) / 1000 : 0;
    const runs = st.runs, last = runs[runs.length - 1], avg = S.avgPace(), kmM = S.kmMonth();
    const live = rl && rl.gps ? S.liveTrack() : null;
    const f = U.runForm, gx = U.gpx;
    const summary = rl && !rl.running && rl.acc > 0 ? (rl.gps && T.pts.length > 1 ? S.summarizeTrack(T.pts) : null) : null;
    let ghost = '';
    if (last && runs.length > 1) { const g = runs.slice(0, -1).filter((r) => Math.abs(r.km - last.km) / last.km <= 0.25).sort((a, b) => a.sec / a.km - b.sec / b.km)[0]; if (g) { const diff = (last.km - last.sec / (g.sec / g.km)) * 1000; ghost = `<div class="row"><div class="grow"><span class="t">vs. seu fantasma de ${V.dm(g.d)}</span><span class="s">${S.fmt(g.km, 1)} km a ${S.pace(g.sec, g.km)} /km</span></div><b style="color:var(--${diff >= 0 ? 'good' : 'bad'})">${diff >= 0 ? '+' : ''}${S.fmt(diff)} m</b></div>`; } }
    const splitsHtml = (sp, km, sec) => sp && sp.length ? `<div style="display:flex;flex-direction:column;gap:4px">${sp.map((s, i) => { const best = Math.min(...sp); return `<div style="display:grid;grid-template-columns:44px 1fr 52px;gap:8px;align-items:center;font-size:13px"><span class="sub">km ${i + 1}</span><div style="height:8px;background:var(--track)"><i style="display:block;height:100%;width:${Math.round(best / s * 100)}%;background:${s === best ? '#FF8A7A' : '#2F54EB'}"></i></div><b style="text-align:right">${S.hhmm(s)}</b></div>`; }).join('')}</div>` : '';
    const routeHtml = (path) => path ? `<svg viewBox="0 0 300 160" style="width:100%;height:auto;border-radius:18px;background:linear-gradient(135deg,rgba(47,84,235,.08),rgba(255,138,122,.1))" role="img" aria-label="Seu percurso"><path d="${path}" fill="none" stroke="url(#rg1)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><defs><linearGradient id="rg1" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="300" y2="160"><stop offset="0" stop-color="#2F54EB"/><stop offset="1" stop-color="#FF8A7A"/></linearGradient></defs></svg>` : '';
    // plano
    let planHtml;
    if (st.runPlan) {
      const wk = S.runPlanWeek(st.runPlan, S.runPlanIdx(st.runPlan)), week = runs.filter((r) => S.inWeek(r.d)).sort((a, b) => (a.ts || 0) - (b.ts || 0));
      const p5 = st.runPlan.p5 || S.est5k();
      planHtml = `<section class="sec">${V.sechead(`Plano ${st.runPlan.goal} km · semana ${wk.week} de ${wk.of}`, '<button class="link" data-a="plan-reset">Trocar</button>')}${p5 ? `<span class="sub" style="font-size:12px">Ritmos calculados a partir do seu 5 km estimado: ${S.hhmm(p5)}</span>` : '<span class="sub" style="font-size:12px">Sem corridas ainda: ritmos estimados para 5 km em 30 min. Eles se ajustam quando você correr.</span>'}${wk.sessions.map((x, i) => { const done = week[i]; return `<div class="row" style="align-items:flex-start"><span class="lbl sub" style="width:20px;padding-top:3px">${i + 1}</span><div class="grow"><span class="t">${x.t} · ${S.fmt(x.km, 1)} km${done ? ' · feito ' + S.fmt(done.km, 1) + ' km' : ''}</span><span class="s">${x.d} · ${x.pace} /km</span></div>${V.lbl(done ? 'Feito' : 'Previsto', done ? 'good' : 'sub')}</div>`; }).join('')}</section>`;
    } else {
      planHtml = `<section class="sec" style="gap:10px">${V.sechead('Plano por objetivo')}<p class="note" style="margin:0">Escolha uma prova e eu monto semanas com ritmos calculados a partir das suas corridas.</p><div class="grid3">${Object.keys(S.RUN_GOALS).map((k) => V.chip(k === '21' ? '21 km' : k + ' km', 'plan-goal', k, U.planGoal === k, 'style="justify-content:center;height:42px"')).join('')}</div><div class="grid2">${[3, 4].map((n) => V.chip(n + ' corridas por semana', 'plan-days', n, U.planDays === n, 'style="justify-content:center;height:42px"')).join('')}</div><button class="btn ghost" data-a="plan-make">Criar plano de ${S.RUN_GOALS[U.planGoal].weeks} semanas</button></section>`;
    }
    const gpsTag = rl ? (rl.gps ? (rl.gpsOk ? '● GPS ligado' : '○ procurando GPS…') : 'cronômetro') : (navigator.geolocation ? 'GPS disponível' : 'sem GPS');
    return `<section class="hero dark" style="padding-bottom:22px">${V.blobs([[40, 110, 300, 300, '#2F54EB', .7], [220, 20, 160, 160, '#FF8A7A', .35]])}${V.top(['Corrida', rl ? (rl.running ? '● Correndo' : 'Pausado') : 'Pronto', S.fmt(kmM, 1) + ' km no mês'])}
      <div style="margin-top:18px"><span class="num" id="run-clock" style="font-size:clamp(72px,24vw,112px);letter-spacing:-.06em">${S.hhmm(el)}</span><br>${V.lbl(gpsTag, 'sub')}</div>
      ${live ? `<div class="grid2" style="margin-top:10px"><div><span class="num" id="run-km" style="font-size:36px">${S.fmt(live.km, 2)}</span> ${V.lbl('km', 'sub')}</div><div><span class="num" id="run-pace" style="font-size:36px">${live.km > 0.05 ? S.pace(el, live.km) : '—'}</span> ${V.lbl('/km', 'sub')}</div></div>` : ''}
      <div class="grid2" style="margin-top:16px">${rl ? (rl.running || rl.acc === 0 || summary === null && !(rl.acc > 0) ? `<button class="btn" style="background:#F5F5F7;color:#141416" data-a="run-toggle">${rl.running ? 'Pausar' : 'Continuar'}</button><button class="btn ghost" style="color:#fff;border-color:rgba(255,255,255,.3)" data-a="run-stop">Terminar</button>` : `<button class="btn" style="background:#F5F5F7;color:#141416" data-a="run-toggle">Continuar</button><button class="btn ghost" style="color:#fff;border-color:rgba(255,255,255,.3)" data-a="run-discard">Descartar</button>`) : `<button class="btn" style="background:#F5F5F7;color:#141416;grid-column:span 2" data-a="run-start">Começar a correr</button>`}</div>
      <p class="note" style="color:#A1A1A6;font-size:12px;margin:10px 0 0">${rl && rl.gpsErr ? e(rl.gpsErr) + '. ' : ''}O GPS do Pulse funciona com a tela ligada e o app aberto. ${window.PULSE_STANDALONE ? 'Para correr com a tela apagada, grave no relógio ou no Strava e importe o arquivo .gpx.' : 'Para correr com a tela apagada, grave no Strava: a corrida entra aqui sozinha.'}</p></section>
    <div class="wrap">
      ${rl && !rl.running && rl.acc > 0 ? (summary && summary.km > 0.05 ? `<section class="sec" style="gap:10px">${V.sechead('Sua corrida', S.hhmm(el))}<div class="grid3">${[['Distância', S.fmt(summary.km, 2) + ' km'], ['Pace', S.pace(el, summary.km)], ['Pontos', '+' + S.runPts(summary.km, el)]].map(([k, v]) => `<div>${V.lbl(k, 'sub')}<br><b style="font-size:20px">${v}</b></div>`).join('')}</div>${routeHtml(summary.path)}${splitsHtml(summary.splits)}<button class="btn cob" data-a="run-save-gps">Salvar corrida</button></section>`
        : `<section class="sec" style="gap:10px">${V.sechead('Quantos km você correu?')}<label class="field">Distância (km)<input id="run-km-in" type="text" inputmode="decimal" data-f="runForm.km" value="${e(f.km)}"></label><button class="btn cob" data-a="run-save-live">Salvar corrida de ${S.hhmm(el)}</button></section>`) : ''}
      ${gx ? `<section class="sec" style="gap:10px">${V.sechead('Arquivo importado', V.dm(gx.d))}<div class="grid3">${[['Distância', S.fmt(gx.km, 2) + ' km'], ['Tempo', gx.sec ? S.hhmm(gx.sec) : '—'], ['Pace', gx.sec ? S.pace(gx.sec, gx.km) : '—']].map(([k, v]) => `<div>${V.lbl(k, 'sub')}<br><b style="font-size:20px">${v}</b></div>`).join('')}</div>${routeHtml(gx.path)}${splitsHtml(gx.splits)}${gx.sec ? '' : `<div class="grid2"><label class="field">Min<input type="number" data-f="gpx.mm"></label><label class="field">Seg<input type="number" data-f="gpx.ss"></label></div>`}<div class="grid2"><button class="btn ghost" data-a="gpx-cancel">Cancelar</button><button class="btn cob" data-a="gpx-save">Salvar</button></div></section>` : ''}
      <section class="sec" style="gap:10px">${V.sechead('Registrar corrida feita')}<div class="grid3"><label class="field">Km<input type="text" inputmode="decimal" data-f="runForm.km" value="${e(f.km)}"></label><label class="field">Min<input type="number" inputmode="numeric" data-f="runForm.mm" value="${e(f.mm)}"></label><label class="field">Seg<input type="number" inputmode="numeric" data-f="runForm.ss" value="${e(f.ss)}"></label></div><button class="btn" data-a="run-save">Salvar</button>
        <label class="btn ghost">Importar arquivo .gpx ou .tcx<input class="sr" type="file" accept=".gpx,.tcx,application/gpx+xml,application/xml,text/xml" data-file="run-gpx"></label><span class="sub" style="font-size:12px">No Strava, no Garmin Connect ou no app do seu relógio, exporte a atividade como GPX e escolha o arquivo aqui.</span></section>
      ${planHtml}
      ${last ? `<section class="sec">${V.sechead('Última corrida', V.dm(last.d))}<div class="grid3" style="padding:10px 0">${[['Distância', S.fmt(last.km, 2) + ' km'], ['Pace', S.pace(last.sec, last.km)], ['Pontos', '+' + last.pts]].map(([k, v]) => `<div>${V.lbl(k, 'sub')}<br><b style="font-size:22px;letter-spacing:-.02em">${v}</b></div>`).join('')}</div>${last.path ? routeHtml(last.path) : ''}${splitsHtml(last.splits)}${ghost}${avg ? `<div class="row"><div class="grow"><span class="t">vs. seu pace médio</span><span class="s">média das últimas corridas: ${S.hhmm(avg)} /km</span></div><b style="color:var(--${last.sec / last.km <= avg ? 'good' : 'bad'})">${last.sec / last.km <= avg ? '−' : '+'}${Math.abs(Math.round(last.sec / last.km - avg))} s/km</b></div>` : ''}</section>` : '<p class="empty">Nenhuma corrida ainda. Sua primeira corrida vira o seu “fantasma” para as próximas.</p>'}
      <a class="row" href="#historico" data-a="hist-go" data-v="runs"><div class="grow"><span class="t">Histórico de corridas</span><span class="s">${runs.length} corrida(s) · editar ou apagar</span></div><span class="sub">→</span></a>
      <section class="sec">${V.sechead('Como os pontos são contados')}<p class="note">10 pontos por km, mais um bônus quando você corre abaixo do seu pace médio. Recorde de pace em 5 km ou mais vale +15.</p></section>
    </div>`;
  };
  H['run-start'] = () => { T.pts = []; savePts(); const gps = startGPS(); S.state.runLive = { t0: Date.now(), acc: 0, running: true, gps, gpsOk: false }; if (gps) keepAwake(); S.commit(); };
  H['run-toggle'] = () => { const r = S.state.runLive; if (r.running) { r.acc += Date.now() - r.t0; r.running = false; } else { r.t0 = Date.now(); r.running = true; if (r.gps && T.watch == null) { startGPS(); keepAwake(); } } S.commit(); };
  H['run-stop'] = () => { const r = S.state.runLive; if (r.running) { r.acc += Date.now() - r.t0; r.running = false; } stopGPS(); savePts(); S.commit(); setTimeout(() => { const el = document.getElementById('run-km-in'); if (el) el.focus(); }, 60); };
  H['run-discard'] = () => { stopGPS(); T.pts = []; savePts(); S.state.runLive = null; S.commit(); };
  const saveRun = (km, sec, extra) => {
    const st = S.state; if (!(km > 0) || !(sec > 0)) { P().toast('Informe distância e tempo.'); return false; }
    const best5 = st.runs.filter((r) => r.km >= 5).reduce((b, r) => Math.min(b, r.sec / r.km), Infinity);
    const pr = km >= 5 && sec / km < best5 && best5 !== Infinity;
    const pts = S.runPts(km, sec) + (pr ? 15 : 0), d = (extra && extra.d) || S.today();
    st.runs.push(Object.assign({ id: S.uid(), d, ts: (extra && extra.ts) || Date.now(), km: +(+km).toFixed(2), sec: Math.round(sec), pts, pr }, extra || {}, { d }));
    st.stats.runs++; st.stats.km += +km; if (pr) st.stats.prs++;
    st.stats.maxStreak = Math.max(st.stats.maxStreak || 0, S.streak());
    S.addXP(pts); U.runForm = { km: '', mm: '', ss: '' };
    S.commit({ months: [S.month(d)] });
    P().toast(`Corrida salva: +${pts} pontos${pr ? ' · recorde!' : ''}`, pr ? 'jump' : 'happy');
    return true;
  };
  H['run-save-live'] = () => { const r = S.state.runLive; if (saveRun(parseFloat(String(U.runForm.km).replace(',', '.')), r.acc / 1000)) { S.state.runLive = null; T.pts = []; savePts(); S.commit(); } };
  H['run-save-gps'] = () => { const r = S.state.runLive, s = S.summarizeTrack(T.pts); if (saveRun(s.km, r.acc / 1000, { gps: true, splits: s.splits, path: s.path })) { S.state.runLive = null; T.pts = []; savePts(); S.commit(); } };
  H['run-save'] = () => { const f = U.runForm; saveRun(parseFloat(String(f.km).replace(',', '.')), (+f.mm || 0) * 60 + (+f.ss || 0)); };
  H['run-gpx'] = (file) => { if (!file) return; const rd = new FileReader(); rd.onload = () => { const s = S.parseTrack(String(rd.result)); if (!s || !(s.km > 0)) { P().toast('Não encontrei um percurso nesse arquivo.', 'think'); return; } U.gpx = Object.assign(s, { mm: '', ss: '' }); P().render(); }; rd.readAsText(file); };
  H['gpx-cancel'] = () => { U.gpx = null; };
  H['gpx-save'] = () => { const g = U.gpx; const sec = g.sec || ((+g.mm || 0) * 60 + (+g.ss || 0)); if (saveRun(g.km, sec, { d: g.d, ts: g.ts, src: 'gpx', splits: g.splits, path: g.path })) U.gpx = null; };
  H['plan-goal'] = (v) => { U.planGoal = v; };
  H['plan-days'] = (v) => { U.planDays = +v; };
  H['plan-make'] = () => { S.state.runPlan = S.makeRunPlan(U.planGoal, U.planDays, S.est5k()); S.commit(); P().toast('Plano criado. Semana 1 começa agora.', 'happy'); };
  H['plan-reset'] = () => { S.state.runPlan = null; S.commit(); };

  // ================= ESPORTES: vôlei e tênis completos =================
  const oldEsportes = R.esportes;
  R.esportes = () => oldEsportes().replace(/<a class="btn" href="#diario">Registrar treino de [^<]*<\/a>/, () => `<button class="btn" data-a="q-open" data-v="${U.sport}">Abrir seu treino de ${D.SPORTS[U.sport].name.toLowerCase()}</button>`);
  H['q-open'] = (v) => { U.qs = v; location.hash = v === 'volei' ? 'volei' : 'tenisc'; };
  const hub = (sp) => {
    const st = S.state, cur = D.SPORTS[sp], lv = st.sports[sp] || 0, chat = (st.chats[sp] || []).slice(-12), b = cur.ball;
    const ms = st.matches.filter((m) => m.sport === sp).slice(-3).reverse(), ds = st.diary.filter((x) => x.sport === sp).slice(-2).reverse();
    U.qs = sp;
    return `<section class="hero">${V.blobs([[180, 60, 260, 240, b[1], .35], [-40, 200, 200, 200, '#2F54EB', .3]])}${V.top([V.back('esportes', 'Esportes'), cur.name, D.LEVELS[lv]])}<h1 class="h1">Seu ${sp === 'volei' ? 'vôlei' : 'tênis'}.</h1>
      <div class="grid2" style="margin-top:12px"><button class="btn glass" data-glass-interactive data-a="go-diario" data-v="${sp}">Como foi o treino</button><button class="btn glass" data-glass-interactive data-a="go-partida" data-v="${sp}">Montar partida</button></div></section>
    <div class="wrap">
      <section class="sec" style="gap:10px">${V.sechead('O que está dando errado?', 'devolutiva do Pulso')}<div class="chat">${chat.length ? chat.map((m) => `<div class="bub ${m.r === 'me' ? 'me' : 'ai'}">${e(m.t)}</div>`).join('') : `<p class="empty">Conte o que aconteceu — por exemplo: “${sp === 'volei' ? 'minha manchete sobe para trás' : 'meu forehand vai na rede'}”. Eu respondo com o ajuste e o exercício.</p>`}${U.qBusy ? '<div class="bub ai">Pensando…</div>' : ''}</div>
        <div class="chips">${(sp === 'volei' ? ['Manchete', 'Toque', 'Saque', 'Ataque', 'Bloqueio'] : ['Forehand', 'Backhand', 'Saque', 'Voleio', 'Devolução']).map((x) => V.chip(x, 'q-topic', x, false)).join('')}</div>
        <div style="display:flex;gap:8px"><label class="sr" for="q-msg">Descreva o problema</label><input id="q-msg" class="input" style="flex:1" data-f="qMsg" value="${e(U.qMsg)}" placeholder="Conte o que aconteceu…"><button class="btn sm" data-a="q-send" ${U.qBusy ? 'disabled' : ''}>Enviar</button></div>
        <div style="display:flex;gap:12px">${chat.length ? '<button class="link" data-a="q-clear">Limpar conversa</button>' : ''}<button class="link" data-a="q-go" data-v="movimento">Ver o movimento certo →</button></div></section>
      <section class="sec">${V.sechead('Treino desta semana', D.LEVELS[lv])}${D.SDRILLS[sp][lv].map(([tag, t, s]) => `<div class="row"><span class="pill" style="min-width:46px;text-align:center">${tag}</span><div class="grow"><span class="t">${t}</span><span class="s">${s}</span></div></div>`).join('')}</section>
      <button class="row" style="width:100%;border:0;border-top:1px solid var(--rule);background:none;text-align:left" data-a="q-go" data-v="quadra"><div class="grow"><span class="t">Situações reais de jogo</span><span class="s">${Object.values(A.SCEN[sp]).map((x) => x.label).join(' · ')}</span></div><span class="sub">→</span></button>
      <button class="row" style="width:100%;border:0;background:none;text-align:left" data-a="q-go" data-v="movimento"><div class="grow"><span class="t">Técnica fase a fase</span><span class="s">${Object.keys(A.MOVES[sp]).length} fundamentos · modo iniciante e atleta</span></div><span class="sub">→</span></button>
      ${ms.length ? `<section class="sec">${V.sechead('Últimas partidas')}${ms.map((m) => `<div class="row"><div class="grow"><span class="t">${m.won ? 'Vitória' : 'Derrota'} ${m.w}×${m.l} · ${e(m.opp || 'Adversário')}</span><span class="s">${V.dm(m.d)} · índice ${m.idx}</span></div><b class="cob">+${m.pts}</b></div>`).join('')}</section>` : ''}
      ${ds.length ? `<section class="sec">${V.sechead('Seus últimos treinos')}${ds.map((x) => `<div class="row"><div class="grow"><span class="t">${x.min} min · ${EFF[x.effort]}</span><span class="s">${V.dm(x.d)} · ${(x.what || []).map(e).join(', ')}${x.notes ? ' · ' + e(x.notes.slice(0, 60)) : ''}</span></div><b class="cob">+${x.pts}</b></div>`).join('')}</section>` : ''}
    </div>`;
  };
  R.volei = () => hub('volei');
  R.tenisc = () => hub('tenis');
  H['go-diario'] = (v) => { U.sport = v; U.diary = null; location.hash = 'diario'; };
  H['go-partida'] = (v) => { U.match = null; U.matchSport = v; location.hash = 'partida'; };
  H['q-go'] = (v) => { location.hash = v; };
  H['q-topic'] = (v) => { U.qMsg = (U.qMsg ? U.qMsg + ' ' : '') + v + ': '; setTimeout(() => { const el = document.getElementById('q-msg'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }, 30); };
  H['q-clear'] = () => { S.state.chats[U.qs] = []; S.commit(); };
  H['q-send'] = async () => {
    const q = (U.qMsg || '').trim(), sp = U.qs; if (!q) return;
    const st = S.state, list = st.chats[sp] = st.chats[sp] || []; list.push({ r: 'me', t: q.slice(0, 500) }); U.qMsg = ''; U.qBusy = true; S.commit();
    const hist = list.slice(-8).map((m) => (m.r === 'me' ? 'Atleta: ' : 'Treinador: ') + m.t).join('\n');
    const notes = st.diary.filter((x) => x.sport === sp && x.notes).slice(-2).map((x) => x.notes).join(' | ');
    const ans = await P().ask(`Você é um treinador de ${sp === 'volei' ? 'vôlei' : 'tênis'} brasileiro, direto e gentil. Responda em português, em segunda pessoa ("você"), em até 4 frases curtas: o provável motivo do erro, 2 ajustes concretos e 1 exercício. Sem listas longas, sem markdown.
Atleta: nível ${D.LEVELS[st.sports[sp] || 0]}, destro. Anotações recentes: ${notes || 'nenhuma'}.
Conversa:
${hist}`);
    const fb = (D.SFALLBACK[sp].find(([re]) => re.test(q.toLowerCase())) || [null, 'Me conte mais: em qual fundamento, em que situação de jogo e para onde a bola vai quando você erra?'])[1];
    list.push({ r: 'ai', t: (ans || fb).slice(0, 900) }); U.qBusy = false; S.commit();
  };
  const oldTenis = R.tenis; R.tenis = () => { U.qs = 'tt'; return oldTenis(); };
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && ev.target && ev.target.id === 'q-msg') { ev.preventDefault(); const b = document.querySelector('[data-a="q-send"]'); if (b && !b.disabled) b.click(); } });

  // técnica (movimento) e quadra
  R.movimento = () => {
    const v = P().animVals('mov');
    const lv = v.levels.findIndex((l) => l.on === 'true');
    return `<section class="hero" style="padding-bottom:14px">${V.top([V.back(v.sport === 'volei' ? 'volei' : 'tenisc', D.SPORTS[v.sport].name), 'Técnica · destro', ''])}
      <h1 class="h1" style="margin:12px 0 0;font-size:clamp(30px,9vw,40px)">${v.cur.name}.</h1><div style="margin-top:10px;max-width:240px">${V.seg(v.levels.map((l, i) => [String(i), l.label]), 'x', String(lv), 2).replace(/data-a="x" data-v="(\d)"/g, 'data-a="anim" data-v="levels:$1"')}</div>
      <p class="note" style="margin:8px 0">${v.cur.when}</p>
      <div class="chips scroll">${v.techs.map((t, i) => `<button class="chip" aria-pressed="${t.on}" data-a="anim" data-v="techs:${i}">${t.short}</button>`).join('')}</div></section>
    <div class="stage" style="background:#fff" id="anim-stage">${A.moveSVG(v)}</div>
    <div class="wrap" style="padding-top:14px" id="anim-panel">${R.tecPanel(v)}</div>`;
  };
  R.quadra = () => {
    const v = P().animVals('quad');
    return `<section class="hero" style="padding-bottom:14px">${V.top([V.back(v.sport === 'volei' ? 'volei' : 'tenisc', D.SPORTS[v.sport].name), 'Situação real', 'Vista de cima'])}<h1 class="h1" style="font-size:clamp(28px,8.5vw,38px)">${v.sc.title}.</h1><p class="note" style="margin:0 0 10px">${v.sc.intro}</p>
      <div class="chips scroll">${v.scenarios.map((x, i) => `<button class="chip" aria-pressed="${x.on}" data-a="anim" data-v="scenarios:${i}">${x.label}</button>`).join('')}</div></section>
    <div class="stage" style="background:#FBFBFD" id="anim-stage">${A.quadraSVG(v)}</div>
    <div class="wrap" style="padding-top:14px" id="anim-panel">${R.quadraPanel(v)}</div>`;
  };
  R.quadraPanel = (v) => `<div style="display:flex;gap:8px;align-items:center"><button class="btn sm" style="width:44px;padding:0" data-a="anim" data-v="togglePlay" aria-label="${v.playLabel}"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${v.playIcon}"/></svg></button>${v.speeds.map((s, i) => `<button class="chip" aria-pressed="${s.on}" data-a="anim" data-v="speeds:${i}">${s.label}</button>`).join('')}</div>
    <section class="sec">${v.shots.map((s, i) => `<button class="row" style="width:100%;border:0;border-top:1px solid var(--rule2);background:${s.on === 'true' ? 'rgba(47,84,235,.08)' : 'none'};text-align:left;padding:8px 6px" data-a="anim" data-v="shots:${i}"><b style="width:26px;color:${s.numC}">${s.n}</b><div class="grow"><span class="t" style="font-size:15px">${s.stroke}</span><span class="s">${s.who} · ${s.place}</span></div><i class="dot" style="background:${s.spin}"></i></button>`).join('')}</section>
    <section class="sec" style="gap:8px;padding:14px 0;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule)">${V.lbl('Jogada ' + v.det.n + ' · ' + v.det.who, '', 'color:' + v.det.whoC)}<b style="font-size:22px;letter-spacing:-.02em">${v.det.stroke}</b><span class="note"><b style="color:var(--ink)">Por quê:</b> ${v.det.why}</span>${v.det.cue ? V.say(v.det.cue, 'think', 50) : ''}</section>
    <div style="display:flex;gap:14px;font-size:12px;flex-wrap:wrap" class="sub2">${[['#0A84FF', 'topspin'], ['#FF3B30', 'corte/slice'], ['#FF9F0A', 'efeito lateral'], ['#8E8E93', 'sem efeito']].map(([c, l]) => `<span style="display:flex;align-items:center;gap:6px"><i class="dot" style="background:${c}"></i>${l}</span>`).join('')}</div>
    <button class="btn cob" data-a="q-go" data-v="movimento">Treinar o fundamento →</button>`;

  // ================= PARTIDA por esporte =================
  const oldPartida = R.partida;
  R.partida = () => { const sp = (U.match && U.match.sport) || U.matchSport || 'tt'; if (sp === 'tt') { const h = oldPartida(); if (!U.match.sport) U.match.sport = 'tt'; return h; } return R.partidaQ(sp); };
  const QCRIT = {
    volei: [['sv', 'Saques', 'total'], ['ace', 'Aces', 'pontos diretos de saque'], ['sve', 'Erros de saque', ''], ['rc', 'Recepções', 'total'], ['rcp', 'Recepções positivas', 'bola na mão do levantador'], ['at', 'Ataques', 'total'], ['atp', 'Pontos de ataque', ''], ['ate', 'Erros de ataque', 'fora, rede ou bloqueado'], ['blk', 'Pontos de bloqueio', ''], ['def', 'Defesas', 'bolas de ataque levantadas']],
    tenis: [['s1', '1º saque tentado', 'total'], ['s1in', '1º saque dentro', ''], ['s1w', 'Pontos ganhos no 1º saque', ''], ['ace', 'Aces', ''], ['df', 'Duplas faltas', ''], ['win', 'Winners', 'bolas vencedoras'], ['ue', 'Erros não forçados', ''], ['bp', 'Break points tidos', ''], ['bpw', 'Break points convertidos', '']]
  };
  const pct = (a, b) => (b ? Math.round(a / b * 100) : 0);
  R.qCalc = (m) => {
    const sp = m.sport, c = m.c;
    let won = 0, lost = 0;
    if (sp === 'volei') { const need = Math.ceil(m.fmt / 2); m.sets.forEach(([a, b], i) => { const lim = (i === m.fmt - 1) ? 15 : 25; if (a >= lim && a - b >= 2) won++; else if (b >= lim && b - a >= 2) lost++; }); var done = won >= need || lost >= need; }
    else { const need = Math.ceil(m.fmt / 2); m.sets.forEach(([a, b]) => { if ((a >= 6 && a - b >= 2) || (a === 7 && b === 6)) won++; else if ((b >= 6 && b - a >= 2) || (b === 7 && a === 6)) lost++; }); var done = won >= need || lost >= need; }
    let idx, parts;
    if (sp === 'volei') { const atk = c.at ? S.clamp(Math.round((c.atp - c.ate) / c.at * 100 + 50), 0, 100) : 0, rec = pct(c.rcp, c.rc), srv = c.sv ? S.clamp(Math.round((c.sv - c.sve + c.ace * 2) / c.sv * 70), 0, 100) : 0; idx = Math.round(atk * 0.4 + rec * 0.35 + srv * 0.25); parts = [['Eficiência de ataque', atk, 'atk'], ['Recepção positiva', rec, 'rec'], ['Saque', srv, 'srv']]; }
    else { const s1 = pct(c.s1in, c.s1), s1w = pct(c.s1w, c.s1in), ratio = pct(c.win, c.win + c.ue), bp = pct(c.bpw, c.bp); idx = Math.round(s1 * 0.2 + s1w * 0.3 + ratio * 0.3 + bp * 0.2); parts = [['1º saque dentro', s1, 's1'], ['Pontos no 1º saque', s1w, 's1w'], ['Winners ÷ (winners + erros)', ratio, 'ratio'], ['Break points convertidos', bp, 'bp']]; }
    const mult = { treino: 1, liga: 1.2, torneio: 1.5 }[m.kind];
    const pts = Math.round((((done && won > lost) ? 30 : 10) + idx / 2) * mult);
    return { won, lost, done, idx, pts, parts, wonMatch: done && won > lost, label: (done ? (won > lost ? 'Vitória ' : 'Derrota ') : 'Em andamento ') + won + '×' + lost };
  };
  R.partidaQ = (sp) => {
    const m = U.match || (U.match = { sport: sp, kind: 'liga', opp: '', style: '', fmt: sp === 'volei' ? 5 : 3, sets: [[0, 0]], c: Object.fromEntries(QCRIT[sp].map(([k]) => [k, 0])) });
    const r = R.qCalc(m), prev = S.state.matches.filter((x) => x.sport === sp).slice(-5);
    const avg = prev.length ? Math.round(prev.reduce((a, x) => a + x.idx, 0) / prev.length) : null;
    const step = sp === 'volei' ? 1 : 1, unit = sp === 'volei' ? 'pontos' : 'games';
    return `<section class="hero">${V.blobs([[200, 60, 260, 240, '#2F54EB', .35]])}${V.top([V.back(sp === 'volei' ? 'volei' : 'tenisc', D.SPORTS[sp].name), m.editId ? 'Editar partida' : 'Montar partida', ''])}<h1 class="h1">Sua partida.</h1><div style="margin-top:10px">${V.seg([['treino', 'Treino'], ['liga', 'Liga'], ['torneio', 'Torneio']], 'pa-kind', m.kind)}</div></section>
    <div class="wrap">
      <section class="sec" style="gap:10px"><label class="field">${sp === 'volei' ? 'Time adversário' : 'Adversário'}<input data-f="match.opp" value="${e(m.opp)}" placeholder="${sp === 'volei' ? 'Nome do time' : 'Nome ou apelido'}"></label><span class="field">Formato</span><div class="grid${sp === 'volei' ? '2' : '2'}">${(sp === 'volei' ? [[3, 'Melhor de 3'], [5, 'Melhor de 5']] : [[1, '1 set'], [3, 'Melhor de 3']]).map(([n, l]) => V.chip(l, 'pa-fmt', n, m.fmt === n, 'style="justify-content:center"')).join('')}</div></section>
      <section class="sec">${V.sechead('Placar · ' + unit, `<b style="color:var(--${r.done ? (r.wonMatch ? 'good' : 'bad') : 'sub'})">${r.label}</b>`)}${m.sets.map(([a, b], i) => `<div style="display:grid;grid-template-columns:40px 1fr 1fr;gap:8px;align-items:center;min-height:50px;border-bottom:1px solid var(--rule2)"><b>${i + 1}</b>${[[0, a, sp === 'volei' ? 'seu time' : 'você'], [1, b, 'adversário']].map(([side, val, who]) => `<div style="display:flex;align-items:center;justify-content:center;gap:6px"><button class="chip" style="width:32px;padding:0;justify-content:center" aria-label="Menos para ${who}" data-a="pa-set" data-v="${i}:${side}:-${step}">−</button><b style="width:28px;text-align:center;font-size:20px;color:${(side === 0 ? a > b : b > a) ? 'var(--ink)' : 'var(--sub)'}">${val}</b><button class="chip" style="width:32px;padding:0;justify-content:center" aria-label="Mais para ${who}" data-a="pa-set" data-v="${i}:${side}:${step}">+</button></div>`).join('')}</div>`).join('')}<div style="display:flex;gap:16px"><button class="link" data-a="pa-addset">+ Adicionar set</button>${m.sets.length > 1 ? '<button class="link" style="color:var(--bad)" data-a="pa-rmset">Remover último</button>' : ''}</div><span class="sub" style="font-size:12px">${sp === 'volei' ? 'Sets até 25 (o decisivo até 15), com 2 de vantagem.' : 'Set até 6 games com 2 de vantagem, ou 7×6 no tiebreak.'}</span></section>
      <section class="sec">${V.sechead('Seus números', 'toque para contar')}${QCRIT[sp].map(([k, l, h]) => `<div class="row" style="padding:6px 0"><div class="grow"><span style="font-size:15px;font-weight:600">${l}</span>${h ? `<span class="s">${h}</span>` : ''}</div><button class="chip" style="width:34px;padding:0;justify-content:center" aria-label="Diminuir ${l}" data-a="pq-c" data-v="${k}:-1">−</button><b style="width:30px;text-align:center;font-size:18px">${m.c[k] || 0}</b><button class="chip" style="width:34px;padding:0;justify-content:center" aria-label="Aumentar ${l}" data-a="pq-c" data-v="${k}:1">+</button></div>`).join('')}</section>
      <section class="sec" style="gap:10px">${V.sechead('Índice de desempenho', avg !== null ? 'sua média ' + avg : '')}<div style="display:flex;align-items:baseline;gap:10px"><span class="num" style="font-size:72px;color:var(--cobt)">${r.idx}</span><div><b>${avg === null ? 'Primeira partida registrada' : r.idx >= avg + 5 ? 'Acima da sua média' : r.idx <= avg - 5 ? 'Abaixo da sua média' : 'Na sua média'}</b><br><span class="cob" style="font-weight:700">+${r.pts} pts</span></div></div>
        ${r.parts.map(([k, v]) => `<div style="display:flex;flex-direction:column;gap:5px"><div style="display:flex;justify-content:space-between;font-size:13px"><b>${k}</b><b>${v}%</b></div>${V.bar(v, '#2F54EB')}</div>`).join('')}</section>
      <button class="btn" data-a="pa-save">${m.editId ? 'Salvar alterações' : 'Salvar partida'}</button>
    </div>`;
  };
  H['pq-c'] = (v) => { const [k, d] = v.split(':'); const c = U.match.c; c[k] = Math.max(0, (c[k] || 0) + +d); const pairs = { ace: 'sv', sve: 'sv', rcp: 'rc', atp: 'at', ate: 'at', s1in: 's1', s1w: 's1in', bpw: 'bp' }; if (pairs[k] && c[k] > (c[pairs[k]] || 0)) c[pairs[k]] = c[k]; if (k === 'atp' || k === 'ate') c.at = Math.max(c.at, c.atp + c.ate); if (k === 's1w' && c.s1in > c.s1) c.s1 = c.s1in; };
  H['pa-save'] = () => {
    const m = U.match, st = S.state, sp = m.sport || 'tt';
    const r = sp === 'tt' ? R.matchCalc(m) : R.qCalc(m);
    const day = m.editId ? m.d : S.today();
    const base = { id: m.editId || S.uid(), d: day, ts: m.editId ? m.ts : Date.now(), sport: sp, kind: m.kind, opp: (m.opp || '').slice(0, 40), style: m.style || '', fmt: m.fmt, sets: m.sets, c: m.c, idx: r.idx, pts: r.pts, won: r.wonMatch, w: r.won, l: r.lost };
    if (sp === 'tt') Object.assign(base, { srv: r.srv, rcv: r.rcv, ratio: r.ratio, full: m.c.srvP > 0 && m.c.rcvP > 0 && (m.c.win + m.c.ue) > 0 });
    else base.full = Object.values(m.c).filter((x) => x > 0).length >= 4;
    if (m.editId) { S.replaceEntry('matches', m.editId, base); U.match = null; P().toast('Partida atualizada.'); location.hash = 'historico'; return; }
    st.matches.push(base); if (base.full) st.stats.matchesFull++; S.addXP(r.pts); st.stats.maxStreak = Math.max(st.stats.maxStreak || 0, S.streak());
    U.match = null; U.matchSport = null; S.commit({ months: [S.month(day)] });
    P().toast(`Partida salva: +${r.pts} pontos.`, r.wonMatch ? 'jump' : 'happy');
    location.hash = sp === 'tt' ? 'tenis' : sp === 'volei' ? 'volei' : 'tenisc';
  };
  const oldPaSet = H['pa-set']; H['pa-set'] = (v) => { oldPaSet(v); };
  // links do tênis de mesa para a partida marcam o esporte
  const oldTenisR = R.tenis; R.tenis = () => oldTenisR().replace('<a class="btn glass" data-glass-interactive href="#partida">Montar partida</a>', '<button class="btn glass" data-glass-interactive data-a="go-partida" data-v="tt">Montar partida</button>').replace('<a class="btn glass" data-glass-interactive href="#diario">Como foi o treino</a>', '<button class="btn glass" data-glass-interactive data-a="go-diario" data-v="tt">Como foi o treino</button>');

  // ================= DIÁRIO: edição =================
  const oldDiSave = H['di-save'];
  H['di-save'] = () => {
    const d = U.diary; if (!d.editId) { oldDiSave(); location.hash = d.sport === 'tt' ? 'tenis' : d.sport === 'volei' ? 'volei' : 'tenisc'; return; }
    const EF = { leve: 0.5, mod: 0.8, dif: 1.1 }, pts = Math.round(d.min * EF[d.effort] + d.rates.reduce((a, b) => a + b, 0));
    const nx = JSON.parse(JSON.stringify(d)); delete nx.editId; nx.pts = pts;
    S.replaceEntry('diary', d.editId, nx); U.diary = null; P().toast('Treino atualizado.'); location.hash = 'historico';
  };

  // ================= CORPO: o que entra na carga =================
  const oldCorpo = R.corpo;
  R.corpo = () => { const s = S.loadSources(); return oldCorpo().replace(/(<span>Pronto<\/span><span>Moderado<\/span><span>Descanse<\/span><\/div>)/, `$1<span class="sub" style="font-size:12px">Nas últimas 72 h: ${s.treinos} treino(s) de academia, ${S.fmt(s.km, 1)} km de corrida e ${s.esportes} sessão(ões) de esporte.</span>`); };

  // ================= DESAFIOS: convite e ultrapassagens =================
  const oldDesafios = R.desafios;
  R.desafios = () => oldDesafios().replace('<button class="btn ghost" data-a="share">Copiar meu progresso</button>', `${P().db ? '<button class="btn ghost" data-a="invite">Convidar amigos</button>' : ''}<button class="btn ghost" data-a="share">Copiar meu progresso</button>${(S.state.alerts || []).length ? `<section class="sec" style="gap:6px">${V.sechead('Avisos dos desafios')}${S.state.alerts.slice(-4).reverse().map((a) => `<div class="row"><div class="grow"><span class="t">${e(a.t)}</span><span class="s">${e(a.b)}</span></div></div>`).join('')}</section>` : ''}`);
  H.invite = async () => { const ch = (P().challenges || []).find((c) => S.state.joined.includes(c.id)); const url = window.PULSE_STANDALONE || window.PULSE_INDEP ? location.origin + location.pathname : APP_URL; const txt = `Vem treinar comigo no Pulse${ch ? ' e entra no desafio “' + ch.title + '”' : ''}: ${url}\nAbra o link, toque em Desafios na tela inicial e entre no desafio.`; try { if (navigator.share) { await navigator.share({ text: txt }); return; } } catch (er) { } try { await navigator.clipboard.writeText(txt); P().toast('Convite copiado. Mande para seus amigos.'); } catch (er) { P().toast(txt); } };
  // chamado pelo app quando o placar muda
  S.checkRanks = (challenges, board, me) => {
    const st = S.state; let changed = false;
    challenges.forEach((c) => {
      if (!st.joined.includes(c.id)) return;
      const rows = board.filter((b) => (b.joined || []).includes(c.id)).map((b) => ({ id: b.id, v: c.metric === 'km' ? b.km : c.metric === 'treinos' ? b.treinos : b.pontos })).sort((a, b) => b.v - a.v);
      const rank = rows.findIndex((r) => r.id === me) + 1; if (!rank) return;
      const prev = st.ranks[c.id];
      if (prev && rank > prev) { st.alerts.push({ t: 'Você foi ultrapassado', b: `Alguém passou você no desafio “${c.title}”. Agora você está em ${rank}º.`, ts: Date.now() }); st.alerts = st.alerts.slice(-20); P().toast(`Ultrapassaram você em “${c.title}”!`, 'think'); }
      if (prev && rank < prev) { st.alerts.push({ t: 'Você subiu!', b: `Você está em ${rank}º no desafio “${c.title}”.`, ts: Date.now() }); st.alerts = st.alerts.slice(-20); }
      if (prev !== rank) { st.ranks[c.id] = rank; changed = true; }
    });
    if (changed) S.commit();
  };
})(window.PR, window.PH);

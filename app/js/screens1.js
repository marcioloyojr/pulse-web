// Pulse — telas: início, perfil, dieta, refeição, desafios
window.PR = window.PR || {}; window.PH = window.PH || {};
(function (R, H) {
  const S = window.PS, D = window.PD, V = window.PV, U = window.PV.U, e = V.e;

  // ---------------- INÍCIO ----------------
  R.pulsoMsg = () => {
    const st = S.state, load = S.bodyLoad(), rec = S.recovery(), t = S.targets();
    if (!st.workouts.length && !st.meals.length && !st.runs.length) return { text: 'Eu sou o Pulso. Registre seu primeiro treino, refeição ou corrida e eu começo a te acompanhar.', mood: 'happy' };
    if (load > 80) return { text: `Seu corpo está em ${load}% de carga. Hoje é dia de descanso ativo: caminhe, alongue e durma bem.`, mood: 'tired' };
    const ses = S.nextSession(), list = st.plan.sessions[ses] || [];
    const mus = [...new Set(list.map((x) => D.EX[x.id] && D.EX[x.id].prim).filter(Boolean))];
    const low = mus.map((m) => [m, rec[m]]).filter(([, r]) => r < 75).sort((a, b) => a[1] - b[1])[0];
    let text = `Hoje é o treino ${ses}: ${mus.slice(0, 3).map((m) => D.MUSCLES[m].toLowerCase()).join(', ')}.`;
    if (low) text += ` Seu ${D.MUSCLES[low[0]].toLowerCase()} ainda está em ${low[1]}% — vá leve nele.`;
    const y = S.dayTotals(S.dayOffset(-1));
    if (y.kcal > 300 && y.p < t.p * 0.8) text += ` Ontem faltou proteína (${S.fmt(y.p)} de ${t.p} g).`;
    return { text, mood: S.state.workouts.filter((w) => S.inWeek(w.d)).length >= S.plannedPerWeek() ? 'happy' : 'idle' };
  };
  R.inicio = () => {
    const st = S.state, lvl = S.level(st.xp), streak = S.streak();
    if (!st.profile) return `<section class="hero" style="min-height:92dvh;display:flex;flex-direction:column">${V.blobs([[-70, 60, 320, 280, '#2F54EB', .7], [220, 260, 200, 200, '#FF8A7A', .6]])}${V.top(['Pulse', 'Treino · dieta · corrida'])}<h1 class="h1" style="margin-top:28px">Bem-vindo<br>ao Pulse.</h1><p class="note" style="max-width:300px">Eu sou o Pulso. Vou montar sua dieta, analisar seus treinos e te ensinar técnica no esporte. Começamos pelo seu perfil.</p><div style="flex:1;display:flex;align-items:center;justify-content:center">${V.mascot({ mood: 'happy', size: 190 })}</div><a class="btn" href="#perfil">Começar</a></section>`;
    const msg = R.pulsoMsg();
    const wk = st.workouts.filter((w) => S.inWeek(w.d)).length, per = S.plannedPerWeek();
    const dietDays = [...new Set(st.meals.filter((m) => S.inWeek(m.d)).map((m) => m.d))];
    const t = S.targets();
    const diet = dietDays.length ? Math.round(dietDays.reduce((a, d) => { const x = S.dayTotals(d); return a + Math.min(1, x.p / t.p) * 0.6 + Math.min(1, 1 - Math.abs(x.kcal - t.kcal) / t.kcal) * 0.4; }, 0) / dietDays.length * 100) : 0;
    const kmW = st.runs.filter((r) => S.inWeek(r.d)).reduce((a, r) => a + r.km, 0), kmGoal = st.goals.km / 4.3;
    const week = [['Treino', Math.round(wk / per * 100), `${wk} de ${per} sessões`, '#2F54EB', 'treino'], ['Dieta', diet, dietDays.length ? `${dietDays.length} dias registrados` : 'sem registros', '#FF8A7A', 'dieta'], ['Corrida', Math.round(kmW / kmGoal * 100), `${S.fmt(kmW, 1)} de ${S.fmt(kmGoal, 1)} km`, '#8FA6FF', 'corrida']];
    const days = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((l, i) => { const d = new Date(S.weekKey() + 'T12:00'); d.setDate(d.getDate() + i); const ds = d.toISOString().slice(0, 10); const done = st.workouts.some((w) => w.d === ds); return `<div style="display:flex;flex-direction:column;align-items:center;gap:6px"><span style="width:34px;height:34px;border-radius:17px;border:1.5px dashed ${done ? 'transparent' : 'var(--rule)'};background:${done ? '#2F54EB' : 'transparent'}"></span>${V.lbl(l, 'sub')}</div>`; }).join('');
    const vs = R.versus();
    return `<section class="hero" style="padding-bottom:20px">${V.blobs([[-70, 60, 320, 280, '#2F54EB', .55], [230, 200, 190, 190, '#FF8A7A', .5]])}
      ${V.top([window.PULSE_STANDALONE ? 'Pulse · teste' : 'Pulse', V.weekday() + ' ' + V.dm(S.today()), 'Nível ' + lvl])}
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px"><div><h1 class="h1">${V.greet()}${st.profile.name ? ',<br>' + e(st.profile.name) : ''}.</h1>${V.lbl(`${streak} dia${streak === 1 ? '' : 's'} seguido${streak === 1 ? '' : 's'} · ${S.fmt(st.xp)} XP`, 'sub')}</div><a href="#mascote" aria-label="Seu mascote">${V.mascot({ mood: msg.mood, size: 120 })}</a></div>
      <a href="#corpo" class="glass" data-glass-interactive data-glass-refraction="22" style="display:flex;flex-direction:column;gap:6px;margin-top:14px;border-radius:24px;padding:14px 16px">${V.lbl('Pulso diz', 'cob')}<span style="font-size:17px;line-height:1.3;font-weight:500">${e(msg.text)}</span><span class="cob" style="font-size:13px;font-weight:700">Ver seu corpo e descanso →</span></a></section>
      <div class="wrap">
        <div class="grid3">${[['treino', 'Treinar'], ['refeicao', 'Refeição'], ['corrida', 'Correr']].map(([r, l]) => `<a class="btn sm ghost" style="width:100%" href="#${r === 'treino' ? 'sessao' : r}">${l}</a>`).join('')}</div>
        <section class="sec">${V.sechead('Sua semana', 'Seg–Dom')}<div class="grid3" style="padding-top:12px">${week.map(([l, p, d, c, r]) => `<a href="#${r}" style="display:flex;flex-direction:column;gap:6px"><span class="num" style="font-size:40px">${S.clamp(p, 0, 999)}%</span>${V.bar(p, c)}<b style="font-size:14px">${l}</b><span class="sub" style="font-size:12px">${d}</span></a>`).join('')}</div></section>
        <section class="sec">${V.sechead('Você vs. você · 4 semanas', '<a class="lbl cob" href="#desafios">Ver →</a>')}${vs.length ? vs.map((x) => `<div class="row"><div class="grow"><span class="t">${x.label}</span><span class="s">${x.before} → ${x.now}</span></div><b style="color:var(--${x.good ? 'good' : 'bad'})">${x.delta}</b></div>`).join('') : '<p class="empty">Registre treinos, corridas e refeições por algumas semanas e eu comparo você com você mesmo.</p>'}</section>
        <section class="sec">${V.sechead('Previsto vs. realizado', wk + ' de ' + per)}<div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;padding:12px 0">${days}</div><span class="note">${wk >= per ? 'Você cumpriu o que previu nesta semana.' : `Você planejou ${per} treinos e fez ${wk}. Falta${per - wk > 1 ? 'm' : ''} ${per - wk}.`}</span></section>
        <a href="#desafios" class="row" style="border-top:1px solid var(--rule)"><div class="grow"><span class="t">Desafios e metas</span><span class="s">${st.joined.length ? st.joined.length + ' desafio(s) com amigos' : 'Crie um desafio e chame seus amigos'}</span></div><span class="sub">→</span></a>
      </div>`;
  };
  R.versus = () => {
    const st = S.state, out = [];
    const old = (d) => d >= S.dayOffset(-35) && d <= S.dayOffset(-22), recent = (d) => S.inLastDays(d, 7);
    const cnt = {}; st.workouts.forEach((w) => w.ex.forEach((x) => { cnt[x.id] = (cnt[x.id] || 0) + 1; }));
    const main = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
    if (main) { const best = (f) => { let b = 0; st.workouts.filter((w) => f(w.d)).forEach((w) => w.ex.forEach((x) => { if (x.id === main) x.sets.forEach(([kg, r]) => { b = Math.max(b, S.e1rm(kg, r)); }); })); return b; }; const a = best(old), b = best(recent); if (a && b) out.push({ label: D.EX[main].name + ' (1RM est.)', before: S.fmt(a, 1) + ' kg', now: S.fmt(b, 1) + ' kg', delta: (b >= a ? '+' : '') + Math.round((b - a) / a * 100) + '%', good: b >= a }); }
    const pace = (f) => { const r = st.runs.filter((x) => f(x.d)); return r.length ? r.reduce((a, x) => a + x.sec / x.km, 0) / r.length : 0; };
    const pa = pace(old), pb = pace(recent); if (pa && pb) out.push({ label: 'Pace médio', before: S.hhmm(pa), now: S.hhmm(pb) + ' /km', delta: (pb <= pa ? '−' : '+') + Math.abs(Math.round(pb - pa)) + ' s', good: pb <= pa });
    const prot = (f) => { const ds = [...new Set(st.meals.filter((m) => f(m.d)).map((m) => m.d))]; return ds.length ? ds.reduce((a, d) => a + S.dayTotals(d).p, 0) / ds.length : 0; };
    const qa = prot(old), qb = prot(recent); if (qa && qb) out.push({ label: 'Proteína média', before: S.fmt(qa) + ' g', now: S.fmt(qb) + ' g', delta: (qb >= qa ? '+' : '') + Math.round((qb - qa) / qa * 100) + '%', good: qb >= qa });
    return out;
  };

  // ---------------- PERFIL ----------------
  const RESTR = ['Lactose', 'Glúten', 'Vegetariano', 'Vegano', 'Diabetes', 'Hipertensão', 'Amendoim', 'Frutos do mar', 'Low FODMAP'];
  R.perfil = () => {
    const p = U.perfil || (U.perfil = Object.assign({ name: '', sex: 'h', h: 175, w: 75, age: 28, goal: 'manter', act: 1.55, restr: [], meals: 5, cook: 'até 20 min', train: '18h', dislikes: '' }, S.state.profile || {}));
    const tmp = S.state.profile; S.state.profile = p; const t = S.targets(); S.state.profile = tmp;
    const fl = S.state.foodList;
    return `<section class="hero">${V.blobs([[-40, 80, 260, 220, '#2F54EB', .35], [220, 40, 200, 200, '#FF8A7A', .4]])}${V.top([V.back(S.state.profile ? 'dieta' : 'inicio', S.state.profile ? 'Dieta' : 'Início'), 'Seu perfil', ''])}<h1 class="h1">Vamos montar<br>sua dieta.</h1><p class="note">Medidas reais, não rótulos: usamos sua altura em metros para calcular gasto e metas.</p></section>
    <div class="wrap">
      <label class="field">Seu nome<input id="pf-name" data-f="perfil.name" value="${e(p.name)}" autocomplete="given-name"></label>
      <section class="sec" style="gap:10px">${V.sechead('Sexo biológico', 'para o cálculo')}${V.seg([['h', 'Homem'], ['m', 'Mulher']], 'pf-sex', p.sex)}</section>
      <section class="sec" style="gap:6px">${V.sechead('Altura')}<div style="display:flex;align-items:baseline;gap:6px"><span class="big" id="pf-hv">${(p.h / 100).toFixed(2).replace('.', ',')}</span><b class="sub" style="font-size:20px">m</b></div><input id="pf-h" type="range" min="140" max="210" value="${p.h}" data-f="perfil.h" data-num="1" data-live="1" style="width:100%;accent-color:#2F54EB;height:28px" aria-label="Altura em centímetros"><div style="display:flex;justify-content:space-between" class="lbl sub"><span>1,40</span><span>1,60</span><span>1,80</span><span>2,10</span></div></section>
      <div class="grid2"><label class="field">Peso (kg)<input id="pf-w" type="number" inputmode="decimal" data-f="perfil.w" data-num="1" value="${p.w}"></label><label class="field">Idade<input id="pf-a" type="number" inputmode="numeric" data-f="perfil.age" data-num="1" value="${p.age}"></label></div>
      <section class="sec" style="gap:10px">${V.sechead('Objetivo')}<div class="chips">${[['perder', 'Perder gordura'], ['massa', 'Ganhar massa'], ['perf', 'Performance'], ['manter', 'Manter']].map(([id, l]) => V.chip(l, 'pf-goal', id, p.goal === id)).join('')}</div></section>
      <section class="sec" style="gap:10px">${V.sechead('Nível de atividade')}<div class="chips">${[[1.375, 'Leve'], [1.55, 'Moderado'], [1.725, 'Alto'], [1.9, 'Atleta']].map(([v, l]) => V.chip(l, 'pf-act', v, p.act === v)).join('')}</div></section>
      <section class="sec" style="gap:10px">${V.sechead('Restrições e condições')}<div class="chips">${RESTR.map((r) => V.chip(r, 'pf-restr', r, p.restr.includes(r))).join('')}</div></section>
      <section class="sec" style="gap:10px">${V.sechead('Para facilitar sua rotina')}<div class="grid2"><label class="field">Refeições por dia<input type="number" data-f="perfil.meals" data-num="1" value="${p.meals}"></label><label class="field">Horário do treino<input data-f="perfil.train" value="${e(p.train)}"></label></div><label class="field">Tempo para cozinhar<input data-f="perfil.cook" value="${e(p.cook)}"></label><label class="field">Não gosto de<input data-f="perfil.dislikes" value="${e(p.dislikes)}" placeholder="Ex.: berinjela, fígado"></label></section>
      <section class="sec" style="gap:10px;padding:14px;border-radius:22px;background:rgba(47,84,235,.08)">${V.lbl('Sua meta diária estimada', 'cob')}<div class="grid4">${[[S.fmt(t.kcal), 'kcal'], [t.p + ' g', 'proteína'], [t.c + ' g', 'carbo'], [t.f + ' g', 'gordura']].map(([a, b]) => `<div style="display:flex;flex-direction:column"><b style="font-size:19px">${a}</b><span class="sub" style="font-size:12px">${b}</span></div>`).join('')}</div><span class="note" style="font-size:12px">Mifflin-St Jeor × nível de atividade. É uma estimativa — confirme com um nutricionista se você tiver alguma condição clínica.</span></section>
      <button class="btn" data-a="pf-save">${S.state.profile ? 'Salvar perfil' : 'Salvar e começar'}</button>
      <section class="sec" style="gap:10px">${V.sechead('Sua lista de alimentos', fl ? fl.src : '')}${fl ? R.foodList(fl) : '<p class="empty">Depois de salvar, gere uma lista de alimentos pensada para você.</p>'}<button class="btn ghost" data-a="pf-foods" ${U.foodBusy ? 'disabled' : ''}>${U.foodBusy ? 'Montando sua lista…' : fl ? 'Gerar de novo' : 'Gerar minha lista de alimentos'}</button></section>
    </div>`;
  };
  R.foodList = (fl) => Object.entries(fl.groups).map(([g, items]) => `<div class="row" style="align-items:flex-start"><div class="grow"><span class="t">${e(g)}</span><span class="s" style="line-height:1.45">${items.map(e).join(' · ')}</span></div></div>`).join('') + (fl.tip ? `<p class="note">${e(fl.tip)}</p>` : '');
  R.localFoods = (p) => {
    const r = p.restr || [], dis = (p.dislikes || '').toLowerCase();
    const meat = (f) => f.ani && !f.lac && !/ovo/i.test(f.name);
    const ok = D.FOODS.filter((f) => {
      if (r.includes('Lactose') && f.lac) return false; if (r.includes('Glúten') && f.glu) return false;
      if (r.includes('Vegano') && f.ani) return false; if (r.includes('Vegetariano') && meat(f)) return false;
      if (r.includes('Diabetes') && f.sug > 5) return false; if (r.includes('Hipertensão') && f.na > 400) return false;
      if (r.includes('Amendoim') && /amendoim/i.test(f.name)) return false; if (r.includes('Frutos do mar') && /sardinha|salmão|atum/i.test(f.name)) return false;
      if (r.includes('Low FODMAP') && /feijão|grão|lentilha|maçã|leite integral|iogurte/i.test(f.name)) return false;
      if (f.sug > 10 || (f.na > 500 && f.sat > 3) || /refrigerante$|cerveja|coxinha|batata frita|hambúrguer|pizza|bolacha|chocolate/i.test(f.name)) return false;
      if (dis && f.alias.some((a) => a.length > 3 && dis.includes(a))) return false;
      return true;
    });
    const g = { 'Proteínas': [], 'Carboidratos': [], 'Frutas e vegetais': [], 'Gorduras boas': [], 'Laticínios e alternativas': [] };
    ok.forEach((f) => { if (/leite|iogurte|queijo|bebida vegetal/i.test(f.name)) g['Laticínios e alternativas'].push(f.name); else if (f.p >= 12) g['Proteínas'].push(f.name); else if (f.f >= 30) g['Gorduras boas'].push(f.name); else if (f.kcal < 100 && f.c < 30) g['Frutas e vegetais'].push(f.name); else if (f.c >= 15) g['Carboidratos'].push(f.name); });
    Object.keys(g).forEach((k) => { if (!g[k].length) delete g[k]; });
    const t = S.targets();
    return { src: 'feita no aparelho', groups: g, tip: `Divida ${t.p} g de proteína em ${p.meals || 4} refeições: cerca de ${Math.round(t.p / (p.meals || 4))} g em cada.` };
  };
  H['pf-sex'] = (v) => { U.perfil.sex = v; };
  H['pf-goal'] = (v) => { U.perfil.goal = v; };
  H['pf-act'] = (v) => { U.perfil.act = +v; };
  H['pf-restr'] = (v) => { const r = U.perfil.restr; U.perfil.restr = r.includes(v) ? r.filter((x) => x !== v) : [...r, v]; };
  H['pf-save'] = () => { const first = !S.state.profile; S.state.profile = JSON.parse(JSON.stringify(U.perfil)); S.commit(); window.PApp.toast(first ? 'Perfil salvo. Bem-vindo!' : 'Perfil salvo.'); if (first) location.hash = 'inicio'; };
  H['pf-foods'] = async () => {
    const p = U.perfil; if (!S.state.profile) { S.state.profile = JSON.parse(JSON.stringify(p)); S.commit(); }
    U.foodBusy = true; window.PApp.render();
    const t = S.targets();
    const ai = await window.PApp.askJSON(`Você é nutricionista esportivo brasileiro. Monte uma lista de alimentos comuns no Brasil para esta pessoa, agrupada por refeição.
Perfil: sexo ${p.sex === 'h' ? 'masculino' : 'feminino'}, ${p.h} cm, ${p.w} kg, ${p.age} anos, objetivo ${p.goal}, ${p.meals} refeições/dia, tempo para cozinhar ${p.cook}, treina às ${p.train}.
Restrições: ${(p.restr || []).join(', ') || 'nenhuma'}. Não gosta de: ${p.dislikes || 'nada informado'}.
Metas diárias: ${t.kcal} kcal, ${t.p} g proteína, ${t.c} g carboidrato, ${t.f} g gordura.
Responda só JSON: {"groups":{"Café da manhã":["..."],"Almoço":["..."],"Lanches":["..."],"Jantar":["..."],"Evite":["..."]},"tip":"uma frase em segunda pessoa"}. Cada lista com 4 a 7 itens curtos com porção caseira.`);
    S.state.foodList = ai && ai.groups ? { src: 'feita pelo Claude', groups: ai.groups, tip: ai.tip || '' } : R.localFoods(p);
    U.foodBusy = false; S.commit();
  };

  // ---------------- DIETA (semana) ----------------
  R.dieta = () => {
    const st = S.state, t = S.targets();
    if (!st.profile) return R.needProfile('Dieta');
    const days = []; for (let i = 6; i >= 0; i--) days.push(S.dayOffset(-i));
    const tot = days.map((d) => S.dayTotals(d));
    const wk = {}; S.NUT.forEach((k) => { wk[k] = tot.reduce((a, x) => a + x[k], 0); });
    const logged = tot.filter((x) => x.kcal > 0).length || 1;
    const max = Math.max(t.kcal * 1.25, ...tot.map((x) => x.kcal));
    const px = (k) => Math.round(k / max * 130);
    const chart = days.map((d, i) => { const x = tot[i]; return `<div role="img" aria-label="${V.dm(d)}: ${S.fmt(x.kcal)} kcal" style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;height:100%"><div style="height:${px(x.f * 9)}px;background:#FFC2B8"></div><div style="height:${px(x.c * 4)}px;background:#FF8A7A"></div><div style="height:${px(x.p * 4)}px;background:#2F54EB"></div></div>`; }).join('');
    const avg = (k) => wk[k] / logged;
    const micro = [['Vit. C', avg('vc') / t.vc], ['Vit. D', avg('vd') / t.vd], ['Cálcio', avg('ca') / t.ca], ['Ferro', avg('fe') / t.fe], ['Fibras', avg('fib') / t.fib]].map(([k, r]) => [k, Math.round(r * 100)]);
    const col = (v) => v >= 90 ? 'var(--good)' : v >= 60 ? 'var(--warn)' : 'var(--bad)';
    const low = micro.slice().sort((a, b) => a[1] - b[1])[0];
    const TIPS = { 'Vit. C': 'laranja, morango, mamão e brócolis', 'Vit. D': 'sardinha, salmão e ovos — e vale checar no exame de sangue', 'Cálcio': (st.profile.restr || []).includes('Lactose') ? 'sardinha com espinha, tofu com cálcio, brócolis e bebida vegetal fortificada' : 'leite, iogurte, queijo branco e sardinha', 'Ferro': 'feijão, lentilha, carne vermelha magra e grão-de-bico', 'Fibras': 'feijão, aveia, frutas com casca e salada' };
    const today = S.today(), meals = st.meals.filter((m) => m.d === today);
    const bad = [['Sódio', S.fmt(avg('na') / 1000, 1) + ' g', avg('na') > 2000, 'média por dia · limite da OMS: 2 g'], ['Açúcar adicionado', S.fmt(avg('sug')) + ' g', avg('sug') > t.sug, 'média por dia · ideal abaixo de ' + t.sug + ' g'], ['Gordura saturada', S.fmt(avg('sat')) + ' g', avg('sat') > t.sat, 'média por dia · ideal abaixo de ' + t.sat + ' g']];
    const dt = S.dayTotals(today);
    return `<section class="hero">${V.blobs([[180, 40, 260, 240, '#FF8A7A', .55], [120, 220, 180, 180, '#2F54EB', .4]])}${V.top(['Dieta', 'Últimos 7 dias', V.dm(today)])}<h1 class="h1">O que você<br>absorveu.</h1><div style="display:flex;align-items:baseline;gap:8px"><span class="big">${S.fmt(wk.kcal)}</span>${V.lbl('kcal · meta ' + S.fmt(t.kcal * 7), 'sub2')}</div>
      <div class="grid2" style="margin-top:16px"><a class="btn glass" data-glass-interactive href="#refeicao">+ Registrar refeição</a><a class="btn glass" data-glass-interactive href="#perfil">Meu perfil</a></div></section>
    <div class="wrap">
      <section class="sec" style="gap:10px">${V.sechead('Hoje', S.fmt(dt.kcal) + ' de ' + S.fmt(t.kcal) + ' kcal')}<div class="grid3">${[['Proteína', dt.p, t.p, '#2F54EB'], ['Carbo', dt.c, t.c, '#FF8A7A'], ['Gordura', dt.f, t.f, '#FFC2B8']].map(([k, v, g, c]) => `<div style="display:flex;flex-direction:column;gap:5px"><span class="num" style="font-size:26px">${S.fmt(v)}<small class="sub" style="font-size:13px"> / ${g} g</small></span>${V.bar(v / g * 100, c)}${V.lbl(k, 'sub2')}</div>`).join('')}</div>
        ${meals.length ? meals.map((m) => { const x = S.mealTotals(m); return `<div class="row"><div class="grow"><span class="t">${e(m.type)} · ${S.fmt(x.kcal)} kcal</span><span class="s">${m.items.map((i) => e(i.name)).join(', ')}</span></div><button class="link" style="color:var(--bad)" data-a="meal-del" data-v="${m.id}" aria-label="Apagar refeição">Apagar</button></div>`; }).join('') : '<p class="empty">Nenhuma refeição hoje. Registre por foto, galeria ou descrevendo.</p>'}</section>
      <section class="sec" style="gap:10px">${V.sechead('Calorias por dia', '--- meta')}<div style="height:130px;display:flex;align-items:flex-end;gap:10px;position:relative;border-bottom:1px solid var(--rule)"><div aria-hidden="true" style="position:absolute;left:0;right:0;bottom:${px(t.kcal)}px;border-top:1px dashed var(--sub)"></div>${chart}</div><div style="display:flex;gap:10px">${days.map((d) => `<span class="lbl sub" style="flex:1;text-align:center">${V.dm(d).slice(0, 2)}</span>`).join('')}</div><div style="display:flex;gap:14px;font-size:12px" class="sub2"><span style="display:flex;align-items:center;gap:6px"><i class="dot" style="background:#2F54EB"></i>Proteína</span><span style="display:flex;align-items:center;gap:6px"><i class="dot" style="background:#FF8A7A"></i>Carbo</span><span style="display:flex;align-items:center;gap:6px"><i class="dot" style="background:#FFC2B8"></i>Gordura</span></div></section>
      <section class="sec">${V.sechead('Macros da semana', 'média por dia registrado')}${[['Proteína', avg('p'), t.p, '#2F54EB'], ['Carboidrato', avg('c'), t.c, '#FF8A7A'], ['Gordura', avg('f'), t.f, '#FFC2B8'], ['Fibras', avg('fib'), t.fib, '#8E8E93']].map(([k, v, g, c]) => `<div style="display:flex;flex-direction:column;gap:6px;padding:12px 0;border-bottom:1px solid var(--rule2)"><div style="display:flex;justify-content:space-between;align-items:baseline"><b>${k}</b><span class="sub" style="font-size:13px"><b style="color:var(--ink);font-size:16px">${S.fmt(v)} g</b> / ${g} g</span></div>${V.bar(v / g * 100, c)}</div>`).join('')}</section>
      <section class="sec" style="gap:12px">${V.sechead('Vitaminas e minerais', '% da recomendação')}<div class="grid3">${micro.map(([k, v]) => `<div style="border-top:2px solid ${col(v)};padding-top:6px"><span class="num" style="font-size:24px;color:${col(v)}">${v}%</span><br><span class="sub2" style="font-size:12px;font-weight:600">${k}</span></div>`).join('')}</div>${st.meals.length ? V.say(`<b>${low[0]} está em ${low[1]}%.</b> Para subir: ${TIPS[low[0]]}.`, 'think', 52) : ''}</section>
      <section class="sec">${V.sechead('Para ficar de olho')}${bad.map(([k, v, over, ref]) => `<div class="row"><div class="grow"><span class="t">${k}</span><span class="s">${ref}</span></div><b style="font-size:18px;color:var(--${over ? 'bad' : 'good'})">${v}</b></div>`).join('')}</section>
      <p class="note" style="font-size:12px">Valores estimados a partir de tabelas de composição de alimentos. Não substituem um nutricionista.</p>
    </div>`;
  };
  H['meal-del'] = (id) => { const m = S.state.meals.find((x) => x.id === id); S.state.meals = S.state.meals.filter((x) => x.id !== id); S.commit({ months: [S.month(m && m.d)] }); };
  R.needProfile = (what) => `<section class="hero">${V.blobs([[-40, 60, 260, 220, '#2F54EB', .35]])}${V.top([what, ''])}<h1 class="h1">Antes, seu perfil.</h1><p class="note">Preciso da sua altura, peso e objetivo para calcular suas metas.</p><a class="btn" style="margin-top:14px" href="#perfil">Preencher perfil</a></section>`;

  // ---------------- REFEIÇÃO ----------------
  const TYPES = ['Café da manhã', 'Almoço', 'Lanche', 'Jantar'];
  const guessType = () => { const h = new Date().getHours(); return h < 10 ? TYPES[0] : h < 15 ? TYPES[1] : h < 19 ? TYPES[2] : TYPES[3]; };
  R.refeicao = () => {
    const m = U.refMode, items = U.refItems, type = U.refType || guessType();
    const dark = m !== 'desc';
    let top = '';
    if (m === 'desc') top = `<label class="field" for="ref-text">Descreva do seu jeito</label><textarea id="ref-text" class="input frost" data-f="refText" data-live="1" placeholder="Ex.: 4 colheres de arroz, 1 concha de feijão, um filé de frango e salada com azeite">${e(U.refText)}</textarea>${V.say('Você pode escrever “um prato”, “meia porção” ou marcas. Eu converto em gramas.', 'think', 50)}<button class="btn" data-a="ref-calc" ${U.refBusy || !U.refText.trim() ? 'disabled' : ''}>${U.refBusy ? 'Calculando…' : 'Calcular'}</button>`;
    else top = `${U.refPhoto ? `<img class="photo" src="${U.refPhoto}" alt="Foto da sua refeição">` : `<label class="photo" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;cursor:pointer;background:radial-gradient(circle at 50% 46%,#2A2A30,#101013);color:#fff"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/></svg><b>${m === 'cam' ? 'Tirar foto do prato' : 'Escolher da galeria'}</b><input class="sr" type="file" accept="image/*" ${m === 'cam' ? 'capture="environment"' : ''} data-file="ref-photo"></label>`}
      ${U.refPhoto ? `<div class="grid2"><label class="btn ghost" style="color:#fff;border-color:rgba(255,255,255,.3)">Trocar foto<input class="sr" type="file" accept="image/*" ${m === 'cam' ? 'capture="environment"' : ''} data-file="ref-photo"></label><button class="btn" style="background:#fff;color:#141416" data-a="ref-photo-go" ${U.refBusy ? 'disabled' : ''}>${U.refBusy ? 'Analisando…' : 'Analisar foto'}</button></div>` : ''}`;
    const tot = items ? S.mealTotals({ items }) : null, t = S.targets();
    return `<section class="hero ${dark ? 'dark' : ''}" style="padding-bottom:20px">${dark ? '' : V.blobs([[200, 40, 240, 220, '#FF8A7A', .5], [-40, 200, 220, 200, '#2F54EB', .35]])}${V.top([V.back('dieta', 'Dieta'), 'Registrar refeição', ''])}
      <div style="margin:14px 0">${V.seg([['cam', 'Câmera'], ['gal', 'Galeria'], ['desc', 'Descrever']], 'ref-mode', m)}</div>
      <div style="display:flex;flex-direction:column;gap:12px">${top}${U.refErr ? `<p class="note" style="color:${dark ? '#FFB3A6' : 'var(--bad)'}">${e(U.refErr)}</p>` : ''}</div></section>
    ${items ? `<div class="wrap">
      <section class="sec" style="gap:12px">${V.sechead(type, items.length + ' itens')}<div style="display:flex;align-items:flex-end;justify-content:space-between"><div style="display:flex;align-items:baseline;gap:6px"><span class="big">${S.fmt(tot.kcal)}</span>${V.lbl('kcal', 'sub')}</div><span class="note" style="text-align:right">${Math.round(tot.kcal / t.kcal * 100)}% do seu dia</span></div>
      <div class="grid3">${[['Proteína', tot.p, t.p, '#2F54EB'], ['Carbo', tot.c, t.c, '#FF8A7A'], ['Gordura', tot.f, t.f, '#FFC2B8']].map(([k, v, g, c]) => `<div style="display:flex;flex-direction:column;gap:5px"><span class="num" style="font-size:24px">${S.fmt(v)}<small class="sub" style="font-size:13px"> g</small></span>${V.bar(v / g * 100, c)}${V.lbl(k, 'sub2')}</div>`).join('')}</div>
      <div>${items.map((it, i) => `<div class="row"><div class="grow"><span class="t">${e(it.name)}</span><span class="s">${S.fmt(it.kcal)} kcal · P ${S.fmt(it.p)} g</span></div><div style="display:flex;align-items:center;gap:4px"><button class="chip" style="width:36px;justify-content:center" aria-label="Menos" data-a="ref-g" data-v="${i}:-10">−</button><span class="pill" style="min-width:58px;text-align:center">${it.g} g</span><button class="chip" style="width:36px;justify-content:center" aria-label="Mais" data-a="ref-g" data-v="${i}:10">+</button><button class="chip" style="width:36px;justify-content:center" aria-label="Remover ${e(it.name)}" data-a="ref-rm" data-v="${i}">×</button></div></div>`).join('')}</div>
      <div class="chips">${TYPES.map((x) => V.chip(x, 'ref-type', x, x === type)).join('')}</div>
      <button class="btn" data-a="ref-add">Adicionar ao dia</button></section></div>` : `<div class="wrap"><p class="empty">${m === 'desc' ? 'Escreva o que comeu e toque em Calcular.' : window.PULSE_STANDALONE ? 'Na versão de teste, a análise por foto ainda não está ligada — ela usa o Claude. Use “Descrever”: o cálculo é feito no próprio celular.' : 'A foto é analisada pelo Claude: ele reconhece os alimentos e estima as porções. Você ajusta as gramas antes de salvar.'}</p></div>`}`;
  };
  H['ref-mode'] = (v) => { U.refMode = v; U.refErr = ''; };
  H['ref-type'] = (v) => { U.refType = v; };
  H['ref-g'] = (v) => { const [i, d] = v.split(':').map(Number); const it = U.refItems[i]; const ng = Math.max(5, it.g + d); const k = ng / it.g; S.NUT.forEach((n) => { it[n] = +(it[n] * k).toFixed(2); }); it.g = ng; };
  H['ref-rm'] = (v) => { U.refItems.splice(+v, 1); if (!U.refItems.length) U.refItems = null; };
  H['ref-add'] = () => { const d = S.today(); S.state.meals.push({ id: S.uid(), d, ts: Date.now(), type: U.refType || guessType(), src: U.refMode, items: U.refItems }); U.refItems = null; U.refText = ''; U.refPhoto = null; U.refType = null; S.commit({ months: [S.month(d)] }); window.PApp.toast('Refeição salva.'); location.hash = 'dieta'; };
  const AI_ITEMS = `Responda só JSON: {"items":[{"name":"nome em português","g":gramas,"kcal":n,"p":proteína_g,"c":carbo_g,"f":gordura_g,"fib":fibra_g,"na":sódio_mg,"sug":açúcar_adicionado_g,"sat":gordura_saturada_g,"vc":vitC_mg,"vd":vitD_mcg,"ca":cálcio_mg,"fe":ferro_mg}]}. Valores para a porção inteira, usando tabelas brasileiras (TACO) quando possível.`;
  const cleanItems = (arr) => (Array.isArray(arr) ? arr : []).slice(0, 15).map((x) => { const it = { name: String(x.name || 'Alimento').slice(0, 60), g: Math.max(1, Math.round(+x.g || 100)) }; S.NUT.forEach((n) => { it[n] = Math.max(0, +x[n] || 0); }); return it; }).filter((x) => x.kcal >= 0);
  H['ref-calc'] = async () => {
    U.refBusy = true; U.refErr = ''; window.PApp.render();
    const ai = await window.PApp.askJSON(`Estime a composição desta refeição descrita por um brasileiro: "${U.refText.slice(0, 600)}". Interprete medidas caseiras (colher, concha, prato, fatia). ${AI_ITEMS}`);
    let items = ai ? cleanItems(ai.items) : [];
    if (!items.length) { items = S.parseMeal(U.refText); if (!items.length) U.refErr = 'Não reconheci os alimentos. Tente algo como “2 ovos, 1 pão francês e café”.'; }
    U.refItems = items.length ? items : null; U.refBusy = false; window.PApp.render();
  };
  H['ref-photo'] = (file) => { if (!file) return; U.refFile = file; try { if (U.refPhoto) URL.revokeObjectURL(U.refPhoto); } catch (er) { } U.refPhoto = URL.createObjectURL(file); U.refErr = ''; window.PApp.render(); };
  H['ref-photo-go'] = async () => {
    U.refBusy = true; U.refErr = ''; window.PApp.render();
    const ai = await window.PApp.askJSON(`Identifique os alimentos desta foto de refeição e estime as porções em gramas. ${AI_ITEMS}`, [U.refFile]);
    const items = ai ? cleanItems(ai.items) : [];
    if (!items.length) U.refErr = ai === null ? (window.PULSE_STANDALONE ? 'Na versão de teste a análise por foto ainda não está ligada. Use “Descrever”.' : (window.PULSE_INDEP ? 'A análise por foto precisa da sua conta e da IA ligada no servidor. Use “Descrever” enquanto isso.' : 'A análise por foto precisa do Claude conectado ao app. Use “Descrever” enquanto isso.')) : 'Não consegui reconhecer o prato. Tente outra foto ou descreva.';
    U.refItems = items.length ? items : null; U.refBusy = false; window.PApp.render();
  };

  // ---------------- DESAFIOS ----------------
  R.desafios = () => {
    const st = S.state, g = st.goals, P = window.PApp;
    const dayOfMonth = new Date().getDate(), daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
    const pd = S.proteinDays.call ? (() => { const t = S.targets(); return [...new Set(st.meals.filter((m) => m.d.slice(0, 7) === S.month()).map((m) => m.d))].filter((d) => S.dayTotals(d).p >= t.p * 0.95).length; })() : 0;
    const prom = [['Treinos de força', S.workoutsMonth(), g.workouts, 'workouts', '#2F54EB'], ['Km corridos', S.kmMonth(), g.km, 'km', '#FF8A7A'], ['Dias na meta de proteína', pd, g.protein, 'protein', '#2FBF71']];
    const weeks = []; for (let w = 7; w >= 0; w--) { const end = S.dayOffset(-7 * w), start = S.dayOffset(-7 * w - 6); let p = 0; ['workouts', 'runs', 'diary', 'matches'].forEach((k) => st[k].forEach((x) => { if (x.d >= start && x.d <= end) p += x.pts || 0; })); weeks.push(Math.round(p)); }
    const wmax = Math.max(10, ...weeks);
    const vs = R.versus();
    const ch = P.challenges || [], board = P.board || [], me = P.uid;
    return `<section class="hero">${V.blobs([[60, 80, 280, 220, '#2F54EB', .4], [240, 160, 200, 200, '#FF8A7A', .35]])}${V.top([V.back('inicio', 'Início'), 'Desafios', ''])}<h1 class="h1">Você contra<br>você.</h1><div style="display:flex;align-items:flex-end;gap:6px;height:90px;margin-top:10px" role="img" aria-label="Pontos por semana nas últimas 8 semanas">${weeks.map((p, i) => `<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;gap:4px;height:100%"><div style="height:${Math.round(p / wmax * 70)}px;background:${i === 7 ? '#2F54EB' : 'rgba(47,84,235,.35)'}"></div><span class="lbl sub" style="text-align:center">${i === 7 ? 'agora' : '−' + (7 - i)}</span></div>`).join('')}</div>${V.lbl('pontos por semana', 'sub')}</section>
    <div class="wrap">
      <section class="sec">${V.sechead('Você vs. você · 4 semanas')}${vs.length ? vs.map((x) => `<div class="row"><div class="grow"><span class="t">${x.label}</span><span class="s">${x.before} → ${x.now}</span></div><b style="color:var(--${x.good ? 'good' : 'bad'})">${x.delta}</b></div>`).join('') : '<p class="empty">Ainda não há 4 semanas de dados para comparar.</p>'}</section>
      <section class="sec" style="gap:14px">${V.sechead('O que você prometeu para este mês', 'ajuste com ±')}${prom.map(([l, v, goal, key, c]) => { const proj = v / dayOfMonth * daysInMonth; return `<div style="display:flex;flex-direction:column;gap:6px"><div style="display:flex;justify-content:space-between;align-items:center"><b>${l}</b><span style="display:flex;align-items:center;gap:6px"><button class="chip" style="height:30px;width:30px;justify-content:center;padding:0" aria-label="Diminuir meta" data-a="goal" data-v="${key}:-1">−</button><span class="sub" style="font-size:14px"><b style="color:var(--ink)">${S.fmt(v, 1)}</b> de ${goal}</span><button class="chip" style="height:30px;width:30px;justify-content:center;padding:0" aria-label="Aumentar meta" data-a="goal" data-v="${key}:1">+</button></span></div><div class="bar t6" style="overflow:visible">${'<i style="width:' + S.clamp(v / goal * 100, 0, 100) + '%;background:' + c + '"></i>'}<i style="left:${S.clamp(proj / goal * 100, 0, 100)}%;width:2px;top:-4px;bottom:-4px;background:var(--ink)"></i></div><span class="sub" style="font-size:12px">No ritmo atual você termina o mês com ${S.fmt(proj, 1)}${proj >= goal ? ' — meta batida.' : '.'}</span></div>`; }).join('')}</section>
      <section class="sec" style="gap:10px">${V.sechead('Desafios com amigos', P.db ? '<button class="link" data-a="ch-new">+ Criar</button>' : '')}
        ${!P.db ? `<p class="empty">${window.PULSE_STANDALONE ? 'Na versão de teste, os desafios com amigos ainda não estão ligados. Compartilhe seu progresso com o botão abaixo.' : (window.PULSE_INDEP ? 'Entre na sua conta (Perfil → Conta e notificações) para criar desafios com amigos.' : 'Os desafios com amigos precisam do app aberto no Claude com sua conta. Enquanto isso, compartilhe seu progresso.')}</p>` : ch.length ? ch.map((c) => { const joined = st.joined.includes(c.id); const metric = { km: 'km', treinos: 'treinos', pontos: 'pontos' }[c.metric] || 'pontos'; const rows = board.filter((b) => (b.joined || []).includes(c.id)).map((b) => ({ id: b.id, v: c.metric === 'km' ? b.km : c.metric === 'treinos' ? b.treinos : b.pontos, color: b.color })).sort((a, b) => b.v - a.v); return `<div style="padding:12px 0;border-bottom:1px solid var(--rule2);display:flex;flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font-size:17px">${e(c.title)}</b><span class="sub" style="font-size:12px">meta ${e(c.goal)} ${metric} · ${c.period === 'semana' ? 'semana' : 'mês'}</span></div>${rows.map((r, i) => `<div style="display:flex;align-items:center;gap:10px;font-size:15px;${r.id === me ? 'font-weight:700' : ''}"><span class="sub" style="width:16px">${i + 1}</span><span class="dot" style="width:24px;height:24px;background:${(D.COLORS.find((x) => x[0] === r.color) || D.COLORS[0])[2]}"></span><span style="flex:1" data-name="${e(r.id)}">${r.id === me ? 'Você' : '…'}</span><b>${S.fmt(r.v, 1)}</b></div>`).join('') || '<span class="sub" style="font-size:13px">Ninguém entrou ainda.</span>'}<button class="btn sm ${joined ? 'ghost' : ''}" data-a="ch-join" data-v="${e(c.id)}">${joined ? 'Sair do desafio' : 'Entrar no desafio'}</button></div>`; }).join('') : '<p class="empty">Nenhum desafio ainda. Crie o primeiro e compartilhe o link do app com seus amigos.</p>'}
        <button class="btn ghost" data-a="share">Copiar meu progresso</button></section>
    </div>
    ${U.chSheet ? `<div class="sheet" data-a="ch-close-bg"><div role="dialog" aria-label="Novo desafio"><span class="lbl">Novo desafio</span><label class="field">Nome<input id="ch-title" data-f="chDraft.title" value="${e((U.chDraft || {}).title || '')}" placeholder="Ex.: 50 km de dezembro"></label><div class="field">Medir por<div class="chips">${[['km', 'Km corridos'], ['treinos', 'Treinos'], ['pontos', 'Pontos']].map(([id, l]) => V.chip(l, 'ch-metric', id, (U.chDraft || {}).metric === id)).join('')}</div></div><div class="field">Período<div class="chips">${[['mes', 'Mês'], ['semana', 'Semana']].map(([id, l]) => V.chip(l, 'ch-period', id, (U.chDraft || {}).period === id)).join('')}</div></div><label class="field">Meta<input type="number" data-f="chDraft.goal" data-num="1" value="${(U.chDraft || {}).goal || 50}"></label><button class="btn" data-a="ch-create">Criar desafio</button><button class="btn ghost" data-a="ch-close">Cancelar</button></div></div>` : ''}`;
  };
  H.goal = (v) => { const [k, d] = v.split(':'); const step = k === 'km' ? 5 : 1; S.state.goals[k] = Math.max(1, S.state.goals[k] + step * +d); S.commit(); };
  H['ch-new'] = () => { U.chSheet = true; U.chDraft = { title: '', metric: 'km', period: 'mes', goal: 50 }; };
  H['ch-close'] = () => { U.chSheet = false; };
  H['ch-close-bg'] = (v, el, ev) => { if (ev.target === el) U.chSheet = false; else return false; };
  H['ch-metric'] = (v) => { U.chDraft.metric = v; };
  H['ch-period'] = (v) => { U.chDraft.period = v; };
  H['ch-create'] = async () => { const d = U.chDraft; if (!d.title.trim()) { window.PApp.toast('Dê um nome ao desafio.'); return; } const P = window.PApp; try { const cid = S.uid(); await P.db.collection('challenges').doc(cid).set({ title: d.title.slice(0, 60), metric: d.metric, period: d.period, goal: +d.goal || 1, by: P.uid, created: Date.now() }); S.state.joined.push(cid); S.commit(); U.chSheet = false; P.toast('Desafio criado. Chame seus amigos!'); } catch (er) { P.toast('Não consegui criar o desafio agora.'); } };
  H['ch-join'] = (id) => { const j = S.state.joined; S.state.joined = j.includes(id) ? j.filter((x) => x !== id) : [...j, id]; S.commit(); };
  H.share = async () => { const st = S.state; const txt = `Meu Pulse esta semana: ${st.workouts.filter((w) => S.inWeek(w.d)).length} treinos, ${S.fmt(st.runs.filter((r) => S.inWeek(r.d)).reduce((a, r) => a + r.km, 0), 1)} km, ${S.ptsWeek()} pontos. Nível ${S.level(st.xp)} · ${S.streak()} dias seguidos.`; try { await navigator.clipboard.writeText(txt); window.PApp.toast('Copiado! Cole onde quiser.'); } catch (er) { window.PApp.toast(txt); } };
})(window.PR, window.PH);

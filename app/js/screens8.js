// Pulse — Início funcional (o que fazer agora primeiro) e Perfil (tudo que é seu, agrupado)
(function () {
  const S = window.PS, V = window.PV, R = window.PR, H = window.PH, D = window.PD, U = V.U;
  const e = V.e;
  const prevInicio = R.inicio;
  const IC = {
    dieta: V.ICON('dieta'), corrida: V.ICON('corrida'),
    agua: 'M12 3.5c3 4 6 7.2 6 10.5a6 6 0 0 1-12 0c0-3.3 3-6.5 6-10.5z',
    seta: 'M9 6l6 6-6 6'
  };
  const svg = (d, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const bar = (label, val, goal, unit, color) => { const p = goal ? Math.min(100, val / goal * 100) : 0; return `<div class="hd-row"><div class="hd-top"><span>${label}</span><span class="hd-v"><b>${S.fmt(val, unit === 'L' ? 1 : 0)}</b> de ${S.fmt(goal, unit === 'L' ? 1 : 0)} ${unit}</span></div>${V.bar(p, color, 't6')}</div>`; };

  const weekStrip = () => {
    const st = S.state, today = S.today(), out = [];
    for (let i = 0; i < 7; i++) { const d = new Date(S.weekKey() + 'T12:00'); d.setDate(d.getDate() + i); const ds = d.toISOString().slice(0, 10); const did = st.workouts.some((w) => w.d === ds) || st.runs.some((r) => r.d === ds); out.push({ ds, n: d.getDate(), w: ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'][i], did, today: ds === today, fut: ds > today }); }
    return `<div class="wkstrip" role="list" aria-label="Sua semana">${out.map((d) => `<div role="listitem" class="wkd${d.today ? ' on' : ''}${d.fut ? ' fut' : ''}" aria-label="${d.w} ${d.n}${d.did ? ', treinou' : d.today ? ', hoje' : ''}">${V.mascot({ mood: d.did ? 'happy' : d.today ? 'idle' : d.fut ? 'idle' : 'tired', size: 28 })}<b>${d.n}</b><span>${d.today ? 'hoje' : d.w}</span></div>`).join('')}</div>`;
  };

  // ---------------- INÍCIO ----------------
  R.inicio = () => {
    const st = S.state;
    if (!st.profile) return prevInicio();
    const lvl = S.level(st.xp), t = S.targets(), today = S.today(), dt = S.dayTotals(today), water = S.waterDay ? S.waterDay() : 0;
    const wk = st.workouts.filter((w) => S.inWeek(w.d)).length, per = S.plannedPerWeek();
    const first = (st.profile.name || '').split(' ')[0];
    const L = st.live, key = L ? L.ses : S.nextSession(), list = (st.plan.sessions[key] || []);
    const mins = Math.round(list.reduce((a, x) => a + x.sets * 2.3, 0) / 5) * 5;
    const done = L ? list.filter((x) => (L.sets[x.id] || []).length >= x.sets).length : 0;
    const avisos = S.avisos().slice(0, 2), nAv = S.avisos().length;
    const leadInk = wk >= per ? `Semana cumprida: ${wk} de ${per} treinos.` : `${wk} de ${per} treinos nesta semana.`;
    const leadMut = L ? 'Seu treino está em andamento.' : list.length ? `Hoje é dia de Treino ${e(key)}.` : 'Monte seu treino para começar.';
    const main = list.length ? `<section class="next" aria-label="${L ? 'Treino em andamento' : 'Próximo treino'}">
        <span class="lbl">${L ? 'Treino em andamento' : 'Próximo treino'}</span>
        <h2>Treino ${e(key)}</h2>
        <p>${L ? `${done} de ${list.length} exercícios feitos` : `${list.length} exercícios · cerca de ${mins} min`}</p>
        <div class="next-ex">${list.slice(0, 3).map((x) => `<span>${e(D.EX[x.id].name)}</span>`).join('')}${list.length > 3 ? `<span>+${list.length - 3}</span>` : ''}</div>
        ${L ? '<a class="btn next-go" href="#sessao">Continuar treino</a>' : `<button class="btn next-go" data-a="home-start" data-v="${e(key)}">Começar treino</button>`}
      </section>` : `<section class="next"><span class="lbl">Treino</span><h2>Monte seu treino</h2><p>Escolha um plano pronto ou crie o seu.</p><a class="btn next-go" href="#treino">Montar treino</a></section>`;
    const tiles = `<div class="tiles">
        <a class="tile" href="#refeicao">${svg(IC.dieta)}<b>Refeição</b><span>Registrar</span></a>
        <button class="tile" data-a="water" data-v="250">${svg(IC.agua)}<b>Água</b><span>+250 ml</span></button>
        <a class="tile" href="#corrida">${svg(IC.corrida)}<b>Corrida</b><span>Começar</span></a>
      </div>`;
    const diet = `<a class="hd" href="#dieta"><div class="hd-h"><span class="lbl">Dieta de hoje</span><span class="hd-link">Ver dieta ${svg(IC.seta, 'ic-s')}</span></div>
        ${bar('Calorias', Math.round(dt.kcal), t.kcal, 'kcal', '#FF8A7A')}${bar('Proteína', Math.round(dt.p), t.p, 'g', '#2F54EB')}${bar('Água', water / 1000, t.water / 1000, 'L', '#8FA6FF')}</a>`;
    const av = avisos.length ? `<section class="sec home-av">${V.sechead('Avisos', nAv > 2 ? `<a class="link" href="#avisos">Ver todos (${nAv})</a>` : '')}${avisos.map((a) => `<a class="row" href="#${a.r}">${V.mascot({ mood: a.mood, size: 36 })}<div class="grow"><span class="t">${e(a.t)}</span><span class="s">${e(a.b)}</span></div>${svg(IC.seta, 'ic-s sub')}</a>`).join('')}</section>` : '';
    let html = `<section class="hero home2">${V.blobs([[-80, 10, 320, 260, '#2F54EB', .55], [230, 120, 200, 200, '#FF8A7A', .35]])}
        ${V.top([window.PULSE_STANDALONE ? 'Pulse · teste' : 'Pulse', V.weekday() + ' ' + V.dm(today), 'Nível ' + lvl])}
        <div class="home-hi"><div><h1 class="h1">${V.greet()}${first ? ',<br>' + e(first) : ''}.</h1><p class="lead hero-lead">${`<b>${leadInk}</b> <span>${leadMut}</span>`}</p></div><a href="#mascote" class="home-m" aria-label="Seu personagem">${V.mascot({ mood: wk >= per ? 'happy' : 'idle', size: 96 })}</a></div>
        ${weekStrip()}
      </section>
      <div class="wrap home">${main}${tiles}${diet}${R.stepsCard ? R.stepsCard() : ''}${av}</div>`;
    if (!st.tourDone && R.tour) html += R.tour();
    return html;
  };
  H['pal-set'] = (v) => { if (!window.PPAL) return false; window.PPAL.set(v); window.PApp.render(); window.PApp.toast(v === 'orig' ? 'Cores originais' : 'Paleta Riso ativada', 'happy'); return false; };
  H['home-start'] = (k) => { H['live-start'](k); location.hash = 'sessao'; return false; };

  // ---------------- PERFIL ----------------
  R.eu = () => {
    const st = S.state;
    if (!st.profile) return prevInicio();
    const lvl = S.level(st.xp), stg = S.stage(lvl), streak = S.streak();
    const next = D.STAGES.find((s) => s[2] > lvl), need = next ? S.xpFor(next[2]) : null;
    const mon = S.month(), kmM = st.runs.filter((r) => S.month(r.d) === mon).reduce((a, r) => a + r.km, 0), wkM = st.workouts.filter((w) => S.month(w.d) === mon).length;
    const wk = st.workouts.filter((w) => S.inWeek(w.d)).length, per = S.plannedPerWeek(), t = S.targets();
    const dietDays = [...new Set(st.meals.filter((m) => S.inWeek(m.d)).map((m) => m.d))];
    const diet = dietDays.length ? Math.round(dietDays.reduce((a, d) => { const x = S.dayTotals(d); return a + Math.min(1, x.p / t.p) * 0.6 + Math.min(1, 1 - Math.abs(x.kcal - t.kcal) / t.kcal) * 0.4; }, 0) / dietDays.length * 100) : 0;
    const kmW = st.runs.filter((r) => S.inWeek(r.d)).reduce((a, r) => a + r.km, 0), kmGoal = st.goals.km / 4.3;
    const vs = R.versus ? R.versus() : [];
    const charName = st.mascot.name || 'Pulso';
    const rows = [
      ['perfil', 'Meus dados e metas', `${st.profile.h ? S.fmt(st.profile.h / 100, 2) + ' m · ' : ''}${st.profile.w ? st.profile.w + ' kg · ' : ''}objetivo: ${e(st.profile.goal || '—')}`],
      ['mascote', 'Personagem e cores', `${e(charName)} · estágio ${stg[1]}`],
      ['evolucao', 'Evolução', next ? `Próximo estágio: ${next[1]}` : 'Estágio máximo'],
      ['corpo', 'Corpo e descanso', 'Fadiga por músculo e recuperação'],
      ['historico', 'Histórico', 'Editar ou apagar registros'],
      ['avisos', 'Avisos', `${S.avisos().length} para hoje`],
      R.conta ? ['conta', 'Conta e notificações', 'Login, sincronização e lembretes'] : null,
      ['diagnostico', 'Diagnóstico e backup', 'Exportar, importar e testar recursos']
    ].filter(Boolean);
    return `<section class="hero eu-hero">${V.blobs([[-60, 0, 300, 260, '#2F54EB', .5], [220, 90, 200, 200, '#FF8A7A', .3]])}
        ${V.top(['Perfil', 'Nível ' + lvl, stg[1]])}
        <div class="eu-id"><a href="#mascote" aria-label="Trocar personagem">${V.mascot({ mood: 'happy', size: 120 })}</a><div><h1 class="h1">${e((st.profile.name || 'Você').split(' ')[0])}.</h1><p class="sub2">${S.fmt(st.xp)} XP · ${streak} dia${streak === 1 ? '' : 's'} seguido${streak === 1 ? '' : 's'}</p></div></div>
        ${need ? `<div class="eu-xp"><div class="hd-top"><span>Próxima evolução: <b>${next[1]}</b></span><span class="hd-v">${S.fmt(st.xp)} / ${S.fmt(need)} XP</span></div>${V.bar(st.xp / need * 100, 'linear-gradient(to right,#2F54EB,#FF8A7A)', 't6')}</div>` : ''}
      </section>
      <div class="wrap eu">
        <div class="eu-stats">${[[streak, 'dias seguidos'], [S.fmt(st.xp), 'XP total'], [wkM, 'treinos no mês'], [S.fmt(kmM, 1), 'km no mês']].map(([n, l]) => `<div><span class="num">${n}</span><span>${l}</span></div>`).join('')}</div>
        <section class="sec">${V.sechead('Sua semana', 'seg–dom')}<div class="grid3 pillars">${[['Treino', Math.round(wk / per * 100), `${wk} de ${per}`, '#2F54EB', 'treino'], ['Dieta', diet, dietDays.length ? `${dietDays.length} dias` : 'sem registros', '#FF8A7A', 'dieta'], ['Corrida', Math.round(kmW / kmGoal * 100), `${S.fmt(kmW, 1)} de ${S.fmt(kmGoal, 1)} km`, '#8FA6FF', 'corrida']].map(([l, p, d, c, r]) => `<a href="#${r}"><span class="num">${S.clamp(p, 0, 999)}%</span>${V.bar(p, c)}<b>${l}</b><span class="sub">${d}</span></a>`).join('')}</div></section>
        <section class="sec">${V.sechead('Você vs. você', '4 semanas')}${vs.length ? vs.map((x) => `<div class="row"><div class="grow"><span class="t">${x.label}</span><span class="s">${x.before} → ${x.now}</span></div><b style="color:var(--${x.good ? 'good' : 'bad'})">${x.delta}</b></div>`).join('') : '<p class="empty">Registre por algumas semanas e eu comparo você com você mesmo.</p>'}
          <a class="row" href="#desafios"><div class="grow"><span class="t">Desafios e metas</span><span class="s">${st.joined.length ? st.joined.length + ' desafio(s) com amigos' : 'Crie um desafio e chame seus amigos'}</span></div>${svg(IC.seta, 'ic-s sub')}</a></section>
        <section class="sec">${V.sechead('Cores')}<div class="card"><p style="margin:0 0 10px;font-size:14px" class="sub">Riso imita impressão em risografia: tinta com grão e o cobalto levemente fora do registro.</p>${V.seg([['riso', 'Riso'], ['orig', 'Original']], 'pal-set', window.PPAL ? window.PPAL.mode() : 'orig')}<div class="palrow" aria-hidden="true">${(window.PPAL && window.PPAL.riso() ? ['#D8DB0B', '#2A87B8', '#162DE6', '#1A1A1A'] : ['#FF8A7A', '#8FA6FF', '#2F54EB', '#131316']).map((c) => `<i style="background:${c}"></i>`).join('')}</div></div></section>
        <section class="sec">${V.sechead('Ajustes')}${rows.map(([r, tt, ss]) => `<a class="row" href="#${r}"><div class="grow"><span class="t">${tt}</span><span class="s">${ss}</span></div>${svg(IC.seta, 'ic-s sub')}</a>`).join('')}</section>
      </div>`;
  };
})();

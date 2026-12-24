// Pulse — Início em capítulos, com o Pulso como narrador (padrão: branco, mascote guia, capítulos)
(function () {
  const S = window.PS, V = window.PV, R = window.PR, H = window.PH, D = window.PD, U = V.U;
  const e = V.e, P = () => window.PApp;
  const prev = R.inicio;
  const DOW = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  const att = (s) => e(String(s)).replace(/"/g, '&quot;');

  // capítulo: pílula numerada + nome, frase escura com complemento cinza
  const chap = (n, id, name, say, act, body, lead) => `<section class="chap" id="ch-${id}" data-chap="${id}" data-n="${n}" data-name="${att(name)}" data-say="${att(say.t)}" data-mood="${say.m}" data-act="${act ? att(act[0]) : ''}" data-act-l="${act ? att(act[1]) : ''}">
    <h2 class="chap-h"><span class="chap-n">${n}</span><span>${name}</span></h2>
    ${lead ? `<p class="lead">${lead}</p>` : ''}${body}</section>`;
  const lead = (ink, muted) => `<b>${ink}</b> <span>${muted}</span>`;

  const weekDays = () => {
    const st = S.state, out = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(S.weekKey() + 'T12:00'); d.setDate(d.getDate() + i);
      const ds = d.toISOString().slice(0, 10), today = S.today();
      const ws = st.workouts.filter((w) => w.d === ds), rs = st.runs.filter((r) => r.d === ds), ms = st.meals.filter((m) => m.d === ds);
      const dy = (st.diary || []).filter((x) => x.d === ds);
      const kcal = ms.length ? Math.round(S.dayTotals(ds).kcal) : 0;
      const items = [];
      ws.forEach((w) => items.push(['treino', `Treino ${e(w.ses || '')}`.trim(), `${w.min ? w.min + ' min · ' : ''}${w.pts || 0} pontos`]));
      rs.forEach((r) => items.push(['corrida', `${S.fmt(r.km, 1)} km`, `${S.hhmm(r.sec)} · ${S.pace(r.sec, r.km)} /km`]));
      dy.forEach((x) => items.push(['esporte', e((D.SPORTS[x.sport] || {}).name || 'Esporte'), x.min ? x.min + ' min' : 'treino registrado']));
      if (ms.length) items.push(['dieta', `${S.fmt(kcal)} kcal`, `${ms.length} refeiç${ms.length > 1 ? 'ões' : 'ão'} registrada${ms.length > 1 ? 's' : ''}`]);
      out.push({ ds, i, name: DOW[d.getDay()], short: ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'][i], items, today: ds === today, future: ds > today, trained: ws.length > 0, ran: rs.length > 0 });
    }
    return out;
  };

  const dialSVG = (days) => {
    // arco: marcas por dentro, dias por fora; o dia ativo fica sob o ponteiro
    const cx = 170, cy = 196, r = 138, step = 24, ticks = [], labels = [];
    for (let k = 0; k <= 6 * 4; k++) {
      const deg = k * step / 4, a = deg * Math.PI / 180, major = k % 4 === 0;
      const r1 = r - (major ? 14 : 7);
      ticks.push(`<line x1="${(cx + Math.sin(a) * r1).toFixed(1)}" y1="${(cy - Math.cos(a) * r1).toFixed(1)}" x2="${(cx + Math.sin(a) * r).toFixed(1)}" y2="${(cy - Math.cos(a) * r).toFixed(1)}" stroke="currentColor" stroke-width="${major ? 2 : 1}" opacity="${major ? .5 : .22}"/>`);
      if (major) {
        const d = days[k / 4], fill = d.trained ? '#2F54EB' : d.ran ? '#FF8A7A' : 'none';
        const lx = cx + Math.sin(a) * (r + 22), ly = cy - Math.cos(a) * (r + 22);
        labels.push(`<g class="dl" data-a="${deg}" transform="translate(${lx.toFixed(1)} ${ly.toFixed(1)}) rotate(${deg})"><circle r="13" fill="${fill === 'none' ? 'var(--bg)' : fill}" stroke="${fill === 'none' ? 'currentColor' : fill}" stroke-opacity="${fill === 'none' ? .28 : 1}" ${d.future ? 'stroke-dasharray="3 3"' : ''}/><text y="4.5" text-anchor="middle" font-size="12" font-weight="700" fill="${fill === 'none' ? 'currentColor' : '#fff'}">${d.short}</text></g>`);
      }
    }
    return `<svg class="dial-svg" viewBox="0 0 340 206" aria-hidden="true"><path d="M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="currentColor" stroke-opacity=".1"/><g class="dial-rot" style="transform-origin:${cx}px ${cy}px">${ticks.join('')}${labels.join('')}</g><path d="M170 18 l-6 -9 h12 z" fill="#2F54EB"/></svg>`;
  };

  R.inicio = () => {
    const st = S.state;
    if (!st.profile) return prev();
    const lvl = S.level(st.xp), streak = S.streak(), msg = R.pulsoMsg(), t = S.targets();
    const wk = st.workouts.filter((w) => S.inWeek(w.d)).length, per = S.plannedPerWeek();
    const dietDays = [...new Set(st.meals.filter((m) => S.inWeek(m.d)).map((m) => m.d))];
    const diet = dietDays.length ? Math.round(dietDays.reduce((a, d) => { const x = S.dayTotals(d); return a + Math.min(1, x.p / t.p) * 0.6 + Math.min(1, 1 - Math.abs(x.kcal - t.kcal) / t.kcal) * 0.4; }, 0) / dietDays.length * 100) : 0;
    const kmW = st.runs.filter((r) => S.inWeek(r.d)).reduce((a, r) => a + r.km, 0), kmGoal = st.goals.km / 4.3;
    const mon = S.month(), kmM = st.runs.filter((r) => S.month(r.d) === mon).reduce((a, r) => a + r.km, 0), wkM = st.workouts.filter((w) => S.month(w.d) === mon).length;
    const today = S.today(), kcalT = Math.round(S.dayTotals(today).kcal), water = S.waterDay ? S.waterDay() : 0;
    const avisos = S.avisos(), vs = R.versus(), days = weekDays(), left = Math.max(0, per - wk);
    const first = (st.profile.name || '').split(' ')[0];

    // ---------- herói ----------
    const heroInk = wk >= per ? `Semana cumprida: ${wk} de ${per} treinos.` : `Você fez ${wk} de ${per} treino${per > 1 ? 's' : ''}.`;
    const heroMuted = left ? `Falta${left > 1 ? 'm' : ''} ${left} até domingo, e hoje você registrou ${S.fmt(kcalT)} de ${S.fmt(t.kcal)} kcal.` : `Agora é manter a dieta e dormir bem. Hoje: ${S.fmt(kcalT)} de ${S.fmt(t.kcal)} kcal.`;
    const stats = [[streak, `dia${streak === 1 ? '' : 's'} seguido${streak === 1 ? '' : 's'}`], [S.fmt(st.xp), `XP · nível ${lvl}`], [S.fmt(kmM, 1), 'km no mês'], [wkM, `treino${wkM === 1 ? '' : 's'} no mês`]];
    const hero = `<section class="hero home-hero">${V.blobs([[-70, 40, 320, 280, '#2F54EB', .5], [230, 220, 200, 200, '#FF8A7A', .45]])}
      ${V.top([window.PULSE_STANDALONE ? 'Pulse · teste' : 'Pulse', V.weekday() + ' ' + V.dm(today), 'Nível ' + lvl])}
      <a href="#mascote" class="home-mascot" id="home-mascot" aria-label="Seu Pulso: ver o mascote">${V.mascot({ mood: msg.mood, size: 150 })}</a>
      <h1 class="h1 home-h1">${V.greet()}${first ? ', ' + e(first) : ''}.</h1>
      <p class="lead hero-lead">${lead(heroInk, heroMuted)}</p>
      <div class="home-cta"><a class="btn" href="#sessao">Treinar agora</a><a class="btn ghost" href="#refeicao">Registrar refeição</a></div>
      <dl class="stats">${stats.map(([n, l]) => `<div><dt>${l}</dt><dd class="num">${n}</dd></div>`).join('')}</dl>
    </section>`;

    // ---------- 01 Hoje ----------
    const av = avisos.slice(0, 3).map((a) => `<a class="row" href="#${a.r}">${V.mascot({ mood: a.mood, size: 40 })}<div class="grow"><span class="t">${e(a.t)}</span><span class="s">${e(a.b)}</span></div><span class="sub" aria-hidden="true">›</span></a>`).join('');
    const hojeBody = `<div class="sec">${av || '<p class="empty">Nada pendente para hoje.</p>'}${avisos.length > 3 ? `<a class="link" href="#avisos">Ver os ${avisos.length} avisos</a>` : ''}</div>
      ${R.stepsCard ? R.stepsCard() : ''}
      <div class="quick"><a class="chip" href="#corrida">Correr</a><button class="chip" data-a="water" data-v="250">+250 ml de água</button><a class="chip" href="#esportes">Esporte</a><a class="chip" href="#corpo">Corpo e descanso</a></div>`;
    const sayHoje = avisos.length ? { t: avisos.length > 1 ? `Separei ${avisos.length} coisas pra hoje. Comece por “${avisos[0].t}”.` : `Só uma coisa pra hoje: “${avisos[0].t}”.`, m: avisos[0].mood || 'think' } : { t: 'Hoje está tudo em dia. Quer aproveitar e beber um copo de água?', m: 'happy' };
    const c1 = chap('01', 'hoje', 'Hoje', sayHoje, avisos.length ? ['#' + avisos[0].r, 'Resolver agora'] : null, hojeBody,
      lead(avisos.length ? `${avisos.length} aviso${avisos.length > 1 ? 's' : ''} para hoje.` : 'Nada pendente.', `Água: ${S.fmt(water / 1000, 1)} de ${S.fmt(t.water / 1000, 1)} L.`));

    // ---------- 02 Semana (dial) ----------
    const tIdx = Math.max(0, days.findIndex((d) => d.today));
    const panels = days.map((d) => `<div class="dial-day" data-i="${d.i}" ${d.i === tIdx ? '' : 'hidden'}><p class="dial-name">${d.name}${d.today ? ' · hoje' : ''}</p>${d.items.length ? `<ul>${d.items.map(([k, a, b]) => `<li><i class="dot" style="background:${k === 'treino' ? '#2F54EB' : k === 'corrida' ? '#FF8A7A' : k === 'dieta' ? 'var(--good)' : '#8FA6FF'}"></i><b>${a}</b><span>${b}</span></li>`).join('')}</ul>` : `<p class="dial-empty">${d.future ? 'Ainda não chegou.' : d.today ? 'Nada registrado ainda hoje.' : 'Dia de descanso.'}</p>`}</div>`).join('');
    const pillars = [['Treino', Math.round(wk / per * 100), `${wk} de ${per} sessões`, '#2F54EB', 'treino'], ['Dieta', diet, dietDays.length ? `${dietDays.length} dias registrados` : 'sem registros', '#FF8A7A', 'dieta'], ['Corrida', Math.round(kmW / kmGoal * 100), `${S.fmt(kmW, 1)} de ${S.fmt(kmGoal, 1)} km`, '#8FA6FF', 'corrida']];
    const semBody = `<div class="dial-wrap" data-today="${tIdx}"><div class="dial-stick">${dialSVG(days)}<div class="dial-center" aria-live="polite">${panels}</div>
      <div class="dial-days" role="group" aria-label="Dia da semana">${days.map((d) => `<button type="button" data-day="${d.i}" aria-pressed="${d.i === tIdx}" aria-label="${d.name}">${d.short}</button>`).join('')}</div></div></div>
      <div class="grid3 pillars">${pillars.map(([l, p, d, c, r]) => `<a href="#${r}"><span class="num">${S.clamp(p, 0, 999)}%</span>${V.bar(p, c)}<b>${l}</b><span class="sub">${d}</span></a>`).join('')}</div>`;
    const saySem = wk >= per ? { t: 'Você cumpriu o que prometeu nesta semana. Gira o dial e vê dia por dia.', m: 'jump' } : { t: `Faltam ${left} treino${left > 1 ? 's' : ''}. Rola devagar que eu te mostro cada dia da semana.`, m: 'idle' };
    const c2 = chap('02', 'semana', 'Semana', saySem, left ? ['#sessao', 'Treinar agora'] : ['#historico', 'Ver histórico'], semBody,
      lead(`${wk} de ${per} treinos e ${S.fmt(kmW, 1)} km.`, `Dieta em ${diet}% da meta nos dias registrados.`));

    // ---------- 03 Você vs. você ----------
    const sent = vs.length ? vs.slice(0, 2).map((x, i) => `${i ? 'e ' : ''}${i ? x.label.charAt(0).toLowerCase() + x.label.slice(1) : x.label} foi de ${x.before} para ${x.now} (${x.delta})`).join(', ') + ' em quatro semanas.' : 'Registre treinos, corridas e refeições por algumas semanas e eu comparo você com você mesmo.';
    const words = sent.split(' ').map((w, i) => `<span style="--i:${i}">${e(w)}</span>`).join(' ');
    const vsBody = `<p class="reveal" aria-label="${att(sent)}"><span aria-hidden="true">${words}</span></p>
      ${vs.map((x) => `<div class="row"><div class="grow"><span class="t">${x.label}</span><span class="s">${x.before} → ${x.now}</span></div><b style="color:var(--${x.good ? 'good' : 'bad'})">${x.delta}</b></div>`).join('')}`;
    const good = vs.filter((x) => x.good).length;
    const sayVs = vs.length ? { t: good === vs.length ? 'Você está melhor que você de um mês atrás em tudo que eu medi. Isso é raro.' : `Você melhorou em ${good} de ${vs.length} medidas. Quer criar um desafio pra puxar o resto?`, m: good === vs.length ? 'happy' : 'think' } : { t: 'Ainda não tenho histórico para comparar. Em algumas semanas eu te mostro a diferença.', m: 'think' };
    const c3 = chap('03', 'vs', 'Você vs. você', sayVs, ['#desafios', 'Ver desafios'], vsBody, '');

    // ---------- 04 Desafios ----------
    const j = st.joined.length;
    const desBody = `<a href="#desafios" class="row"><div class="grow"><span class="t">Desafios e metas</span><span class="s">${j ? j + ' desafio(s) com amigos' : 'Crie um desafio e chame seus amigos'}</span></div><span class="sub" aria-hidden="true">›</span></a>
      <a href="#evolucao" class="row"><div class="grow"><span class="t">Evolução do Pulso</span><span class="s">Nível ${lvl} · ${S.fmt(st.xp)} XP</span></div><span class="sub" aria-hidden="true">›</span></a>`;
    const c4 = chap('04', 'desafios', 'Desafios', j ? { t: `Você está em ${j} desafio${j > 1 ? 's' : ''}. Bora ver quem está na frente?`, m: 'jump' } : { t: 'Competir com amigos faz você treinar mais. Eu cuido do placar.', m: 'happy' }, ['#desafios', j ? 'Ver placar' : 'Criar desafio'], desBody,
      lead(j ? `${j} desafio${j > 1 ? 's' : ''} em andamento.` : 'Nenhum desafio ainda.', 'Você contra você e contra seus amigos.'));

    // ---------- fecho: quatro cartões ----------
    const di = st.diary || [], mt = st.matches || [];
    const cards = [
      ['treino', 'Treino', `${st.workouts.length} treino${st.workouts.length === 1 ? '' : 's'} · ${per}× por semana`, 'Monte, analise e registre série por série.', ['Especialistas', 'Famosos', 'Histórico'], [[-30, -20, 160, 140, '#2F54EB', .7], [120, 30, 110, 110, '#8FA6FF', .6]]],
      ['dieta', 'Dieta', `${st.meals.length} refeiç${st.meals.length === 1 ? 'ão' : 'ões'} registrada${st.meals.length === 1 ? '' : 's'}`, 'Foto, descrição ou busca. Eu somo tudo.', ['Foto', 'Água', 'Cardápio'], [[-20, -30, 150, 150, '#FF8A7A', .75], [130, 20, 110, 110, '#2F54EB', .35]]],
      ['corrida', 'Corrida', `${st.runs.length} corrida${st.runs.length === 1 ? '' : 's'} · ${S.fmt(st.runs.reduce((a, r) => a + r.km, 0), 1)} km`, 'GPS, plano por objetivo e seu fantasma.', ['GPS', 'Plano', 'Strava'], [[-30, -10, 150, 140, '#8FA6FF', .7], [110, -20, 130, 130, '#FF8A7A', .5]]],
      ['esportes', 'Esportes', `${di.length} treino${di.length === 1 ? '' : 's'} · ${mt.length} partida${mt.length === 1 ? '' : 's'}`, 'Técnica, situações de jogo e diário.', ['Tênis de mesa', 'Vôlei', 'Tênis'], [[-20, -20, 140, 140, '#0AB4E6', .45], [120, 10, 120, 120, '#2F54EB', .45]]]
    ];
    const fecho = `<section class="explore" aria-label="Explorar o Pulse"><h2 class="chap-h"><span class="chap-n">05</span><span>Explorar</span></h2><div class="cards">${cards.map(([r, n, c, f, chips, bl]) => `<a class="xcard" href="#${r}"><div class="xcov" aria-hidden="true">${V.blobs(bl)}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${V.ICON(r)}"/></svg></div><span class="xc">${c}</span><b>${n}</b><span class="xf">${f}</span><span class="xchips">${chips.map((x) => `<i>${x}</i>`).join('')}</span></a>`).join('')}</div></section>`;

    let html = `${hero}<div class="wrap home-wrap">${c1}${c2}${c3}${c4}${fecho}</div>`;
    if (!st.tourDone && R.tour) html += R.tour();
    return html;
  };

  // ---------- escolha do personagem (6 personagens 3D) ----------
  const prevMascote = R.mascote;
  const charList = () => window.PM.chars();
  R.mascote = () => {
    const st = S.state, cur = window.PM.chars().some(([id]) => id === st.mascot.char) ? st.mascot.char : 'gota';
    let html = prevMascote();
    const parts = html.split('<section class="sec" style="gap:10px">');
    const keep = parts.filter((p, i) => i === 0 || !/data-a="ma-color"|data-a="ma-acc"|V\.mascot|Humores do Pulso|>Humores</.test(p) && !/Humores do Pulso/.test(p));
    html = keep.join('<section class="sec" style="gap:10px">');
    const pick = `<section class="sec" style="gap:10px">${V.sechead('Personagem', 'escolha o seu')}<div class="chars" role="radiogroup" aria-label="Personagem">${charList().map(([id, name]) => `<button type="button" role="radio" aria-checked="${cur === id}" data-a="ma-char" data-v="${id}">${V.mascot({ char: id, mood: 'idle', size: 50 })}<b>${name}</b></button>`).join('')}</div></section>
      <section class="sec" style="gap:10px">${V.sechead('Humores', 'os olhos contam tudo')}<div class="grid3 moods">${window.PM.moods().map(([m, l, k]) => `<div>${V.mascot({ mood: k, size: 72 })}<span class="sub">${l}</span></div>`).join('')}</div></section>`;
    const at = html.indexOf('<p class="note" style="font-size:12px">');
    return at > 0 ? html.slice(0, at) + pick + html.slice(at) : html + pick;
  };
  H['ma-char'] = (v) => {
    const m = S.state.mascot, names = Object.fromEntries(charList());
    if (!names[v]) return false;
    const old = names[m.char] || 'Pulso';
    if (!m.name || m.name === old || m.name === 'Pulso') m.name = names[v];
    m.char = v; S.commit(); window.PM.preload(v);
  };
})();

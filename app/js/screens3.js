// Pulse — telas: esportes, tênis de mesa, técnica, jogo, raquete, diário, partida, corpo, mascote
window.PR = window.PR || {}; window.PH = window.PH || {};
(function (R, H) {
  const S = window.PS, D = window.PD, V = window.PV, U = window.PV.U, e = V.e;

  // ---------------- ESPORTES ----------------
  R.esportes = () => {
    const sp = U.sport, cur = D.SPORTS[sp], lv = S.state.sports[sp] || 0;
    const b = cur.ball;
    return `<section class="hero" style="min-height:400px">${V.blobs([])}
      <svg aria-hidden="true" viewBox="0 0 200 200" style="position:absolute;right:-30px;top:110px;width:210px;height:210px"><defs><radialGradient id="eb" cx=".36" cy=".38" r=".7"><stop offset="0" stop-color="${b[0]}"/><stop offset=".38" stop-color="${b[1]}"/><stop offset=".7" stop-color="${b[2]}"/><stop offset="1" stop-color="${b[3]}"/></radialGradient><filter id="eg"><feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="9" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.4 0 0 0 -0.55" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in" result="s"/><feComponentTransfer in="SourceGraphic" result="o"><feFuncA type="linear" slope=".55"/></feComponentTransfer><feMerge><feMergeNode in="o"/><feMergeNode in="s"/></feMerge></filter></defs><circle cx="100" cy="100" r="92" fill="url(#eb)" filter="url(#eg)"/></svg>
      ${V.top(['Esportes', sp === 'tt' ? (S.state.sports.grip === 'cln' ? 'Classineta' : S.state.sports.grip === 'can' ? 'Caneta' : 'Clássica') : cur.name, D.LEVELS[lv]])}<h1 class="h1" style="max-width:230px">${cur.name}.</h1>
      <div style="position:absolute;left:16px;right:16px;bottom:16px">${V.seg([['tt', 'Tênis de mesa'], ['volei', 'Vôlei'], ['tenis', 'Tênis']], 'sp-tab', sp)}</div></section>
    <div class="wrap">
      <section class="sec" style="gap:12px">${V.sechead('Seu nível', 'toque para mudar')}<div class="grid4">${D.LEVELS.map((l, i) => `<button style="border:0;background:none;padding:0;display:flex;flex-direction:column;gap:8px;text-align:left" aria-pressed="${i === lv}" data-a="sp-level" data-v="${i}"><span style="height:6px;background:${i <= lv ? '#2F54EB' : 'var(--track)'}"></span><span style="font-size:12px;font-weight:${i === lv ? 700 : 500};color:${i === lv ? 'var(--ink)' : 'var(--sub)'}">${l}</span></button>`).join('')}</div>
        ${sp === 'tt' ? `<a class="btn" href="#tenis">Abrir seu treino de tênis de mesa</a>` : `<a class="btn" href="#diario">Registrar treino de ${cur.name.toLowerCase()}</a>`}</section>
      <section class="sec" style="gap:20px">${V.sechead('Referências por estilo de jogo')}${cur.vars.map(([k, note, ath]) => `<div><div style="display:flex;justify-content:space-between;align-items:baseline;padding-bottom:4px"><b style="font-size:20px;letter-spacing:-.02em">${k}</b>${V.lbl(note, 'sub')}</div>${ath.map((a) => `<div style="display:grid;grid-template-columns:40px 1fr;gap:2px 10px;padding:10px 0;border-top:1px solid var(--rule2)">${V.lbl(a.c, 'cob')}<b>${a.n}</b><span></span><span class="sub" style="font-size:12px">${a.s}</span></div>`).join('')}</div>`).join('')}</section>
    </div>`;
  };
  H['sp-tab'] = (v) => { U.sport = v; };
  H['sp-level'] = (v) => { S.state.sports[U.sport] = +v; S.commit(); };

  // ---------------- TÊNIS DE MESA ----------------
  R.tenis = () => {
    const st = S.state, lv = st.sports.tt || 0, grip = st.sports.grip;
    const chat = st.chat.slice(-12);
    const rk = st.racket, fh = D.RUBBERS[rk.fh], bh = D.RUBBERS[rk.bh];
    return `<section class="hero">${V.blobs([[180, 60, 260, 240, '#0AB4E6', .3], [-40, 200, 200, 200, '#2F54EB', .3]])}${V.top([V.back('esportes', 'Esportes'), 'Tênis de mesa', D.LEVELS[lv]])}<h1 class="h1">Seu tênis<br>de mesa.</h1>
      <div style="margin-top:12px">${V.seg([['cls', 'Clássica'], ['can', 'Caneta'], ['cln', 'Classineta']], 'tt-grip', grip)}</div>
      <div class="grid2" style="margin-top:12px"><a class="btn glass" data-glass-interactive href="#diario">Como foi o treino</a><a class="btn glass" data-glass-interactive href="#partida">Montar partida</a></div></section>
    <div class="wrap">
      <section class="sec" style="gap:10px">${V.sechead('O que está dando errado?', 'devolutiva do Pulso')}
        <div class="chat">${chat.length ? chat.map((m) => `<div class="bub ${m.r === 'me' ? 'me' : 'ai'}">${e(m.t)}</div>`).join('') : '<p class="empty">Conte o que aconteceu no treino ou no jogo — por exemplo: “meu topspin de backhand contra corte vai na rede”. Eu respondo com o ajuste e o exercício.</p>'}${U.chatBusy ? '<div class="bub ai">Pensando…</div>' : ''}</div>
        <div class="chips">${['Saque', 'Recepção', 'Topspin', 'Bloqueio', 'Deslocamento'].map((x) => V.chip(x, 'tt-topic', x, false)).join('')}</div>
        <div style="display:flex;gap:8px"><label class="sr" for="tt-msg">Descreva o problema</label><input id="tt-msg" class="input" style="flex:1" data-f="ttMsg" value="${e(U.ttMsg || '')}" placeholder="Conte o que aconteceu…"><button class="btn sm" data-a="tt-send" ${U.chatBusy ? 'disabled' : ''}>Enviar</button></div>
        <div style="display:flex;gap:12px">${chat.length ? '<button class="link" data-a="tt-clear">Limpar conversa</button>' : ''}<a class="link" href="#tecnica">Ver o movimento certo →</a></div></section>
      <section class="sec">${V.sechead('Treino desta semana', D.LEVELS[lv])}${D.DRILLS[lv].map(([tag, t, s]) => `<div class="row"><span class="pill" style="min-width:42px;text-align:center">${tag}</span><div class="grow"><span class="t">${t}</span><span class="s">${s}</span></div></div>`).join('')}</section>
      <a class="row" href="#jogo" style="border-top:1px solid var(--rule)"><div class="grow"><span class="t">Situações reais de jogo</span><span class="s">10 situações: saque + 3ª bola, banana flick, pivô, contra defensor, smash…</span></div><span class="sub">→</span></a>
      <a class="row" href="#tecnica"><div class="grow"><span class="t">Técnica fase a fase</span><span class="s">6 golpes · modo iniciante e atleta</span></div><span class="sub">→</span></a>
      <a class="row" href="#raquete"><div class="grow"><span class="t">Minha raquete</span><span class="s">${fh.brand} ${fh.name} · ${bh.brand} ${bh.name}</span></div><span class="sub">→</span></a>
      ${st.matches.length ? `<section class="sec">${V.sechead('Últimas partidas')}${st.matches.slice(-3).reverse().map((m) => `<div class="row"><div class="grow"><span class="t">${m.won ? 'Vitória' : 'Derrota'} ${m.w}×${m.l} · ${e(m.opp || 'Adversário')}</span><span class="s">${V.dm(m.d)} · índice ${m.idx}</span></div><b class="cob">+${m.pts}</b></div>`).join('')}</section>` : ''}
    </div>`;
  };
  H['tt-grip'] = (v) => { S.state.sports.grip = v; S.commit(); };
  H['tt-topic'] = (v) => { U.ttMsg = (U.ttMsg ? U.ttMsg + ' ' : '') + v + ': '; setTimeout(() => { const el = document.getElementById('tt-msg'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }, 30); };
  H['tt-clear'] = () => { S.state.chat = []; S.commit(); };
  const ttFallback = (q) => {
    q = q.toLowerCase();
    if (/rede/.test(q) && /corte|cortad/.test(q)) return 'A bola cortada gira para trás e cai quando toca sua raquete. Abra a raquete uns 10°, escove mais de baixo para cima e toque no topo do quique. Exercício: multibola, 3× 20 bolas cortadas no seu backhand.';
    if (/rede/.test(q)) return 'Bola na rede costuma ser contato cedo demais ou raquete fechada demais. Espere o topo do quique e leve o braço mais para cima do que para a frente.';
    if (/longa|sai da mesa|passa/.test(q)) return 'Bola longa: feche um pouco a raquete e escove mais para a frente, menos “batida”. Termine o movimento perto da testa e não no alto da cabeça.';
    if (/saque/.test(q)) return 'Para o saque sair curto, faça o primeiro quique perto da rede e raspe a bola bem fino, por baixo. Treine 50 saques mirando um alvo a 30 cm da rede.';
    if (/recep|recebo/.test(q)) return 'Na recepção, leia a raquete do adversário: movimento por baixo = corte (abra a raquete); de lado = lateral (aponte a raquete para o lado contrário). Entre com o pé direito embaixo da mesa.';
    if (/bloq/.test(q)) return 'No bloqueio, feche a raquete e encurte o movimento: deixe a velocidade da bola trabalhar. Toque logo depois do quique, na frente do corpo.';
    if (/pé|pes|desloc|lento|atrasad/.test(q)) return 'Você está chegando atrasado: volte para a base depois de cada golpe, com joelhos dobrados e peso na ponta dos pés. Exercício: Falkenberg, 3× 2 min.';
    return 'Me conte mais: em qual golpe, contra que tipo de bola (cortada, com topspin, rápida) e para onde a bola vai quando você erra?';
  };
  H['tt-send'] = async () => {
    const q = (U.ttMsg || '').trim(); if (!q) return;
    const st = S.state; st.chat.push({ r: 'me', t: q.slice(0, 500) }); U.ttMsg = ''; U.chatBusy = true; S.commit();
    const rk = st.racket, fh = D.RUBBERS[rk.fh], bh = D.RUBBERS[rk.bh];
    const hist = st.chat.slice(-8).map((m) => (m.r === 'me' ? 'Atleta: ' : 'Treinador: ') + m.t).join('\n');
    const notes = st.diary.filter((x) => x.sport === 'tt' && x.notes).slice(-2).map((x) => x.notes).join(' | ');
    const ans = await window.PApp.ask(`Você é um treinador de tênis de mesa brasileiro, direto e gentil. Responda em português, em segunda pessoa ("você"), em até 4 frases curtas: o provável motivo do erro, 2 ajustes concretos e 1 exercício. Sem listas longas, sem markdown.
Atleta: nível ${D.LEVELS[st.sports.tt || 0]}, empunhadura ${{ cls: 'clássica', can: 'caneta', cln: 'classineta (caneta chinesa com backhand reverso)' }[st.sports.grip]}, borracha FH ${fh.brand} ${fh.name} ${rk.fhT}, BH ${bh.brand} ${bh.name} ${rk.bhT}.
Anotações recentes do atleta: ${notes || 'nenhuma'}.
Conversa:
${hist}`);
    st.chat.push({ r: 'ai', t: (ans || ttFallback(q)).slice(0, 900) }); U.chatBusy = false; S.commit();
  };

  // ---------------- TÉCNICA e JOGO (animações) ----------------
  R.tecnica = () => {
    const v = window.PApp.tecVals();
    return `<section class="hero" style="padding-bottom:14px">${V.top([V.back('tenis', 'Tênis de mesa'), 'Técnica · destro', ''])}
      <h1 class="h1" style="margin:12px 0 0;font-size:clamp(30px,9vw,40px)">${v.cur.name}.</h1><div style="margin-top:10px;max-width:240px">${V.seg(v.levels.map((l, i) => [String(i), l.label]), 'anim-pick', String(v.levels.findIndex((l) => l.on === 'true')), 2).replace(/data-a="anim-pick" data-v="(\d)"/g, 'data-a="anim" data-v="levels:$1"')}</div>
      <p class="note" style="margin:8px 0">${v.cur.when}</p>
      <div class="chips scroll">${v.techs.map((t, i) => `<button class="chip" aria-pressed="${t.on}" data-a="anim" data-v="techs:${i}"><i class="dot" style="background:${t.spinColor}"></i>${t.short}</button>`).join('')}</div>
      <div style="margin-top:10px">${V.seg(v.views.map((x, i) => [String(i), x.label]), 'x', String(v.views.findIndex((x) => x.on === 'true'))).replace(/data-a="x" data-v="(\d)"/g, 'data-a="anim" data-v="views:$1"')}</div></section>
    <div class="stage" style="background:#fff;border-radius:0" id="anim-stage">${window.PA.tecSVG(v)}</div>
    <div class="wrap" style="padding-top:14px" id="anim-panel">${R.tecPanel(v)}</div>`;
  };
  R.tecPanel = (v) => `<div style="display:flex;gap:8px;align-items:center"><button class="btn sm" style="width:44px;padding:0" data-a="anim" data-v="togglePlay" aria-label="${v.playLabel}"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${v.playIcon}"/></svg></button>${v.speeds.map((s, i) => `<button class="chip" aria-pressed="${s.on}" data-a="anim" data-v="speeds:${i}">${s.label}</button>`).join('')}<span class="lbl sub" style="margin-left:auto">${v.speedNote}</span></div>
    <div style="display:grid;grid-template-columns:repeat(${v.phCount},minmax(0,1fr));gap:4px">${v.phases.map((p, i) => `<button style="border:0;background:none;padding:0;display:flex;flex-direction:column;gap:6px;text-align:left" aria-pressed="${p.on}" data-a="anim" data-v="phases:${i}"><span style="height:4px;background:${p.on === 'true' ? '#2F54EB' : 'var(--track)'}"></span><span style="font-size:11px;font-weight:700;color:${p.on === 'true' ? 'var(--ink)' : 'var(--sub)'}">${p.n} ${p.name}</span></button>`).join('')}</div>
    <section class="sec" style="gap:8px;padding:14px 0;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule)"><div style="display:flex;justify-content:space-between;gap:8px">${V.lbl(v.ph.head, 'cob')}${v.athlete ? V.lbl(v.ph.chain, '', 'color:#B4236B') : ''}</div><p style="margin:0;font-size:${v.cueSize};line-height:1.4;font-weight:500">${v.ph.cue}</p>${v.athlete ? `<span class="pill" style="align-self:flex-start">${v.ph.metric}</span>` : ''}</section>
    <section class="sec">${V.sechead('Onde a raquete toca a bola')}${v.hitInfo.map((h) => `<div style="display:grid;grid-template-columns:104px 1fr;gap:10px;padding:10px 0;border-bottom:1px solid var(--rule2)">${V.lbl(h.k, 'sub')}<span style="font-size:15px;font-weight:600">${h.v}</span></div>`).join('')}</section>
    ${v.athlete ? `<section class="sec" style="gap:8px">${V.sechead('Ordem de ativação (relativa)')}${v.chainBars.map((c) => `<div style="display:grid;grid-template-columns:76px 1fr;gap:10px;align-items:center"><span style="font-size:13px;font-weight:600">${c.k}</span><div style="position:relative;height:10px;background:var(--track)"><i style="position:absolute;left:${c.l};width:${c.w};top:0;bottom:0;background:${c.c}"></i></div></div>`).join('')}</section>` : ''}
    <section class="sec">${V.sechead('Se a sua bola…')}${v.cur.errors.map((x) => `<div style="padding:12px 0;border-bottom:1px solid var(--rule2)"><b>${x.e}</b><p class="note" style="margin:4px 0 0">${x.fix}</p></div>`).join('')}</section>
    <a class="btn cob" href="#${v.gameRoute || 'jogo'}">Ver em situação real de jogo →</a>`;
  R.jogo = () => {
    const v = window.PApp.jogoVals();
    return `<section class="hero" style="padding-bottom:14px">${V.top([V.back('tenis', 'Tênis de mesa'), 'Situação real', 'Vista de cima'])}<h1 class="h1" style="font-size:clamp(30px,9vw,40px)">${v.sc.title}.</h1><p class="note" style="margin:0 0 10px">${v.sc.intro}</p>
      <div class="chips scroll">${v.scenarios.map((x, i) => `<button class="chip" aria-pressed="${x.on}" data-a="anim" data-v="scenarios:${i}">${x.label}</button>`).join('')}</div></section>
    <div class="stage" style="background:#FBFBFD" id="anim-stage">${window.PA.jogoSVG(v)}</div>
    <div class="wrap" style="padding-top:14px" id="anim-panel">${R.jogoPanel(v)}</div>`;
  };
  R.jogoPanel = (v) => `<div style="display:flex;gap:8px;align-items:center"><button class="btn sm" style="width:44px;padding:0" data-a="anim" data-v="togglePlay" aria-label="${v.playLabel}"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${v.playIcon}"/></svg></button>${v.speeds.map((s, i) => `<button class="chip" aria-pressed="${s.on}" data-a="anim" data-v="speeds:${i}">${s.label}</button>`).join('')}</div>
    <section class="sec">${v.shots.map((s, i) => `<button class="row" style="width:100%;border:0;border-top:1px solid var(--rule2);background:${s.on === 'true' ? 'rgba(47,84,235,.08)' : 'none'};text-align:left;padding:8px 6px" data-a="anim" data-v="shots:${i}"><b style="width:26px;color:${s.numC}">${s.n}</b><div class="grow"><span class="t" style="font-size:15px">${s.stroke}</span><span class="s">${s.who} · ${s.place}</span></div><i class="dot" style="background:${s.spin}"></i></button>`).join('')}</section>
    <section class="sec" style="gap:8px;padding:14px 0;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule)">${V.lbl('Jogada ' + v.det.n + ' · ' + v.det.who, '', 'color:' + v.det.whoC)}<b style="font-size:22px;letter-spacing:-.02em">${v.det.stroke}</b><span class="note"><b style="color:var(--ink)">Por quê:</b> ${v.det.why}</span>${V.say(v.det.cue, 'think', 50)}</section>
    <section class="sec" style="gap:6px">${V.sechead('O que dizem os dados')}<div class="grid2"><div><span class="num" style="font-size:36px">76,9%</span><p class="note" style="margin:4px 0 0;font-size:12px">dos saques foram curtos de forehand</p></div><div><span class="num" style="font-size:36px">22,4%</span><p class="note" style="margin:4px 0 0;font-size:12px">dos pontos de quem saca saíram na 3ª bola</p></div></div><span class="sub" style="font-size:11px">Análise de 1.466 pontos em partidas de elite europeias (Djokic et al., 2020).</span></section>`;

  // ---------------- RAQUETE ----------------
  R.raquete = () => {
    const st = S.state, rk = st.racket, s = U.rq, W = D.WOODS;
    const fh = D.RUBBERS[rk.fh], bh = D.RUBBERS[rk.bh];
    const spinOf = (r) => ({ x: 10, h: 9, t: 6 + r.tier * 0.6, c: 6, s: 4, l: 2 })[r.t];
    const thickAdd = (t) => ({ '1,8': -1, '2,0': 0, '2,1': 0.5, 'Máx': 1 })[t];
    const speed = Math.min(10, Math.round((W[rk.wood][1] + fh.tier * 1.6 + bh.tier * 1.6 + thickAdd(rk.fhT) + thickAdd(rk.bhT)) / 2.2));
    const spin = Math.round((spinOf(fh) * 2 + spinOf(bh)) / 3);
    const ctrl = Math.max(1, Math.round((W[rk.wood][2] * 2 + (11 - fh.tier * 2) + (11 - bh.tier * 2)) / 4));
    const q = s.q.trim().toLowerCase();
    const list = D.RUBBERS.filter((r) => (s.type === 'all' || r.t === s.type) && (!q || (r.brand + ' ' + r.name).toLowerCase().includes(q)));
    const grip = st.sports.grip, handle = grip === 'cls' ? 'M254 334 h32 l7 96 a21 21 0 0 1 -46 0 Z' : 'M252 334 h36 v50 a18 18 0 0 1 -36 0 Z';
    const gripTip = { cls: 'Na clássica, você alterna forehand e backhand com o cotovelo à frente do corpo.', can: 'Na caneta tradicional, você usa só uma face — então seus pés precisam ser rápidos.', cln: 'Na classineta, seu backhand reverso usa a face de trás: aproveite essa borracha para fazer topspin, não só bloquear.' }[grip];
    const thickTip = (rk.fhT === 'Máx' && rk.bhT === 'Máx') ? 'Com Máx nos dois lados, sua raquete fica pesada e rápida. Se o controle sofrer, teste 2,0 mm no backhand.' : 'Esponja mais grossa: mais velocidade e efeito. Mais fina: mais controle e toque curto.';
    return `<section class="hero" style="min-height:470px">${V.blobs([[150, 130, 250, 270, '#2F54EB', .45]])}
      <svg viewBox="0 0 390 470" role="img" aria-label="Sua raquete: forehand ${e(fh.name)}, backhand ${e(bh.name)}" style="position:absolute;inset:0;width:100%;height:100%"><defs><radialGradient id="rub" cx=".38" cy=".34" r=".75"><stop offset="0" stop-color="#FF8A7A"/><stop offset=".45" stop-color="#E0362A"/><stop offset="1" stop-color="#9E140C"/></radialGradient><linearGradient id="wood" x1="0" x2="1"><stop offset="0" stop-color="#B7864F"/><stop offset=".5" stop-color="#E2B983"/><stop offset="1" stop-color="#B7864F"/></linearGradient><filter id="rg"><feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="2" seed="4" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.3 0 0 0 -0.5" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in" result="s"/><feComponentTransfer in="SourceGraphic" result="o"><feFuncA type="linear" slope=".7"/></feComponentTransfer><feMerge><feMergeNode in="o"/><feMergeNode in="s"/></feMerge></filter></defs><g transform="rotate(-22 270 240)"><path d="${handle}" fill="url(#wood)"/><ellipse cx="277" cy="244" rx="92" ry="100" fill="#1D1D1F"/><ellipse cx="270" cy="240" rx="93" ry="101" fill="#D2A46D"/><ellipse cx="270" cy="240" rx="89" ry="97" fill="url(#rub)" filter="url(#rg)"/><ellipse cx="244" cy="200" rx="26" ry="38" fill="#fff" opacity=".16"/></g></svg>
      ${V.top([V.back('tenis', 'Tênis de mesa'), 'Montagem', { cls: 'Clássica · FL', can: 'Caneta · CS', cln: 'Classineta · CS' }[grip]])}<h1 class="h1">Sua<br>raquete.</h1>
      <div style="position:absolute;left:20px;bottom:18px;width:165px">${[['Forehand', fh.brand + ' ' + fh.name + ' · ' + rk.fhT, '#D92C20'], ['Backhand', bh.brand + ' ' + bh.name + ' · ' + rk.bhT, '#1D1D1F'], ['Madeira', (rk.woodName || 'Sem nome') + ' · ' + W[rk.wood][0], '#C79A64']].map(([k, v, c]) => `<div style="padding:7px 0;border-top:1px solid var(--rule)">${V.lbl(`<i class="dot" style="background:${c};margin-right:6px"></i>` + k, 'sub2')}<br><b style="font-size:14px;line-height:1.2">${e(v)}</b></div>`).join('')}</div></section>
    <div class="wrap">
      <div class="grid3">${[['Velocidade', speed, '#FF8A7A'], ['Efeito', spin, '#0A84FF'], ['Controle', ctrl, '#2FBF71']].map(([k, v, c]) => `<div style="display:flex;flex-direction:column;gap:6px"><span class="num" style="font-size:40px">${v}<small class="sub" style="font-size:15px">/10</small></span>${V.bar(v * 10, c)}${V.lbl(k, 'sub2')}</div>`).join('')}</div>
      <section class="sec" style="gap:10px">${V.sechead('Empunhadura')}${V.seg([['cls', 'Clássica'], ['can', 'Caneta'], ['cln', 'Classineta']], 'tt-grip', grip)}<label class="field">Madeira<input data-f="racket.woodName" value="${e(rk.woodName)}" placeholder="Ex.: Butterfly Viscaria CS"></label><div class="chips">${Object.entries(W).map(([id, w]) => V.chip(w[0], 'rq-wood', id, rk.wood === id)).join('')}</div></section>
      <section class="sec" style="gap:10px">${V.sechead('Borrachas', '60 populares no Brasil')}${V.seg([['fh', '● Forehand'], ['bh', '● Backhand']], 'rq-side', s.side)}
        <input id="rq-q" class="input" placeholder="Buscar por marca ou modelo" data-f="rq.q" data-live="1" value="${e(s.q)}" aria-label="Buscar borracha">
        <div class="chips">${[['all', 'Todas'], ...Object.entries(D.RTYPES).map(([k, x]) => [k, x[0]])].map(([id, l]) => V.chip(l, 'rq-type', id, s.type === id)).join('')}</div>
        <div style="max-height:380px;overflow-y:auto;border-radius:16px;border:1px solid var(--rule2)">${list.map((r) => { const isF = r.i === rk.fh, isB = r.i === rk.bh, sel = s.side === 'fh' ? isF : isB; return `<button style="width:100%;min-height:54px;border:0;border-bottom:1px solid var(--rule2);background:${sel ? 'rgba(47,84,235,.08)' : 'none'};padding:6px 12px;display:flex;align-items:center;gap:10px;text-align:left" data-a="rq-pick" data-v="${r.i}"><div style="flex:1;display:flex;flex-direction:column"><span class="sub" style="font-size:11px;font-weight:600">${r.brand}</span><b style="font-size:15px">${r.name}</b></div><span style="font-size:11px;font-weight:700;color:${D.RTYPES[r.t][1]}">${D.RTYPES[r.t][0]}</span><b style="width:44px;text-align:right;font-size:11px;color:${isF ? '#C4291C' : 'var(--ink)'}">${isF && isB ? 'FH+BH' : isF ? 'FH' : isB ? 'BH' : ''}</b></button>`; }).join('') || '<p class="empty" style="padding:12px">Nada encontrado.</p>'}</div>
        <span class="field">Espessura da esponja · ${s.side === 'fh' ? 'forehand' : 'backhand'}</span><div class="grid4">${['1,8', '2,0', '2,1', 'Máx'].map((x) => V.chip(x, 'rq-thick', x, (s.side === 'fh' ? rk.fhT : rk.bhT) === x, 'style="justify-content:center"')).join('')}</div></section>
      <section class="sec">${V.sechead('Como tirar mais dela')}${[['Forehand · ' + fh.name, D.RTIPS[fh.t]], ['Backhand · ' + bh.name, D.RTIPS[bh.t]], ['Empunhadura', gripTip], ['Espessura', thickTip]].map(([k, v]) => `<div style="padding:12px 0;border-bottom:1px solid var(--rule2)">${V.lbl(k, 'cob')}<p class="note" style="margin:4px 0 0">${v}</p></div>`).join('')}</section>
      <p class="note" style="font-size:12px">Velocidade, efeito e controle são estimativas aproximadas a partir do tipo e da categoria de cada borracha.</p>
    </div>`;
  };
  H['rq-wood'] = (v) => { S.state.racket.wood = v; S.commit(); };
  H['rq-side'] = (v) => { U.rq.side = v; };
  H['rq-type'] = (v) => { U.rq.type = v; };
  H['rq-pick'] = (v) => { S.state.racket[U.rq.side] = +v; S.commit(); };
  H['rq-thick'] = (v) => { S.state.racket[U.rq.side === 'fh' ? 'fhT' : 'bhT'] = v; S.commit(); };

  // ---------------- DIÁRIO ----------------
  const WHAT = { tt: ['Saque', 'Recepção', 'Topspin FH', 'Topspin BH', 'Bloqueio', 'Deslocamento', 'Multibola', 'Jogo livre', 'Partidas'], volei: ['Saque', 'Recepção', 'Levantamento', 'Ataque', 'Bloqueio', 'Defesa', 'Coletivo', 'Físico'], tenis: ['Saque', 'Devolução', 'Forehand', 'Backhand', 'Voleio', 'Deslocamento', 'Pontos', 'Partidas'] };
  const RATE = { tt: ['Saque', 'Recepção', 'Topspin FH', 'Topspin BH', 'Deslocamento', 'Concentração'], volei: ['Saque', 'Recepção', 'Ataque', 'Bloqueio', 'Defesa', 'Comunicação'], tenis: ['Saque', 'Devolução', 'Forehand', 'Backhand', 'Rede', 'Cabeça'] };
  const EFF = { leve: ['Leve', 0.5, 'good'], mod: ['Moderado', 0.8, 'warn'], dif: ['Difícil', 1.1, 'bad'] };
  R.diario = () => {
    const d = U.diary || (U.diary = { sport: U.sport || 'tt', min: 60, what: [], where: 'Clube', place: '', effort: 'mod', rates: [3, 3, 3, 3, 3, 3], notes: '' });
    const pts = Math.round(d.min * EFF[d.effort][1] + d.rates.reduce((a, b) => a + b, 0));
    const hist = S.state.diary.slice(-5).reverse();
    return `<section class="hero">${V.blobs([[-40, 80, 260, 220, '#0AB4E6', .3]])}${V.top([V.back(d.sport === 'tt' ? 'tenis' : 'esportes', d.sport === 'tt' ? 'Tênis de mesa' : 'Esportes'), 'Diário', V.dm(S.today())])}<h1 class="h1">Como foi<br>seu treino?</h1><div style="margin-top:10px">${V.seg([['tt', 'Tênis de mesa'], ['volei', 'Vôlei'], ['tenis', 'Tênis']], 'di-sport', d.sport)}</div></section>
    <div class="wrap">
      <section class="sec" style="gap:10px">${V.sechead('Tempo de treino')}<div class="chips">${[30, 45, 60, 90, 120].map((m) => V.chip(m + ' min', 'di-min', m, d.min === m)).join('')}</div></section>
      <section class="sec" style="gap:10px">${V.sechead('O que você treinou')}<div class="chips">${WHAT[d.sport].map((w) => V.chip(w, 'di-what', w, d.what.includes(w))).join('')}</div></section>
      <section class="sec" style="gap:10px">${V.sechead('Onde')}<div class="chips">${['Clube', 'Academia', 'Escola', 'Casa', 'Torneio'].map((w) => V.chip(w, 'di-where', w, d.where === w)).join('')}</div><label class="field">Nome do local<input data-f="diary.place" value="${e(d.place)}" placeholder="Ex.: clube do bairro, mesa 3"></label></section>
      <section class="sec" style="gap:10px">${V.sechead('Como foi o esforço')}<div class="grid3">${Object.entries(EFF).map(([id, x]) => `<button class="chip" style="height:48px;justify-content:center;${d.effort === id ? 'border:1.5px solid var(--' + x[2] + ');color:var(--' + x[2] + ');background:transparent' : ''}" aria-pressed="false" data-a="di-eff" data-v="${id}">${x[0]}</button>`).join('')}</div></section>
      <section class="sec">${V.sechead('Sua avaliação', 'de 1 a 5')}${RATE[d.sport].map((k, i) => `<div class="row" style="padding:4px 0"><span style="flex:1;font-weight:600">${k}</span><div style="display:flex;gap:2px">${[1, 2, 3, 4, 5].map((n) => `<button aria-label="${k} nota ${n}" data-a="di-rate" data-v="${i}:${n}" style="width:34px;height:34px;border:0;background:none;padding:0;display:flex;align-items:center;justify-content:center"><span style="width:18px;height:18px;border-radius:9px;background:${n <= d.rates[i] ? '#0A84FF' : 'var(--track)'}"></span></button>`).join('')}</div></div>`).join('')}
        <label class="field" style="padding-top:10px">Anotações<textarea data-f="diary.notes" placeholder="O que melhorou, o que ainda erra…">${e(d.notes)}</textarea></label></section>
      <div style="display:flex;align-items:center;justify-content:space-between;padding:14px;border-radius:20px;background:rgba(10,132,255,.08)"><span class="note">${d.min} min × esforço ${EFF[d.effort][0].toLowerCase()} + sua avaliação</span><span class="num" style="font-size:30px">+${pts}</span></div>
      <button class="btn" data-a="di-save">Salvar treino</button>
      ${hist.length ? `<section class="sec">${V.sechead('Seus últimos treinos')}${hist.map((x) => `<div class="row"><div class="grow"><span class="t">${D.SPORTS[x.sport].name} · ${x.min} min · ${EFF[x.effort][0]}</span><span class="s">${V.dm(x.d)} · ${x.what.map(e).join(', ') || 'sem detalhes'}${x.notes ? ' · ' + e(x.notes.slice(0, 60)) : ''}</span></div><b class="cob">+${x.pts}</b></div>`).join('')}</section>` : ''}
    </div>`;
  };
  H['di-sport'] = (v) => { U.diary.sport = v; U.diary.what = []; };
  H['di-min'] = (v) => { U.diary.min = +v; };
  H['di-what'] = (v) => { const w = U.diary.what; U.diary.what = w.includes(v) ? w.filter((x) => x !== v) : [...w, v]; };
  H['di-where'] = (v) => { U.diary.where = v; };
  H['di-eff'] = (v) => { U.diary.effort = v; };
  H['di-rate'] = (v) => { const [i, n] = v.split(':').map(Number); U.diary.rates[i] = n; };
  H['di-save'] = () => { const d = U.diary, st = S.state; const pts = Math.round(d.min * EFF[d.effort][1] + d.rates.reduce((a, b) => a + b, 0)); const day = S.today(); st.diary.push(Object.assign({ id: S.uid(), d: day, ts: Date.now(), pts }, JSON.parse(JSON.stringify(d)))); S.addXP(pts); st.stats.maxStreak = Math.max(st.stats.maxStreak || 0, S.streak()); U.diary = null; S.commit({ months: [S.month(day)] }); window.PApp.toast(`Treino salvo: +${pts} pontos.`, 'happy'); };

  // ---------------- PARTIDA ----------------
  R.partida = () => {
    const m = U.match || (U.match = { kind: 'liga', opp: '', style: 'Clássica ofensiva', fmt: 5, sets: [[0, 0]], c: { srvP: 0, srvW: 0, rcvP: 0, rcvW: 0, win: 0, ue: 0, third: 0 } });
    const r = R.matchCalc(m);
    const prev = S.state.matches.slice(-5);
    const avg = (k) => prev.length ? Math.round(prev.reduce((a, x) => a + x[k], 0) / prev.length) : null;
    const crit = [['srvP', 'Pontos no seu saque', 'total jogados'], ['srvW', 'Ganhos no seu saque', r.srv + '% de aproveitamento'], ['rcvP', 'Pontos na recepção', 'total jogados'], ['rcvW', 'Ganhos na recepção', r.rcv + '% de aproveitamento'], ['win', 'Winners', 'pontos diretos seus'], ['ue', 'Erros não forçados', 'bolas fáceis perdidas'], ['third', 'Ataques de 3ª bola certos', 'saque + ataque que deram ponto']];
    return `<section class="hero">${V.blobs([[200, 60, 260, 240, '#2F54EB', .35]])}${V.top([V.back('tenis', 'Tênis de mesa'), 'Montar partida', ''])}<h1 class="h1">Sua partida.</h1><div style="margin-top:10px">${V.seg([['treino', 'Treino'], ['liga', 'Liga'], ['torneio', 'Torneio']], 'pa-kind', m.kind)}</div></section>
    <div class="wrap">
      <section class="sec" style="gap:10px"><label class="field">Adversário<input data-f="match.opp" value="${e(m.opp)}" placeholder="Nome ou apelido"></label><span class="field">Estilo dele</span><div class="chips">${['Clássica ofensiva', 'Caneta', 'Classineta', 'Defensor', 'Pino curto', 'Pino longo', 'Canhoto'].map((x) => V.chip(x, 'pa-style', x, m.style === x)).join('')}</div><span class="field">Formato</span><div class="grid3">${[3, 5, 7].map((n) => V.chip('Melhor de ' + n, 'pa-fmt', n, m.fmt === n, 'style="justify-content:center"')).join('')}</div></section>
      <section class="sec">${V.sechead('Placar', `<b style="color:var(--${r.done ? (r.won ? 'good' : 'bad') : 'sub'})">${r.label}</b>`)}${m.sets.map(([a, b], i) => `<div style="display:grid;grid-template-columns:40px 1fr 1fr;gap:8px;align-items:center;min-height:50px;border-bottom:1px solid var(--rule2)"><b>${i + 1}</b>${[[0, a, 'você'], [1, b, 'adversário']].map(([side, val, who]) => `<div style="display:flex;align-items:center;justify-content:center;gap:6px"><button class="chip" style="width:32px;padding:0;justify-content:center" aria-label="Menos um ponto para ${who}" data-a="pa-set" data-v="${i}:${side}:-1">−</button><b style="width:28px;text-align:center;font-size:20px;color:${(side === 0 ? a > b : b > a) ? 'var(--ink)' : 'var(--sub)'}">${val}</b><button class="chip" style="width:32px;padding:0;justify-content:center" aria-label="Mais um ponto para ${who}" data-a="pa-set" data-v="${i}:${side}:1">+</button></div>`).join('')}</div>`).join('')}<div style="display:flex;gap:16px"><button class="link" data-a="pa-addset">+ Adicionar set</button>${m.sets.length > 1 ? '<button class="link" style="color:var(--bad)" data-a="pa-rmset">Remover último</button>' : ''}</div></section>
      <section class="sec">${V.sechead('Critérios de desempenho', 'toque para contar')}${crit.map(([k, l, h]) => `<div class="row" style="padding:6px 0"><div class="grow"><span style="font-size:15px;font-weight:600">${l}</span><span class="s">${h}</span></div><button class="chip" style="width:34px;padding:0;justify-content:center" aria-label="Diminuir ${l}" data-a="pa-c" data-v="${k}:-1">−</button><b style="width:30px;text-align:center;font-size:18px">${m.c[k]}</b><button class="chip" style="width:34px;padding:0;justify-content:center" aria-label="Aumentar ${l}" data-a="pa-c" data-v="${k}:1">+</button></div>`).join('')}</section>
      <section class="sec" style="gap:10px">${V.sechead('Índice de desempenho', avg('idx') !== null ? 'sua média ' + avg('idx') : '')}<div style="display:flex;align-items:baseline;gap:10px"><span class="num" style="font-size:72px;color:var(--cobt)">${r.idx}</span><div><b>${avg('idx') === null ? 'Primeira partida registrada' : r.idx >= avg('idx') + 5 ? 'Acima da sua média' : r.idx <= avg('idx') - 5 ? 'Abaixo da sua média' : 'Na sua média'}</b><br><span class="cob" style="font-weight:700">+${r.pts} pts</span></div></div>
        ${[['Aproveitamento no saque', r.srv, avg('srv')], ['Aproveitamento na recepção', r.rcv, avg('rcv')], ['Winners ÷ (winners + erros)', r.ratio, avg('ratio')]].map(([k, v, a]) => `<div style="display:flex;flex-direction:column;gap:5px"><div style="display:flex;justify-content:space-between;font-size:13px"><b>${k}</b><span class="sub"><b style="color:var(--ink)">${v}%</b>${a !== null ? ' · média ' + a + '%' : ''}</span></div><div style="height:6px;background:var(--track);position:relative"><i style="position:absolute;left:0;top:0;bottom:0;width:${v}%;background:#2F54EB"></i>${a !== null ? `<i style="position:absolute;top:-3px;bottom:-3px;left:${a}%;width:2px;background:var(--ink)"></i>` : ''}</div></div>`).join('')}</section>
      <button class="btn" data-a="pa-save">Salvar partida</button>
    </div>`;
  };
  R.matchCalc = (m) => {
    const c = m.c, pct = (a, b) => (b ? Math.round(a / b * 100) : 0);
    const won = m.sets.filter(([a, b]) => a > b && a >= 11 && a - b >= 2).length, lost = m.sets.filter(([a, b]) => b > a && b >= 11 && b - a >= 2).length;
    const need = Math.ceil(m.fmt / 2), done = won >= need || lost >= need;
    const srv = pct(c.srvW, c.srvP), rcv = pct(c.rcvW, c.rcvP), ratio = pct(c.win, c.win + c.ue);
    const idx = Math.round(srv * 0.3 + rcv * 0.3 + ratio * 0.4);
    const mult = { treino: 1, liga: 1.2, torneio: 1.5 }[m.kind];
    const pts = Math.round((((done && won > lost) ? 30 : 10) + idx / 2 + c.third * 2) * mult);
    return { won, lost, done, srv, rcv, ratio, idx, pts, wonMatch: done && won > lost, label: (done ? (won > lost ? 'Vitória ' : 'Derrota ') : 'Em andamento ') + won + '×' + lost };
  };
  H['pa-kind'] = (v) => { U.match.kind = v; };
  H['pa-style'] = (v) => { U.match.style = v; };
  H['pa-fmt'] = (v) => { U.match.fmt = +v; };
  H['pa-set'] = (v) => { const [i, s, d] = v.split(':').map(Number); U.match.sets[i][s] = Math.max(0, U.match.sets[i][s] + d); };
  H['pa-addset'] = () => { if (U.match.sets.length < 7) U.match.sets.push([0, 0]); };
  H['pa-rmset'] = () => { U.match.sets.pop(); };
  H['pa-c'] = (v) => { const [k, d] = v.split(':'); U.match.c[k] = Math.max(0, U.match.c[k] + +d); if (k === 'srvW' && U.match.c.srvW > U.match.c.srvP) U.match.c.srvP = U.match.c.srvW; if (k === 'rcvW' && U.match.c.rcvW > U.match.c.rcvP) U.match.c.rcvP = U.match.c.rcvW; };
  H['pa-save'] = () => { const m = U.match, r = R.matchCalc(m), st = S.state, day = S.today(); const full = m.c.srvP > 0 && m.c.rcvP > 0 && (m.c.win + m.c.ue) > 0; st.matches.push({ id: S.uid(), d: day, ts: Date.now(), kind: m.kind, opp: m.opp.slice(0, 40), style: m.style, fmt: m.fmt, sets: m.sets, c: m.c, idx: r.idx, srv: r.srv, rcv: r.rcv, ratio: r.ratio, pts: r.pts, won: r.wonMatch, w: r.won, l: r.lost, full }); if (full) st.stats.matchesFull++; S.addXP(r.pts); st.stats.maxStreak = Math.max(st.stats.maxStreak || 0, S.streak()); U.match = null; S.commit({ months: [S.month(day)] }); window.PApp.toast(`Partida salva: +${r.pts} pontos.`, r.wonMatch ? 'jump' : 'happy'); location.hash = 'tenis'; };

  // ---------------- CORPO ----------------
  const FRONT = [['trapezio', 'M100 58 L118 64 L132 74 L106 70 Z'], ['peito', 'M101 72 C112 68 128 70 136 78 C138 90 132 102 118 106 C108 108 102 104 101 98 Z'], ['ombros', 'M137 74 C147 74 153 83 153 97 C151 105 147 111 143 113 C141 101 139 89 134 80 Z'], ['biceps', 'M142 116 C150 118 153 130 151 145 C149 153 143 155 139 151 C137 139 138 125 142 116 Z'], ['antebraco', 'M139 157 C149 157 153 171 151 191 C149 205 145 213 141 213 C137 199 135 177 139 157 Z'], ['abdomen', 'M102 110 L114 110 L114 126 L102 126 Z M102 129 L114 129 L114 145 L102 145 Z M102 148 L114 148 L114 164 L102 164 Z M102 167 L114 167 L114 186 L102 186 Z'], ['abdomen', 'M117 109 C127 114 131 132 129 152 C127 168 121 180 117 186 Z'], ['quadriceps', 'M104 220 C114 216 125 218 129 228 C133 254 131 282 125 304 C119 310 111 310 107 304 C103 282 102 246 104 220 Z'], ['panturrilha', 'M108 330 C118 328 126 336 126 352 C126 372 122 392 118 398 C114 400 110 398 110 392 C108 372 106 350 108 330 Z']];
  const BACK = [['trapezio', 'M101 56 C110 60 124 66 137 74 C124 80 112 92 101 104 Z'], ['ombros', 'M137 74 C147 74 153 83 153 97 C151 105 147 111 143 113 C141 101 139 89 134 80 Z'], ['triceps', 'M142 116 C152 120 154 134 150 151 C146 155 140 153 138 147 C137 133 138 123 142 116 Z'], ['antebraco', 'M139 157 C149 157 153 171 151 191 C149 205 145 213 141 213 C137 199 135 177 139 157 Z'], ['dorsais', 'M104 106 C116 94 130 88 136 94 C134 114 128 138 118 156 C112 160 106 158 104 150 Z'], ['lombar', 'M101 152 L112 154 L114 186 L101 188 Z'], ['gluteos', 'M101 192 C112 188 126 192 128 206 C130 220 122 230 110 230 C104 230 101 224 101 216 Z'], ['posteriores', 'M104 234 C114 230 126 234 128 248 C130 274 126 296 120 306 C114 310 108 308 106 300 C102 278 102 254 104 234 Z'], ['panturrilha', 'M108 326 C120 322 128 334 128 352 C128 368 120 378 114 378 C108 376 106 364 106 350 C106 340 106 332 108 326 Z M110 380 L118 380 L116 398 L112 398 Z']];
  R.corpo = () => {
    const st = S.state, rec = S.recovery(), load = S.bodyLoad();
    const L = st.live, nowM = L ? (() => { const x = (st.plan.sessions[L.ses] || [])[L.i]; return x && D.EX[x.id] ? D.EX[x.id].prim : null; })() : null;
    const ses = L ? L.ses : S.nextSession();
    const today = new Set(); (st.plan.sessions[ses] || []).forEach((x) => { const ex = D.EX[x.id]; if (ex) { today.add(ex.prim); ex.sec.forEach((s) => today.add(s)); } });
    const stOf = (m) => m === nowM ? 'now' : today.has(m) ? 'today' : rec[m] < 100 ? 'week' : 'none';
    const C = { now: 'url(#nowG)', today: '#3D5BFF', week: '#A9BBFF', none: 'var(--chip)' };
    const fig = (list, label) => `<div style="display:flex;flex-direction:column;align-items:center;gap:4px">${V.lbl(label, 'sub2')}<svg viewBox="0 0 200 420" width="100%" style="max-width:160px" role="img" aria-label="${label}"><defs><linearGradient id="nowG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6A2CFF"/><stop offset="1" stop-color="#FF4FA3"/></linearGradient><filter id="gl${label}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter></defs><g fill="var(--rule)"><ellipse cx="100" cy="30" rx="17" ry="21"/><rect x="91" y="48" width="18" height="16" rx="6"/><ellipse cx="58" cy="226" rx="7" ry="11"/><ellipse cx="142" cy="226" rx="7" ry="11"/><ellipse cx="84" cy="318" rx="10" ry="9"/><ellipse cx="116" cy="318" rx="10" ry="9"/><ellipse cx="84" cy="408" rx="11" ry="6"/><ellipse cx="116" cy="408" rx="11" ry="6"/><path d="M99 188 L117 186 C123 196 125 206 122 214 L100 218 L78 214 C75 206 77 196 83 186 Z"/></g><g filter="url(#gl${label})" opacity=".55">${list.filter(([m]) => stOf(m) !== 'none').map(([m, d]) => `<path d="${d}" fill="${stOf(m) === 'now' ? '#FF4FA3' : C[stOf(m)]}"/><path d="${d}" fill="${stOf(m) === 'now' ? '#FF4FA3' : C[stOf(m)]}" transform="translate(200 0) scale(-1 1)"/>`).join('')}</g>${list.map(([m, d]) => { const sel = m === U.corpoSel; const a = `fill="${C[stOf(m)]}" stroke="${sel ? 'var(--ink)' : 'var(--bg2)'}" stroke-width="${sel ? 2.6 : 1.6}" stroke-linejoin="round"`; return `<path d="${d}" ${a}/><path d="${d}" ${a} transform="translate(200 0) scale(-1 1)"/>`; }).join('')}</svg></div>`;
    const order = ['peito', 'ombros', 'triceps', 'biceps', 'dorsais', 'trapezio', 'lombar', 'abdomen', 'quadriceps', 'posteriores', 'gluteos', 'panturrilha'];
    const bar = (p) => p < 60 ? '#FF4FA3' : p < 80 ? '#7A3CFF' : p < 100 ? '#2F54EB' : '#5FE3D8';
    const msg = load > 80 ? 'Seu corpo pede descanso: hoje, só mobilidade e caminhada.' : (() => { const lows = [...today].filter((m) => rec[m] < 70); return lows.length ? `Você pode treinar, mas ${lows.map((m) => D.MUSCLES[m].toLowerCase()).join(' e ')} ainda está${lows.length > 1 ? 'ão' : ''} se recuperando: faça uma série a menos nele${lows.length > 1 ? 's' : ''}.` : 'Os músculos do treino de hoje estão recuperados. Pode ir com tudo.'; })();
    return `<section class="hero" style="padding-bottom:16px">${V.top([V.back('inicio', 'Início'), 'Mapa muscular', V.dm(S.today())])}<h1 class="h1">Seu corpo<br>hoje.</h1><span class="note">Treino ${ses}${L ? ' · agora: ' + e(D.EX[(st.plan.sessions[L.ses] || [])[L.i].id].name) : ' · próximo'}</span>
      <div class="grid2" style="margin-top:14px;background:var(--bg);border-radius:24px;padding:12px 8px">${fig(FRONT, 'Frente')}${fig(BACK, 'Costas')}</div>
      <div style="display:flex;flex-wrap:wrap;gap:8px 14px;justify-content:center;font-size:12px;font-weight:600;margin-top:10px" class="sub2"><span style="display:flex;align-items:center;gap:6px"><i class="dot" style="background:linear-gradient(#6A2CFF,#FF4FA3)"></i>Treinando agora</span><span style="display:flex;align-items:center;gap:6px"><i class="dot" style="background:#3D5BFF"></i>Treino de hoje</span><span style="display:flex;align-items:center;gap:6px"><i class="dot" style="background:#A9BBFF"></i>Ainda recuperando</span></div></section>
    <div class="wrap">
      <section class="sec" style="gap:10px">${V.sechead('Termômetro de descanso', `<span class="lbl" style="color:#B4236B">Carga ${load}%</span>`)}<div role="img" aria-label="Carga ${load}%" style="position:relative;height:22px;border-radius:11px;background:linear-gradient(to right,#5FE3D8 0%,#2F54EB 38%,#7A3CFF 62%,#FF5FA2 82%,#FF3B30 100%)"><i style="position:absolute;top:-5px;bottom:-5px;left:${load}%;width:4px;margin-left:-2px;border-radius:2px;background:var(--ink)"></i></div><div style="display:flex;justify-content:space-between" class="lbl sub"><span>Pronto</span><span>Moderado</span><span>Descanse</span></div>${V.say(msg, load > 80 ? 'tired' : 'think', 54)}</section>
      <section class="sec">${V.sechead('Recuperação por músculo', 'toque para ver no corpo')}${order.map((m) => `<button style="display:grid;grid-template-columns:12px 108px 1fr 44px;align-items:center;gap:10px;min-height:48px;width:100%;border:0;border-bottom:1px solid var(--rule2);background:${m === U.corpoSel ? 'rgba(47,84,235,.06)' : 'none'};padding:0 6px;text-align:left" aria-pressed="${m === U.corpoSel}" data-a="co-sel" data-v="${m}"><i class="dot" style="background:${stOf(m) === 'none' ? 'var(--track)' : stOf(m) === 'now' ? '#FF4FA3' : C[stOf(m)]}"></i><span style="font-size:15px;font-weight:600">${D.MUSCLES[m]}</span>${V.bar(rec[m], bar(rec[m]))}<b style="text-align:right">${rec[m]}%</b></button>`).join('')}</section>
      <p class="note" style="font-size:12px">A recuperação é estimada pelas séries que você registrou nas últimas 72 horas. Dor forte ou persistente não é cansaço: procure um profissional.</p>
    </div>`;
  };
  H['co-sel'] = (v) => { U.corpoSel = v; };

  // ---------------- MASCOTE ----------------
  R.mascote = () => {
    const st = S.state, lvl = S.level(st.xp), stg = S.stage(lvl), un = S.unlocked();
    const col = D.COLORS.find((c) => c[0] === st.mascot.color) || D.COLORS[0];
    const nextStage = D.STAGES.find((s) => s[2] > lvl), need = nextStage ? S.xpFor(nextStage[2]) : null;
    return `<section class="hero cobalt" style="min-height:470px;background:${col[0] === 'noite' ? '#2A2A2E' : '#2F54EB'}">${V.blobs([])}${V.top([V.back('inicio', 'Início'), 'Nível ' + lvl + ' · ' + S.fmt(st.xp) + ' XP', ''])}
      <div style="display:flex;justify-content:space-between;align-items:flex-end;border-bottom:1px solid var(--rule);padding:10px 0 6px"><b style="font-size:30px;font-style:italic;letter-spacing:-.02em">${e(st.mascot.name)}.</b>${V.lbl('Estágio ' + stg[1])}</div>
      <div style="display:flex;justify-content:center;padding-top:14px">${V.mascot({ mood: 'happy', size: 230 })}</div></section>
    <div class="wrap">
      <label class="field">Nome do seu mascote<input data-f="mascot.name" value="${e(st.mascot.name)}" maxlength="20"></label>
      ${need ? `<section class="sec" style="gap:8px">${V.sechead('Próxima evolução · ' + nextStage[1], S.fmt(st.xp) + ' / ' + S.fmt(need) + ' XP')}${V.bar(st.xp / need * 100, 'linear-gradient(to right,#2F54EB,#FF8A7A)', 't6')}<a class="link" href="#evolucao">Ver todas as etapas e acessórios →</a></section>` : ''}
      <section class="sec" style="gap:10px">${V.sechead('Cores')}<div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px">${D.COLORS.map(([id, label, hex, glow, req]) => { const locked = req && !un[req]; return `<button style="border:0;background:none;padding:0;display:flex;flex-direction:column;align-items:center;gap:4px;opacity:${locked ? .5 : 1}" aria-pressed="${st.mascot.color === id}" aria-label="${label}${locked ? ', bloqueada: ' + D.UNLOCK_LABEL[req] : ''}" data-a="ma-color" data-v="${id}" ${locked ? 'disabled' : ''}><span style="width:46px;height:46px;border-radius:23px;background:${hex};box-shadow:0 0 0 3px ${st.mascot.color === id ? 'var(--ink)' : 'transparent'},0 0 14px ${glow}"></span><span style="font-size:11px;font-weight:600" class="sub2">${locked ? D.UNLOCK_LABEL[req] : label}</span></button>`; }).join('')}</div></section>
      <section class="sec" style="gap:10px">${V.sechead('Acessórios', 'combine vários')}<div class="grid2">${D.ACCS.map(([id, name, how]) => { const ok = un[id], on = st.mascot.acc.includes(id); return `<button style="border-radius:18px;border:1.5px solid ${on ? '#2F54EB' : 'var(--rule2)'};background:var(--bg2);padding:10px 12px;display:flex;align-items:center;gap:8px;text-align:left;opacity:${ok ? 1 : .55}" aria-pressed="${on}" data-a="ma-acc" data-v="${id}" ${ok ? '' : 'disabled'}>${window.PM.svg(Object.assign(V.mascotOpts({ size: 40, accessory: id })))}<span style="display:flex;flex-direction:column"><b style="font-size:14px">${name}</b><span style="font-size:11px;color:var(--${ok ? 'good' : 'sub'})">${ok ? (on ? 'Usando' : 'Conquistado') : how}</span></span></button>`; }).join('')}</div></section>
      <section class="sec" style="gap:10px">${V.sechead('Humores do Pulso')}<div class="grid4">${[['idle', 'Parado'], ['happy', 'Feliz'], ['float', 'Flutuando'], ['think', 'Pensando'], ['tired', 'Cansado'], ['jump', 'Recorde'], ['spin', 'Subiu de nível']].map(([m, l]) => `<div style="display:flex;flex-direction:column;align-items:center;gap:2px">${V.mascot({ mood: m, size: 64 })}<span class="sub" style="font-size:11px;text-align:center">${l}</span></div>`).join('')}</div></section>
      <p class="note" style="font-size:12px">${window.PULSE_INDEP ? 'Ative os lembretes no celular em Perfil → Conta e notificações.' : 'O Pulso fala com você dentro do app. Notificações no celular não estão disponíveis nesta versão web.'}</p>
    </div>`;
  };
  H['ma-color'] = (v) => { S.state.mascot.color = v; S.commit(); };
  H['ma-acc'] = (v) => { const a = S.state.mascot.acc; S.state.mascot.acc = a.includes(v) ? a.filter((x) => x !== v) : [...a, v]; S.commit(); };
  R.evolucao = () => {
    const st = S.state, lvl = S.level(st.xp), cur = S.stage(lvl)[0], un = S.unlocked();
    return `<section class="hero">${V.blobs([[-80, 40, 320, 280, '#2F54EB', .35]])}${V.top([V.back('mascote', 'Mascote'), 'Evolução', 'Nível ' + lvl])}<h1 class="h1">O Pulso cresce<br>com você.</h1></section>
    <div class="wrap"><section class="sec">${D.STAGES.map(([n, name, a, b, desc]) => `<div style="display:grid;grid-template-columns:120px 1fr;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid var(--rule2)"><div style="height:140px;display:flex;align-items:center;justify-content:center;border-radius:22px;background:${n === cur ? 'rgba(47,84,235,.1)' : 'var(--bg2)'}">${V.mascot({ stage: n, mood: n === cur ? 'happy' : 'idle', size: 100 })}</div><div>${V.lbl((b > 900 ? 'Nível ' + a + '+' : 'Níveis ' + a + '–' + b) + (n === cur ? ' · você está aqui' : n < cur ? ' · concluído' : ''), n === cur ? 'cob' : 'sub')}<br><b style="font-size:22px;letter-spacing:-.02em">${name}</b><p class="note" style="margin:4px 0 0">${desc}</p></div></div>`).join('')}</section>
      <section class="sec">${V.sechead('Acessórios', 'feitos para a forma de gota')}<div class="grid2">${D.ACCS.map(([id, name, how]) => `<div style="display:flex;flex-direction:column;align-items:center;gap:3px;padding:12px 0;border-bottom:1px solid var(--rule2);opacity:${un[id] ? 1 : .65}">${V.mascot({ accessory: id, size: 90 })}<b>${name}</b>${V.lbl(un[id] ? 'Conquistado' : 'Bloqueado', un[id] ? 'good' : 'sub')}<span class="note" style="font-size:12px;text-align:center">${how}</span></div>`).join('')}</div></section></div>`;
  };
})(window.PR, window.PH);

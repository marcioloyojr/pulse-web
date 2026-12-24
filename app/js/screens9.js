// Pulse — Treino reorganizado: escolhido o plano, a tela mostra só o treino do dia, o estado do corpo e o que fazer agora.
(function () {
  window.PRoutesX = (window.PRoutesX || []).concat(['plano', 'planos']);
  const S = window.PS, V = window.PV, R = window.PR, H = window.PH, D = window.PD, U = V.U, e = V.e;
  const oldTreino = R.treino;
  const SK = () => window.PMoveSkin;
  const picked = () => { const st = S.state; return !!(st.planPicked || st.workouts.length || (st.planSrc && st.planSrc !== 'Meu treino')); };
  const sesMuscles = (k) => { const m = {}; (S.state.plan.sessions[k] || []).forEach((x) => { const ex = D.EX[x.id]; if (!ex) return; m[ex.prim] = (m[ex.prim] || 0) + x.sets * 2; ex.sec.forEach((s) => { m[s] = (m[s] || 0) + x.sets; }); }); return Object.entries(m).sort((a, b) => b[1] - a[1]).map(([k]) => k); };
  const estMin = (list) => Math.round(list.reduce((a, x) => a + x.sets * 2.4, 4));
  const weekDone = () => { const wk = S.weekKey(); return S.state.workouts.filter((w) => w.d >= wk).length; };
  const ring = (val, max, size, label) => { const r = size / 2 - 4, C = 2 * Math.PI * r, p = Math.max(0, Math.min(1, val / max)); return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true" style="transform:rotate(-90deg)"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--track)" stroke-width="6"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${label || 'var(--peach)'}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(C * p).toFixed(1)} ${C.toFixed(1)}"/></svg>`; };
  const verdict = (sc) => sc >= 85 ? 'Equilibrado' : sc >= 65 ? 'Bom, com ajustes' : 'Precisa de ajustes';

  // ---------- estado do corpo para o treino escolhido ----------
  const bodyState = (k) => {
    const rec = S.recovery(), load = S.bodyLoad(), today = new Set(sesMuscles(k));
    const lows = [...today].filter((m) => rec[m] < 75).sort((a, b) => rec[a] - rec[b]);
    let head, sub, tone;
    if (load > 80) { head = 'Hoje é dia de descanso'; sub = 'Seu corpo está com carga alta. Faça só mobilidade ou uma caminhada leve.'; tone = 'bad'; }
    else if (lows.length) { head = `Vá com calma: ${D.MUSCLES[lows[0]].toLowerCase()}`; sub = `${D.MUSCLES[lows[0]]} está ${rec[lows[0]]}% recuperado. Faça uma série a menos nos exercícios dele.`; tone = 'warn'; }
    else { head = `Pronto para o Treino ${k}`; sub = 'Os músculos de hoje estão recuperados. Pode ir com tudo.'; tone = 'good'; }
    return { rec, load, today, lows, head, sub, tone };
  };
  const mapFor = (b, w) => SK() ? SK().bodyMap(null, null, { w, act: 'tm-mus', sel: U.tmMus, color: (m) => {
    const t = b.today.has(m), low = b.rec[m] < 75;
    if (t && low) return ['#2F54EB', '#FF8A7A'];
    if (t) return '#FF8A7A';
    if (low) return '#2F54EB';
    return '#3E424B';
  } }) : '';

  // ---------- tela principal ----------
  R.treino = () => {
    const st = S.state, plan = st.plan, keys = Object.keys(plan.sessions);
    if (!picked()) return R.treinoEscolha();
    if (!U.trTouched || !keys.includes(U.ses)) U.ses = S.nextSession();
    const k = U.ses, list = plan.sessions[k] || [], next = S.nextSession(), b = bodyState(k), a = S.analyze(plan);
    const done = weekDone(), per = S.plannedPerWeek(), L = st.live;
    const card = (key) => { const l = plan.sessions[key] || [], ms = sesMuscles(key).slice(0, 3).map((m) => D.MUSCLES[m]); return `<button type="button" class="ses${key === k ? ' on' : ''}" role="tab" aria-selected="${key === k}" data-a="tr-day" data-v="${key}"><span class="ses-k">${key}</span><span class="ses-t">${key === next ? 'Próximo' : 'Treino ' + key}</span><span class="ses-m">${ms.join(', ') || 'Sem exercícios'}</span><span class="ses-n">${l.length} exerc. · ~${estMin(l)} min</span></button>`; };
    const sel = U.tmMus && D.MUSCLES[U.tmMus] ? U.tmMus : null;
    const selLine = sel ? `<p class="tm-sel" role="status"><b>${D.MUSCLES[sel]}</b> · ${b.today.has(sel) ? 'treina hoje' : 'fora do treino de hoje'} · ${b.rec[sel]}% recuperado</p>` : '<p class="tm-sel sub">Toque num músculo para ver como ele está.</p>';
    const peak = (id) => { const T = window.PMove && window.PMove.timeline(id); return T ? T.go + T.hold * 0.5 : 1; };
    const row = (x, i) => { const ex = D.EX[x.id]; if (!ex) return ''; const has = window.PMove && window.PMove.has(x.id);
      return `<div class="tex">${has ? `<a class="tex-fig" href="#execucao" data-a="mv-open" data-v="${x.id}" aria-label="Ver o movimento de ${e(ex.name)}"><svg viewBox="20 40 220 190" aria-hidden="true">${window.PMove.frame(x.id, peak(x.id)).svg}</svg></a>` : `<span class="tex-fig"></span>`}
        <div class="grow"><span class="t">${e(ex.name)}</span><span class="s">${D.MUSCLES[ex.prim]}${b.today.has(ex.prim) && b.rec[ex.prim] < 75 ? ' · <b class="warn">recuperando</b>' : ''}</span></div>
        <button class="chip" data-a="tr-ex" data-v="${i}" aria-label="Editar ${e(ex.name)}"><b>${x.sets}×${e(x.reps)}</b>${x.kg ? '<span class="sub">· ' + S.fmt(x.kg, 1) + ' kg</span>' : ''}</button></div>`; };
    return `<section class="hero tr-hero">${V.blobs([[150, 20, 260, 280, '#2F54EB', .5], [200, 230, 150, 150, '#FF8A7A', .35]])}${V.top(['Treino', e(st.planSrc || 'Meu treino'), done + ' de ' + per + ' na semana'])}
        <div class="ses-row" role="tablist" aria-label="Treinos do seu plano">${keys.map(card).join('')}</div>
        <div class="tm-card">
          <div class="tm-map">${mapFor(b, 120)}</div>
          <div class="tm-txt"><span class="tm-tone ${b.tone}"></span><h2>${b.head}</h2><p>${b.sub}</p>
            <div class="tm-leg"><span><i class="t"></i>Treina hoje</span><span><i class="r"></i>Recuperando</span></div>
            <a class="link" href="#corpo">Ver meu corpo inteiro</a></div>
          ${selLine}
        </div>
        ${L ? `<a class="btn cob tr-go" href="#sessao">Continuar Treino ${L.ses}</a>` : `<button class="btn cob tr-go" data-a="tr-go" data-v="${k}"><svg width="16" height="16" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>Começar Treino ${k}</button>`}
      </section>
      <div class="wrap">
        <section class="sec">${V.sechead('Exercícios do Treino ' + k, 'toque no boneco para ver')}${list.length ? list.map(row).join('') : '<p class="empty">Nenhum exercício neste treino ainda.</p>'}<button class="btn ghost sm" data-a="tr-pick">+ Adicionar exercício</button></section>
        <a class="eq-card" href="#plano"><span class="eq-ring">${ring(a.score, 100, 64)}<b>${a.score}</b></span><span class="grow"><span class="t">Equilíbrio do plano · ${verdict(a.score)}</span><span class="s">Nota de 0 a 100 para o plano todo: se cada músculo recebe séries na medida certa, sem riscos para as costas e com descanso entre os treinos.</span>${a.flags.length ? `<span class="eq-fix">${a.flags.length} ${a.flags.length > 1 ? 'ajustes sugeridos' : 'ajuste sugerido'}</span>` : ''}</span></a>
        <section class="sec" style="gap:0"><a class="row" href="#plano"><div class="grow"><span class="t">Editar o plano</span><span class="s">Treinos, vezes por semana e séries por músculo</span></div><span class="sub">›</span></a><a class="row" href="#planos"><div class="grow"><span class="t">Trocar de plano</span><span class="s">Especialistas e treinos de atletas</span></div><span class="sub">›</span></a><a class="row" href="#historico" data-a="hist-go" data-v="workouts"><div class="grow"><span class="t">Histórico de treinos</span><span class="s">Ver, editar ou apagar</span></div><span class="sub">›</span></a></section>
      </div>${U.exSheet != null && R.exSheet ? R.exSheet() : ''}${U.picker ? R.picker() : ''}`;
  };
  H['tr-day'] = (k) => { U.ses = k; U.trTouched = true; };
  H['tm-mus'] = (m) => { U.tmMus = U.tmMus === m ? null : m; };
  H['tr-go'] = (k) => { H['live-start'](k); location.hash = 'sessao'; return false; };

  // ---------- primeira vez: escolher o plano ----------
  R.treinoEscolha = () => `<section class="hero">${V.blobs([[120, 30, 280, 280, '#2F54EB', .5]])}${V.top(['Treino', 'Comece aqui', ''])}<h1 class="h1">Escolha seu treino.</h1><p class="lead" style="margin:0">Depois de escolher, esta tela mostra só o treino do dia e como o seu corpo está.</p></section>
    <div class="wrap"><div class="pick3">
      <a class="pk" href="#planos"><b>Planos de especialistas</b><span>Para iniciantes, hipertrofia e força, com séries e descanso já calculados.</span></a>
      <a class="pk" href="#famosos"><b>Treine como um atleta</b><span>Rotinas inspiradas em atletas, ajustadas ao seu nível.</span></a>
      <a class="pk" href="#plano" data-a="tr-mine"><b>Montar o meu</b><span>Comece do zero e o app avisa se algo estiver desequilibrado.</span></a></div></div>`;
  H['tr-mine'] = () => { S.state.planPicked = true; S.commit(); return false; };

  // ---------- editar o plano (antes "Meu treino" + análise) ----------
  const stripHero = (html) => { const i = html.indexOf('<div class="wrap">'); let body = i >= 0 ? html.slice(i) : html; body = body.replace(/<a class="row" href="#historico"[\s\S]*?<\/a>/, '').replace(/<a class="btn cob" href="#sessao">[\s\S]*?<\/a>/, ''); return body; };
  R.plano = () => {
    U.treinoTab = 'meu'; const keys = Object.keys(S.state.plan.sessions); if (!keys.includes(U.ses)) U.ses = keys[0];
    const a = S.analyze(S.state.plan), body = stripHero(oldTreino());
    return `<section class="hero">${V.top([V.back('treino', 'Treino'), 'Editar o plano', ''])}<div class="eq-head"><span class="eq-ring">${ring(a.score, 100, 84)}<b>${a.score}</b></span><div><h1 class="h2" style="margin:0">Equilíbrio do plano</h1><p class="note" style="margin:4px 0 0">${verdict(a.score)}. A nota cai quando um músculo fica com séries de menos ou de mais, quando dois exercícios pesados para a lombar caem no mesmo dia ou quando falta descanso.</p></div></div></section>${body}`;
  };
  // ---------- trocar de plano ----------
  R.planos = () => { U.treinoTab = 'esp'; const body = stripHero(oldTreino());
    return `<section class="hero">${V.top([V.back('treino', 'Treino'), 'Trocar de plano', ''])}<h1 class="h1">Planos prontos.</h1><p class="lead" style="margin:0">Ao escolher um, o seu plano atual fica guardado e dá para voltar.</p><a class="row" href="#famosos" style="margin-top:8px"><div class="grow"><span class="t">Treine como um atleta</span><span class="s">Rotinas inspiradas em atletas</span></div><span class="sub">›</span></a></section>${body}`; };
  const tpl0 = H['tr-tpl']; H['tr-tpl'] = (id) => { tpl0(id); S.state.planPicked = true; S.commit(); location.hash = 'treino'; return false; };
  const fam0 = H['fam-use']; H['fam-use'] = () => { fam0(); S.state.planPicked = true; S.commit(); };
})();

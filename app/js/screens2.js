// Pulse — telas: treino, famosos, treino ao vivo, corrida
window.PR = window.PR || {}; window.PH = window.PH || {};
(function (R, H) {
  const S = window.PS, D = window.PD, V = window.PV, U = window.PV.U, e = V.e;

  // ---------------- TREINO ----------------
  R.treino = () => {
    const st = S.state, plan = st.plan, a = S.analyze(plan);
    const keys = Object.keys(plan.sessions); if (!keys.includes(U.ses)) U.ses = keys[0];
    const tab = U.treinoTab;
    let body = '';
    if (tab === 'meu') {
      const list = plan.sessions[U.ses] || [];
      body = `<section class="sec" style="gap:10px"><div style="display:flex;gap:8px;align-items:center">${V.seg(keys.map((k) => [k, 'Treino ' + k]), 'tr-ses', U.ses, keys.length)}<button class="chip" data-a="tr-addses" aria-label="Novo treino">+</button></div>
        <div style="display:flex;justify-content:space-between;align-items:center"><span class="note">Vezes por semana</span><div style="display:flex;align-items:center;gap:8px"><button class="chip" style="width:36px;justify-content:center" data-a="tr-times" data-v="-1" aria-label="Menos vezes">−</button><b>${plan.perWeek[U.ses] || 1}×</b><button class="chip" style="width:36px;justify-content:center" data-a="tr-times" data-v="1" aria-label="Mais vezes">+</button></div></div></section>
        <section class="sec">${V.sechead('Exercícios · treino ' + U.ses, 'séries × reps')}${list.length ? list.map((x, i) => { const ex = D.EX[x.id]; const fl = a.flags.find((f) => f.ses === U.ses && (f.ids || []).includes(x.id)); return `<div class="row"><span class="lbl" style="width:22px;color:${fl ? 'var(--' + fl.c + ')' : 'var(--cobt)'}">${String(i + 1).padStart(2, '0')}</span><div class="grow"><span class="t">${e(ex ? ex.name : x.id)}</span><span class="s">${ex ? D.MUSCLES[ex.prim] + (ex.comp ? ' · composto' : ' · isolado') : ''}</span></div><div style="display:flex;align-items:center;gap:4px"><button class="chip" style="width:32px;padding:0;justify-content:center" data-a="tr-sets" data-v="${i}:-1" aria-label="Menos séries">−</button><b style="min-width:52px;text-align:center">${x.sets}×${e(x.reps)}</b><button class="chip" style="width:32px;padding:0;justify-content:center" data-a="tr-sets" data-v="${i}:1" aria-label="Mais séries">+</button><button class="chip" style="width:32px;padding:0;justify-content:center" data-a="tr-rm" data-v="${i}" aria-label="Remover">×</button></div></div>`; }).join('') : '<p class="empty">Treino vazio. Adicione exercícios.</p>'}<button class="link" data-a="tr-pick">+ Adicionar exercício</button></section>
        ${a.flags.length ? `<section class="sec">${V.sechead('Análise do seu treino')}${a.flags.map((f) => `<div style="display:flex;flex-direction:column;gap:4px;padding:14px 0;border-bottom:1px solid var(--rule2)">${V.lbl(f.kind, '', 'color:var(--' + (f.c === 'ink' ? 'sub2' : f.c) + ')')}<b style="font-size:17px;letter-spacing:-.02em">${e(f.title)}</b><span class="note">${e(f.body)}</span></div>`).join('')}</section>` : `<section class="sec">${V.sechead('Análise do seu treino')}<p class="empty" style="color:var(--good)">Nada redundante, perigoso ou faltando. Bom treino!</p></section>`}
        <section class="sec" style="gap:10px">${V.sechead('Séries por semana', 'ideal 10–20')}${['peito', 'dorsais', 'ombros', 'quadriceps', 'posteriores', 'gluteos', 'biceps', 'triceps'].map((m) => { const n = a.weekly[m]; const c = n > 20 ? 'var(--warn)' : n < 10 ? 'var(--bad)' : 'var(--cobt)'; return `<div style="display:grid;grid-template-columns:96px 1fr 34px;gap:10px;align-items:center"><span style="font-size:14px;font-weight:600">${D.MUSCLES[m]}</span><div style="height:10px;background:var(--track);position:relative"><i style="position:absolute;left:40%;width:40%;top:0;bottom:0;background:rgba(47,84,235,.12)"></i><i style="position:absolute;left:0;top:3px;bottom:3px;width:${S.clamp(n / 25 * 100, 0, 100)}%;background:${c}"></i></div><b style="text-align:right;color:${c}">${S.fmt(n, 1)}</b></div>`; }).join('')}</section>
        <div class="grid2"><button class="btn ghost" data-a="tr-reset">Voltar ao meu</button><button class="btn" data-a="tr-fix" ${a.flags.some((f) => f.fix) ? '' : 'disabled'}>Aplicar sugestões</button></div>`;
    } else if (tab === 'esp') {
      body = `<section class="sec">${V.sechead('Planos de especialistas')}${D.TEMPLATES.map((t) => `<div style="padding:14px 0;border-bottom:1px solid var(--rule2);display:flex;flex-direction:column;gap:6px"><b style="font-size:18px">${t.name}</b><span class="note">${t.note}</span><span class="sub" style="font-size:13px">${Object.entries(t.sessions).map(([k, l]) => k + ': ' + l.map((x) => D.EX[x.id].name).join(', ')).join(' · ')}</span><button class="btn sm" data-a="tr-tpl" data-v="${t.id}">Usar este plano</button></div>`).join('')}</section>`;
    }
    return `<section class="hero">${V.blobs([[150, 40, 260, 300, '#2F54EB', .55], [180, 240, 140, 140, '#FF8A7A', .4]])}${V.top(['Treino', st.planSrc, S.plannedPerWeek() + '× por semana'])}
      <div style="display:flex;align-items:baseline;gap:10px;margin-top:16px"><span class="num" style="font-size:88px;letter-spacing:-.05em">${a.score}</span><div style="display:flex;flex-direction:column;gap:2px">${V.lbl('Potencial de<br>evolução')}<span class="sub2" style="font-size:13px">${a.score >= 85 ? 'Equilibrado e progressivo' : a.score >= 65 ? 'Vai evoluir, com ajustes' : 'Precisa de ajustes'}</span></div></div>
      <div style="margin-top:14px">${V.seg([['esp', 'Especialistas'], ['meu', 'Meu treino'], ['fam', 'Famosos']], 'tr-tab', tab)}</div></section>
    <div class="wrap">${body}<a class="btn cob" href="#sessao"><svg width="16" height="16" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>Começar treino ${S.nextSession()}</a></div>
    ${U.picker ? R.picker() : ''}`;
  };
  R.picker = () => { const q = (U.pickQ || '').toLowerCase(); const list = Object.values(D.EX).filter((x) => !q || x.name.toLowerCase().includes(q) || D.MUSCLES[x.prim].toLowerCase().includes(q)); return `<div class="sheet" data-a="tr-pick-bg"><div role="dialog" aria-label="Adicionar exercício"><span class="lbl">Adicionar ao treino ${U.ses}</span><input id="pick-q" class="input" placeholder="Buscar por nome ou músculo" data-f="pickQ" data-live="1" value="${e(U.pickQ || '')}"><div>${list.map((x) => `<button class="row" style="width:100%;border:0;border-bottom:1px solid var(--rule2);background:none;text-align:left" data-a="tr-add" data-v="${x.id}"><div class="grow"><span class="t">${x.name}</span><span class="s">${D.MUSCLES[x.prim]}${x.sec.length ? ' + ' + x.sec.map((s) => D.MUSCLES[s].toLowerCase()).join(', ') : ''}</span></div><span class="cob">+</span></button>`).join('')}</div><button class="btn ghost" data-a="tr-pick-close">Fechar</button></div></div>`; };
  H['tr-tab'] = (v) => { if (v === 'fam') { location.hash = 'famosos'; return; } U.treinoTab = v; };
  H['tr-ses'] = (v) => { U.ses = v; };
  H['tr-addses'] = () => { const keys = Object.keys(S.state.plan.sessions); if (keys.length >= 5) return; const k = 'ABCDE'[keys.length]; S.state.plan.sessions[k] = []; S.state.plan.perWeek[k] = 1; U.ses = k; S.commit(); };
  H['tr-times'] = (v) => { const p = S.state.plan; p.perWeek[U.ses] = S.clamp((p.perWeek[U.ses] || 1) + +v, 0, 4); if (p.perWeek[U.ses] === 0 && !p.sessions[U.ses].length) { delete p.sessions[U.ses]; delete p.perWeek[U.ses]; } S.state.planSrc = 'Meu treino'; S.commit(); };
  H['tr-sets'] = (v) => { const [i, d] = v.split(':').map(Number); const x = S.state.plan.sessions[U.ses][i]; x.sets = S.clamp(x.sets + d, 1, 10); S.state.planSrc = 'Meu treino'; S.commit(); };
  H['tr-rm'] = (v) => { S.state.plan.sessions[U.ses].splice(+v, 1); S.state.planSrc = 'Meu treino'; S.commit(); };
  H['tr-pick'] = () => { U.picker = true; U.pickQ = ''; };
  H['tr-pick-close'] = () => { U.picker = false; };
  H['tr-pick-bg'] = (v, el, ev) => { if (ev.target === el) U.picker = false; else return false; };
  H['tr-add'] = (id) => { const x = D.EX[id]; S.state.plan.sessions[U.ses].push({ id, sets: 3, reps: x.bw && x.pattern === 'core' ? '40 s' : '10', kg: 0 }); U.picker = false; S.state.planSrc = 'Meu treino'; S.commit(); };
  H['tr-fix'] = () => { S.state.plan = S.applyFixes(S.state.plan); S.state.planSrc = 'Meu treino (ajustado)'; S.commit(); window.PApp.toast('Sugestões aplicadas.'); };
  H['tr-reset'] = () => { if (U.planBackup) { S.state.plan = U.planBackup; S.commit(); } };
  H['tr-tpl'] = (id) => { const t = D.TEMPLATES.find((x) => x.id === id); U.planBackup = JSON.parse(JSON.stringify(S.state.plan)); S.state.plan = JSON.parse(JSON.stringify({ perWeek: t.perWeek, sessions: t.sessions })); S.state.planSrc = t.name; U.treinoTab = 'meu'; U.ses = 'A'; S.commit(); window.PApp.toast('Plano aplicado.'); };

  // ---------------- FAMOSOS ----------------
  R.famosos = () => {
    const f = D.FAMOUS[U.famous];
    return `<section class="hero">${V.blobs([[0, 120, 390, 180, f.color, .35]])}${V.top([V.back('treino', 'Treino'), 'Treine como', ''])}<h1 class="h1">${e(f.name)}.</h1>${V.lbl(f.label, 'sub')}
      <div class="grid3" style="margin-top:16px">${Object.entries(D.FAMOUS).map(([id, x]) => `<button class="chip" style="height:44px;justify-content:center" aria-pressed="${id === U.famous}" data-a="fam" data-v="${id}">${x.name}</button>`).join('')}</div></section>
    <div class="wrap"><section class="sec" style="gap:10px">${V.sechead(f.sport)}<h2 class="h2">${f.title}</h2><p class="note" style="margin:0">${f.summary}</p>${f.days.map(([k, v]) => `<div class="row"><span class="lbl cob" style="width:72px">${k}</span><span style="flex:1;font-size:15px">${v}</span></div>`).join('')}</section>
      <section class="sec" style="gap:10px">${V.sechead('Versão para você')}<p class="note" style="margin:0">${f.adapt}</p><span class="sub" style="font-size:12px">Baseado em relatos públicos da rotina do atleta. Ajustado ao seu nível e à sua agenda.</span></section>
      <button class="btn" data-a="fam-use">Usar como base do meu treino</button></div>`;
  };
  H.fam = (v) => { U.famous = v; };
  H['fam-use'] = () => { const f = D.FAMOUS[U.famous]; U.planBackup = JSON.parse(JSON.stringify(S.state.plan)); S.state.plan = JSON.parse(JSON.stringify(f.plan)); S.state.planSrc = 'Inspirado em ' + f.name; U.treinoTab = 'meu'; U.ses = 'A'; S.commit(); location.hash = 'treino'; };

  // ---------------- TREINO AO VIVO ----------------
  R.sessao = () => {
    const st = S.state, L = st.live;
    if (!L) {
      const next = S.nextSession(), keys = Object.keys(st.plan.sessions);
      return `<section class="hero">${V.blobs([[20, 60, 320, 260, '#2F54EB', .45]])}${V.top([V.back('treino', 'Treino'), 'Treino ao vivo', ''])}<h1 class="h1">Qual treino<br>hoje?</h1>
        <div class="chips" style="margin-top:10px">${keys.map((k) => V.chip('Treino ' + k + (k === next ? ' · próximo' : ''), 'live-start', k, k === next)).join('')}</div></section>
        <div class="wrap"><section class="sec">${V.sechead('Como os pontos são contados')}${[['Força', '1 ponto a cada 100 kg movidos (peso × repetições).'], ['Recorde', '+15 quando seu 1RM estimado passa o seu melhor.'], ['Progressão', '+10% na sessão se o volume superar a última vez.'], ['Peso corporal', 'Em flexão, barra e prancha, o seu peso conta como carga.']].map(([k, v]) => `<div class="row"><span class="lbl cob" style="width:84px">${k}</span><span class="note" style="flex:1">${v}</span></div>`).join('')}</section></div>`;
    }
    const list = st.plan.sessions[L.ses] || [], cur = list[L.i] || list[0], ex = cur ? D.EX[cur.id] : null;
    const sets = (cur && L.sets[cur.id]) || [], prev = cur ? (S.lastSets(cur.id) || []) : [];
    const best = cur ? S.bestE1rm(cur.id) : 0;
    const bwKg = st.profile ? st.profile.w : 70;
    const kgEff = (kg) => ex && ex.bw ? bwKg + kg : kg;
    const curE = S.e1rm(kgEff(L.kg), L.reps), isPR = best > 0 && curE > best && !L.pr[cur.id];
    let pts = 0, vol = 0; Object.entries(L.sets).forEach(([id, ss]) => { const x = D.EX[id]; ss.forEach(([kg, r]) => { const k = x && x.bw ? bwKg + kg : kg; pts += S.setPts(k, r); vol += k * r; }); });
    pts += Object.keys(L.pr).length * 15;
    const min = Math.floor((Date.now() - L.start) / 60000);
    return `<section class="hero">${V.blobs([[20, 60, 320, 260, '#2F54EB', .45]])}${V.top([V.back('treino', 'Treino'), 'Treino ' + L.ses + ' · ao vivo', min + ' min'])}
      <div style="display:flex;align-items:baseline;gap:8px;margin-top:16px"><span class="big">${S.fmt(pts)}</span>${V.lbl('pontos', 'sub')}</div><div class="grid2" style="margin-top:6px"><div>${V.lbl('Volume', 'sub')}<br><b style="font-size:18px">${S.fmt(vol)} kg</b></div><div>${V.lbl('Séries', 'sub')}<br><b style="font-size:18px">${Object.values(L.sets).reduce((a, s) => a + s.length, 0)} de ${list.reduce((a, x) => a + x.sets, 0)}</b></div></div></section>
    <div class="wrap">
      ${cur ? `<section class="sec" style="gap:10px"><div style="display:flex;justify-content:space-between;align-items:baseline"><h2 class="h2">${e(ex.name)}</h2><span class="sub" style="font-size:12px">meta ${cur.sets}×${e(cur.reps)}</span></div>
        <div style="display:grid;grid-template-columns:40px 1fr 1fr 1fr 48px;gap:6px" class="lbl sub"><span>Série</span><span>Anterior</span><span>Hoje</span><span>1RM est.</span><span style="text-align:right">Pts</span></div>
        ${sets.map(([kg, r], i) => `<div style="display:grid;grid-template-columns:40px 1fr 1fr 1fr 48px;gap:6px;align-items:center;min-height:36px;border-top:1px solid var(--rule2);font-size:14px"><b>${i + 1}</b><span class="sub">${prev[i] ? S.fmt(prev[i][0], 1) + '×' + prev[i][1] : '—'}</span><b>${S.fmt(kg, 1)}×${r}</b><span class="sub">${S.fmt(S.e1rm(kgEff(kg), r), 1)}</span><b class="cob" style="text-align:right">+${S.fmt(S.setPts(kgEff(kg), r), 1)}</b></div>`).join('')}
        <div style="border-radius:20px;background:rgba(47,84,235,.08);padding:12px;display:flex;flex-direction:column;gap:10px"><b style="font-size:13px">Série ${sets.length + 1}${prev[sets.length] ? ' · anterior ' + S.fmt(prev[sets.length][0], 1) + '×' + prev[sets.length][1] : ''}</b>
          <div class="grid2">${V.stepper(ex.bw ? 'Carga extra (kg)' : 'Peso (kg)', S.fmt(L.kg, 1), 'live-kg', 2.5)}${V.stepper('Repetições', L.reps, 'live-reps', 1)}</div>
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:13px"><span class="sub2">1RM estimado <b style="color:var(--ink)">${S.fmt(curE, 1)} kg</b>${best ? ' · melhor ' + S.fmt(best, 1) : ''}</span>${isPR ? '<span class="pill" style="background:#FF9F0A;color:#fff">Recorde! +15</span>' : ''}</div>
          <button class="btn" data-a="live-set">Concluir série · +${S.fmt(S.setPts(kgEff(L.kg), L.reps) + (isPR ? 15 : 0), 1)} pts</button></div></section>` : ''}
      <section class="sec">${V.sechead('Exercícios')}${list.map((x, i) => { const d = (L.sets[x.id] || []).length; return `<button class="row" style="width:100%;border:0;border-bottom:1px solid var(--rule2);background:${i === L.i ? 'rgba(47,84,235,.07)' : 'none'};text-align:left;padding:10px 6px" data-a="live-go" data-v="${i}"><span class="dot" style="background:${d >= x.sets ? 'var(--good)' : d ? '#FF9F0A' : 'var(--track)'}"></span><div class="grow"><span class="t">${e(D.EX[x.id].name)}</span><span class="s">${d} de ${x.sets} séries · ${x.sets}×${e(x.reps)}</span></div></button>`; }).join('')}</section>
      <div class="grid2"><button class="btn ghost" data-a="live-cancel">Cancelar</button><button class="btn cob" data-a="live-finish">Finalizar treino</button></div>
    </div>`;
  };
  const setDefaults = (L) => { const st = S.state, list = st.plan.sessions[L.ses] || [], cur = list[L.i]; if (!cur) return; const done = L.sets[cur.id] || [], prev = S.lastSets(cur.id) || []; const ref = done[done.length - 1] || prev[done.length] || prev[prev.length - 1]; L.kg = ref ? ref[0] : (cur.kg || 0); L.reps = ref ? ref[1] : (parseInt(cur.reps) || 10); };
  H['live-start'] = (k) => { const L = { ses: k, i: 0, sets: {}, pr: {}, kg: 0, reps: 10, start: Date.now() }; setDefaults(L); S.state.live = L; S.commit(); };
  H['live-kg'] = (v) => { const L = S.state.live; L.kg = Math.max(0, +(L.kg + +v).toFixed(1)); };
  H['live-reps'] = (v) => { const L = S.state.live; L.reps = Math.max(1, L.reps + +v); };
  H['live-go'] = (v) => { const L = S.state.live; L.i = +v; setDefaults(L); };
  H['live-set'] = () => {
    const st = S.state, L = st.live, list = st.plan.sessions[L.ses], cur = list[L.i], ex = D.EX[cur.id];
    const bwKg = st.profile ? st.profile.w : 70, k = ex.bw ? bwKg + L.kg : L.kg;
    const best = S.bestE1rm(cur.id);
    if (best > 0 && S.e1rm(k, L.reps) > best && !L.pr[cur.id]) { L.pr[cur.id] = 1; window.PApp.toast('Recorde pessoal! +15 pts', 'jump'); }
    (L.sets[cur.id] = L.sets[cur.id] || []).push([L.kg, L.reps]);
    if (L.sets[cur.id].length >= cur.sets && L.i < list.length - 1) { L.i++; setDefaults(L); }
    S.commit();
  };
  H['live-cancel'] = () => { S.state.live = null; S.commit(); location.hash = 'treino'; };
  H['live-finish'] = () => {
    const st = S.state, L = st.live; const bwKg = st.profile ? st.profile.w : 70;
    const ex = Object.entries(L.sets).filter(([, s]) => s.length).map(([id, sets]) => ({ id, sets: sets.map(([kg, r]) => [D.EX[id].bw ? bwKg + kg : kg, r]) }));
    if (!ex.length) { window.PApp.toast('Registre pelo menos uma série.'); return; }
    let pts = 0, vol = 0, n = 0; ex.forEach((x) => x.sets.forEach(([kg, r]) => { pts += S.setPts(kg, r); vol += kg * r; n++; }));
    pts += Object.keys(L.pr).length * 15;
    const last = [...st.workouts].reverse().find((w) => w.ses === L.ses);
    if (last && vol > last.vol) pts *= 1.1;
    pts = Math.round(pts);
    const d = S.today(), now = new Date();
    st.workouts.push({ id: S.uid(), d, ts: Date.now(), ses: L.ses, ex, pts, vol: Math.round(vol), min: Math.round((Date.now() - L.start) / 60000) });
    st.stats.sets += n; st.stats.prs += Object.keys(L.pr).length; if (new Date(L.start).getHours() < 7) st.stats.early++;
    st.stats.maxStreak = Math.max(st.stats.maxStreak || 0, S.streak());
    S.addXP(pts); st.live = null;
    S.commit({ months: [S.month(d)] });
    window.PApp.toast(`Treino salvo: +${pts} pontos${last && vol > last.vol ? ' (bônus de progressão)' : ''}.`, 'happy');
    location.hash = 'corpo';
  };

  // ---------------- CORRIDA ----------------
  R.corrida = () => {
    const st = S.state, rl = st.runLive, el = rl ? (rl.acc + (rl.running ? Date.now() - rl.t0 : 0)) / 1000 : 0;
    const runs = st.runs, last = runs[runs.length - 1];
    const avg = S.avgPace(), kmM = S.kmMonth();
    const best5 = runs.filter((r) => r.km >= 5).reduce((b, r) => (!b || r.sec / r.km < b.sec / b.km) ? r : b, null);
    let ghost = '';
    if (last && runs.length > 1) {
      const g = runs.slice(0, -1).filter((r) => Math.abs(r.km - last.km) / last.km <= 0.25).sort((a, b) => a.sec / a.km - b.sec / b.km)[0];
      if (g) { const diff = (last.km - last.sec / (g.sec / g.km)) * 1000; ghost = `<div class="row"><div class="grow"><span class="t">vs. seu fantasma de ${V.dm(g.d)}</span><span class="s">${S.fmt(g.km, 1)} km a ${S.pace(g.sec, g.km)} /km</span></div><b style="color:var(--${diff >= 0 ? 'good' : 'bad'})">${diff >= 0 ? '+' : ''}${S.fmt(diff)} m</b></div>`; }
    }
    const f = U.runForm;
    const week = runs.filter((r) => S.inWeek(r.d));
    const plan = [['Rodagem leve', 'Z2 · conversa fácil', 0.3], ['Intervalado', '6× 800 m forte · 2 min trote', 0.2], ['Ritmo', 'contínuo, um pouco abaixo do seu pace', 0.2], ['Longão', 'o mais longo da semana, leve', 0.3]];
    const wkGoal = st.goals.km / 4.3;
    return `<section class="hero dark" style="padding-bottom:22px">${V.blobs([[40, 110, 300, 300, '#2F54EB', .7]])}${V.top(['Corrida', rl ? (rl.running ? '● Correndo' : 'Pausado') : 'Pronto', S.fmt(kmM, 1) + ' km no mês'])}
      <div style="margin-top:18px"><span class="num" id="run-clock" style="font-size:clamp(72px,24vw,112px);letter-spacing:-.06em">${S.hhmm(el)}</span><br>${V.lbl('cronômetro', 'sub')}</div>
      <div class="grid2" style="margin-top:16px">${rl ? `<button class="btn" style="background:#F5F5F7;color:#141416" data-a="run-toggle">${rl.running ? 'Pausar' : 'Continuar'}</button><button class="btn ghost" style="color:#fff;border-color:rgba(255,255,255,.3)" data-a="run-stop">Terminar</button>` : `<button class="btn" style="background:#F5F5F7;color:#141416;grid-column:span 2" data-a="run-start">Começar a correr</button>`}</div>
      <p class="note" style="color:#A1A1A6;font-size:12px;margin:10px 0 0">O app não acessa o GPS do celular: ao terminar, você informa a distância do relógio ou do app de corrida.</p></section>
    <div class="wrap">
      ${rl && !rl.running && rl.acc > 0 ? `<section class="sec" style="gap:10px">${V.sechead('Quantos km você correu?')}<label class="field">Distância (km)<input id="run-km" type="number" inputmode="decimal" step="0.01" data-f="runForm.km" value="${e(f.km)}"></label><button class="btn cob" data-a="run-save-live">Salvar corrida de ${S.hhmm(el)}</button></section>` : ''}
      <section class="sec" style="gap:10px">${V.sechead('Registrar corrida feita')}<div class="grid3"><label class="field">Km<input type="number" inputmode="decimal" step="0.01" data-f="runForm.km" value="${e(f.km)}"></label><label class="field">Min<input type="number" inputmode="numeric" data-f="runForm.mm" value="${e(f.mm)}"></label><label class="field">Seg<input type="number" inputmode="numeric" data-f="runForm.ss" value="${e(f.ss)}"></label></div><button class="btn" data-a="run-save">Salvar</button></section>
      ${last ? `<section class="sec">${V.sechead('Última corrida', V.dm(last.d))}<div class="grid3" style="padding:10px 0">${[['Distância', S.fmt(last.km, 2) + ' km'], ['Pace', S.pace(last.sec, last.km)], ['Pontos', '+' + last.pts]].map(([k, v]) => `<div>${V.lbl(k, 'sub')}<br><b style="font-size:22px;letter-spacing:-.02em">${v}</b></div>`).join('')}</div>${ghost}${avg ? `<div class="row"><div class="grow"><span class="t">vs. seu pace médio</span><span class="s">média das últimas corridas: ${S.hhmm(avg)} /km</span></div><b style="color:var(--${last.sec / last.km <= avg ? 'good' : 'bad'})">${last.sec / last.km <= avg ? '−' : '+'}${Math.abs(Math.round(last.sec / last.km - avg))} s/km</b></div>` : ''}${best5 ? `<div class="row"><div class="grow"><span class="t">Seu melhor pace (5 km ou mais)</span><span class="s">${V.dm(best5.d)} · ${S.fmt(best5.km, 1)} km</span></div><b>${S.pace(best5.sec, best5.km)}</b></div>` : ''}</section>` : '<p class="empty">Nenhuma corrida ainda. Sua primeira corrida vira o seu “fantasma” para as próximas.</p>'}
      <section class="sec">${V.sechead('Sua semana de corrida', S.fmt(week.reduce((a, r) => a + r.km, 0), 1) + ' de ' + S.fmt(wkGoal, 1) + ' km')}${plan.map(([t, s, frac], i) => { const done = week[i]; return `<div class="row"><span class="lbl sub" style="width:20px">${i + 1}</span><div class="grow"><span class="t">${t}${done ? ' · ' + S.fmt(done.km, 1) + ' km' : ''}</span><span class="s">${s} · ~${S.fmt(wkGoal * frac, 1)} km</span></div>${V.lbl(done ? 'Feito' : 'Previsto', done ? 'good' : 'sub')}</div>`; }).join('')}</section>
      <section class="sec">${V.sechead('Como os pontos são contados')}<p class="note">10 pontos por km, mais um bônus quando você corre abaixo do seu pace médio. Recorde de pace em 5 km ou mais conta para a medalha do mascote.</p></section>
      ${runs.length ? `<section class="sec">${V.sechead('Histórico')}${runs.slice(-8).reverse().map((r) => `<div class="row"><div class="grow"><span class="t">${S.fmt(r.km, 2)} km · ${S.hhmm(r.sec)}</span><span class="s">${V.dm(r.d)} · ${S.pace(r.sec, r.km)} /km${r.pr ? ' · recorde' : ''}</span></div><b class="cob">+${r.pts}</b><button class="link" style="color:var(--bad);margin-left:8px" data-a="run-del" data-v="${r.id}" aria-label="Apagar corrida">×</button></div>`).join('')}</section>` : ''}
    </div>`;
  };
  H['run-start'] = () => { S.state.runLive = { t0: Date.now(), acc: 0, running: true }; S.commit(); };
  H['run-toggle'] = () => { const r = S.state.runLive; if (r.running) { r.acc += Date.now() - r.t0; r.running = false; } else { r.t0 = Date.now(); r.running = true; } S.commit(); };
  H['run-stop'] = () => { const r = S.state.runLive; if (r.running) { r.acc += Date.now() - r.t0; r.running = false; } S.commit(); setTimeout(() => { const el = document.getElementById('run-km'); if (el) el.focus(); }, 50); };
  const saveRun = (km, sec) => {
    const st = S.state; if (!(km > 0) || !(sec > 0)) { window.PApp.toast('Informe distância e tempo.'); return false; }
    const best5 = st.runs.filter((r) => r.km >= 5).reduce((b, r) => Math.min(b, r.sec / r.km), Infinity);
    const pr = km >= 5 && sec / km < best5 && best5 !== Infinity;
    const pts = S.runPts(km, sec) + (pr ? 15 : 0), d = S.today();
    st.runs.push({ id: S.uid(), d, ts: Date.now(), km: +km, sec: Math.round(sec), pts, pr });
    st.stats.runs++; st.stats.km += +km; if (pr) st.stats.prs++;
    st.stats.maxStreak = Math.max(st.stats.maxStreak || 0, S.streak());
    S.addXP(pts); U.runForm = { km: '', mm: '', ss: '' };
    S.commit({ months: [S.month(d)] });
    window.PApp.toast(`Corrida salva: +${pts} pontos${pr ? ' · recorde!' : ''}`, pr ? 'jump' : 'happy');
    return true;
  };
  H['run-save-live'] = () => { const r = S.state.runLive; if (saveRun(parseFloat(String(U.runForm.km).replace(',', '.')), r.acc / 1000)) { S.state.runLive = null; S.commit(); } };
  H['run-save'] = () => { const f = U.runForm; saveRun(parseFloat(String(f.km).replace(',', '.')), (+f.mm || 0) * 60 + (+f.ss || 0)); };
  H['run-del'] = (id) => { const r = S.state.runs.find((x) => x.id === id); if (!r) return; S.state.runs = S.state.runs.filter((x) => x.id !== id); S.addXP(-r.pts); S.state.stats.runs = Math.max(0, S.state.stats.runs - 1); S.state.stats.km = Math.max(0, S.state.stats.km - r.km); S.commit({ months: [S.month(r.d)] }); };
})(window.PR, window.PH);

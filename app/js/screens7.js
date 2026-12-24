// Pulse — treino ao vivo com o personagem como contador, "Como fazer" com o movimento animado,
// gravação da execução e, no Início, a semana com rostinhos e o treino em andamento.
(function () {
  const S = window.PS, V = window.PV, R = window.PR, H = window.PH, D = window.PD, U = V.U;
  const e = V.e, P = () => window.PApp;
  const goal = (reps) => { const m = String(reps || '10').match(/(\d+)\s*[–-]\s*(\d+)/); if (m) return [+m[1], +m[2]]; const n = parseInt(reps) || 10; return [n, n]; };
  const restSec = (ex, cur) => !ex ? 90 : ex.comp ? (parseInt(cur.reps) <= 6 ? 150 : 120) : 75;
  const liveCur = () => { const L = S.state.live; if (!L) return null; const list = S.state.plan.sessions[L.ses] || []; const cur = list[L.i] || list[0]; return cur ? { L, list, cur, ex: D.EX[cur.id] } : null; };
  const recInput = (label, cls) => `<label class="${cls}"><input type="file" accept="video/*" capture="environment" data-file="rec-set" class="sr">${label}</label>`;

  // ---------- arco de meta sobre o personagem ----------
  const ring = (reps, [gmin, gmax]) => {
    const cx = 160, cy = 178, r = 146, top = Math.max(gmax + 2, reps);
    const ang = (v) => Math.PI - Math.min(1, v / top) * Math.PI;
    const ptA = (a, rr = r) => [cx + Math.cos(a) * rr, cy - Math.sin(a) * rr];
    const arc = (v0, v1) => { const a0 = ang(v0), a1 = ang(v1), p0 = ptA(a0), p1 = ptA(a1); return `M${p0[0].toFixed(1)} ${p0[1].toFixed(1)} A${r} ${r} 0 0 1 ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`; };
    const ticks = []; for (let i = 0; i <= 36; i++) { const a = Math.PI - i / 36 * Math.PI, p0 = ptA(a, r + 9), p1 = ptA(a, r + (i % 6 === 0 ? 17 : 13)); ticks.push(`<line x1="${p0[0].toFixed(1)}" y1="${p0[1].toFixed(1)}" x2="${p1[0].toFixed(1)}" y2="${p1[1].toFixed(1)}"/>`); }
    const k = ptA(ang(reps)), over = reps > gmax, inGoal = reps >= gmin;
    return `<svg class="lv-ring" viewBox="0 0 320 190" aria-hidden="true"><g stroke="currentColor" stroke-width="1.2" opacity=".25">${ticks.join('')}</g>
      <path d="${arc(0, top)}" fill="none" stroke="var(--track)" stroke-width="14" stroke-linecap="round"/>
      <path d="${arc(gmin, gmax)}" fill="none" stroke="rgba(47,84,235,.22)" stroke-width="14"/>
      ${reps > 0 ? `<path d="${arc(0, reps)}" fill="none" stroke="${over ? '#F0BD43' : inGoal ? '#FF8A7A' : '#2F54EB'}" stroke-width="14" stroke-linecap="round"/>` : ''}
      <circle cx="${k[0].toFixed(1)}" cy="${k[1].toFixed(1)}" r="9" fill="#fff" stroke="${over ? '#F0BD43' : inGoal ? '#FF8A7A' : '#2F54EB'}" stroke-width="3"/></svg>`;
  };

  // ---------- treino ao vivo ----------
  const prevSessao = R.sessao;
  R.sessao = () => {
    const c = liveCur(); if (!c) return prevSessao();
    const { L, list, cur, ex } = c, st = S.state;
    const sets = L.sets[cur.id] || [], prev = S.lastSets(cur.id) || [], g = goal(cur.reps);
    const bwKg = st.profile ? st.profile.w : 70, kEff = (kg) => ex.bw ? bwKg + kg : kg;
    const best = S.bestE1rm(cur.id), isPR = best > 0 && S.e1rm(kEff(L.kg), L.reps) > best && !L.pr[cur.id];
    const rest = U.rest && !U.rest.done && U.rest.end > Date.now() ? U.rest : null;
    const reps = L.reps;
    const [mood, msg] = rest ? ['tired', 'Respira. Já já tem mais.'] : isPR ? ['spin', 'Recorde pessoal!'] : reps > g[1] ? ['jump', 'Passou da meta!'] : reps >= g[0] ? ['happy', 'Na meta!'] : reps >= Math.ceil(g[0] * 0.6) ? ['focus', 'Bora!'] : ['think', 'Começa leve e firme.'];
    let pts = 0; Object.entries(L.sets).forEach(([id, ss]) => { const x = D.EX[id]; ss.forEach(([kg, r]) => { pts += S.setPts(x && x.bw ? bwKg + kg : kg, r); }); }); pts += Object.keys(L.pr).length * 15;
    const setNo = sets.length + 1, extra = sets.length >= cur.sets;
    const last = prev[sets.length] || prev[prev.length - 1];
    const doneEx = list.filter((x) => (L.sets[x.id] || []).length >= x.sets).length;
    const rs = restSec(ex, cur);
    return `<section class="lv">
      <header class="lv-top"><a class="lv-ic" href="#treino" aria-label="Sair do treino ao vivo (o treino continua salvo)">✕</a><div><span>Exercício ${L.i + 1} de ${list.length}</span><b>${e(ex.name)}</b></div><button class="lv-ic" data-a="lv-list" aria-expanded="${!!U.lvList}" aria-label="Lista de exercícios">⋯</button></header>
      <p class="lv-set">${extra ? 'Série extra' : `Série ${setNo} de ${cur.sets}`} · meta ${e(cur.reps)}</p>
      <div class="lv-reps"><button class="lv-pm" data-a="live-reps" data-v="-1" aria-label="Menos uma repetição">−</button><div><span class="num" aria-live="polite">${reps}</span><small>reps</small></div><button class="lv-pm" data-a="live-reps" data-v="1" aria-label="Mais uma repetição">+</button></div>
      <div class="lv-stage">${ring(reps, g)}<div class="lv-char">${V.mascot({ mood, size: 176 })}</div></div>
      <p class="lv-msg" aria-live="polite">${msg}</p>
      <div class="lv-acts"><a class="btn sm ghost" href="#execucao" data-a="mv-open" data-v="${cur.id}">Como fazer</a>${recInput('Gravar', 'btn sm cob')}</div>
      <div class="lv-load"><div><span class="lbl sub">${ex.bw ? 'Carga extra' : 'Carga'}</span><span class="lv-kg"><b class="num">${S.fmt(L.kg, 1)}</b> kg</span><span class="sub lv-last">Última vez: <b>${last ? S.fmt(last[0], 1) + ' kg × ' + last[1] : 'primeira vez'}</b></span></div><div class="lv-kgb"><button class="chip" data-a="live-kg" data-v="-2.5">−2,5</button><button class="chip" data-a="live-kg" data-v="2.5">+2,5</button></div></div>
      ${sets.length ? `<div class="lv-done">${sets.map(([kg, r], i) => `<span><b>${i + 1}</b> ${S.fmt(kg, 1)} kg × ${r}</span>`).join('')}</div>` : ''}
      ${U.lvList ? `<section class="sec">${V.sechead('Exercícios', `${doneEx} de ${list.length} feitos`)}${list.map((x, i) => { const d = (L.sets[x.id] || []).length; return `<button class="row" style="width:100%;border:0;border-bottom:1px solid var(--rule2);background:${i === L.i ? 'rgba(47,84,235,.07)' : 'none'};text-align:left;padding:10px 6px" data-a="live-go" data-v="${i}"><span class="dot" style="background:${d >= x.sets ? 'var(--good)' : d ? '#FF9F0A' : 'var(--track)'}"></span><div class="grow"><span class="t">${e(D.EX[x.id].name)}</span><span class="s">${d} de ${x.sets} séries · ${x.sets}×${e(x.reps)}</span></div></button>`; }).join('')}<button class="btn ghost" style="margin-top:12px" data-a="live-cancel">Cancelar treino</button></section>` : ''}
      <p class="sub lv-pts">${S.fmt(pts)} pontos até agora${isPR ? ' · este peso vale recorde (+15)' : ''}</p>
    </section>
    <nav class="lv-bar glass" aria-label="Controles do treino">
      <button data-a="live-go" data-v="${Math.max(0, L.i - 1)}" ${L.i === 0 ? 'disabled' : ''} aria-label="Exercício anterior"><svg viewBox="0 0 24 24"><path d="M7 5v14M18 6l-8 6 8 6z"/></svg></button>
      <button class="lv-rest" data-a="${rest ? 'rest-skip' : 'rest-start'}" data-v="${rs}" aria-label="${rest ? 'Pular descanso' : 'Começar descanso'}"><span ${rest ? 'id="rest-clock"' : ''}>${S.hhmm(rest ? Math.max(0, (rest.end - Date.now()) / 1000) : rs)}</span></button>
      <button class="lv-ok" data-a="live-set" aria-label="Concluir série com ${reps} repetições"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>
      <button data-a="live-finish" aria-label="Finalizar treino"><svg viewBox="0 0 24 24"><rect x="6.5" y="6.5" width="11" height="11" rx="2"/></svg></button>
      <button data-a="live-go" data-v="${Math.min(list.length - 1, L.i + 1)}" ${L.i >= list.length - 1 ? 'disabled' : ''} aria-label="Próximo exercício"><svg viewBox="0 0 24 24"><path d="M17 5v14M6 6l8 6-8 6z"/></svg></button>
    </nav>`;
  };
  H['lv-list'] = () => { U.lvList = !U.lvList; };
  H['rest-start'] = (v) => { U.rest = { end: Date.now() + (+v || 90) * 1000, total: +v || 90, done: false }; };
  const oldReps = H['live-reps']; H['live-reps'] = (v) => { const L = S.state.live; if (L && L.reps + +v < 0) return false; oldReps(v); try { navigator.vibrate && navigator.vibrate(4); } catch (er) { } };

  // ---------- gravar a execução (fica só neste aparelho) ----------
  H['rec-set'] = (file) => {
    if (!file) return;
    if (U.rec && U.rec.url) try { URL.revokeObjectURL(U.rec.url); } catch (er) { }
    const c = liveCur(); const id = U.mvEx || (c && c.cur.id);
    U.rec = { url: URL.createObjectURL(file), ex: id, at: Date.now() };
    U.mvEx = id; P().toast('Vídeo pronto. Compare com o movimento.', 'happy');
    if (location.hash === '#execucao') P().render(); else location.hash = 'execucao';
  };
  H['mv-open'] = (v) => { U.mvEx = v; return false; };
  H['rec-clear'] = () => { if (U.rec && U.rec.url) try { URL.revokeObjectURL(U.rec.url); } catch (er) { } U.rec = null; };

  // ---------- como fazer ----------
  R.execucao = () => {
    const c = liveCur(), ids = Object.keys(D.EX);
    const id = (U.mvEx && D.EX[U.mvEx]) ? U.mvEx : (c ? c.cur.id : ids[0]), ex = D.EX[id];
    const meta = window.PMove.meta(id) || [null, null, 'Sem aparelho', 'Nenhum'], how = D.HOW[id] || [];
    const live = c && c.cur.id === id, rec = U.rec && U.rec.ex === id ? U.rec : null;
    const icon = /halter|kettlebell/i.test(meta[3]) ? '<svg viewBox="0 0 24 24"><path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12"/></svg>' : /barra|anilha/i.test(meta[3]) ? '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="3"/><circle cx="19" cy="12" r="3"/><path d="M8 12h8"/></svg>' : /corda|pegador|polia/i.test(meta[3]) ? '<svg viewBox="0 0 24 24"><path d="M12 2v10M8 12h8l-2 9h-4z"/></svg>' : '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/></svg>';
    return `<section class="hero mv-hero">${V.blobs([[-40, 40, 280, 240, '#2F54EB', .35], [200, 160, 200, 200, '#FF8A7A', .3]])}${V.top([live ? '<a class="back" href="#sessao">← Série</a>' : V.back('treino', 'Treino'), 'Como fazer', D.MUSCLES[ex.prim]])}
      <h1 class="h2 mv-title">${e(ex.name)}</h1>
      <div class="mv-stage" data-mv data-ex="${id}" aria-label="Animação de ${e(ex.name)}"></div>
      <div class="mv-phase"><span class="dot" style="background:#FF8A7A"></span><b id="mv-phase" aria-live="polite">${window.PMove.frame(id, 0).label}</b><button class="mv-pause" id="mv-pause" type="button" aria-label="Pausar animação" aria-pressed="false">❚❚</button></div></section>
    <div class="wrap mv-wrap">
      ${rec ? `<section class="sec" style="gap:8px">${V.sechead('Sua execução', '<button class="link" data-a="rec-clear">Apagar</button>')}<video class="mv-video" src="${rec.url}" controls playsinline muted loop></video><p class="note" style="font-size:13px">Compare com o boneco acima: amplitude, velocidade da descida e postura. O vídeo fica só neste aparelho e some ao fechar o app.</p></section>` : ''}
      <div class="mv-cards"><div><span class="sub">Aparelho</span><b>${e(meta[2])}</b></div><div class="mv-acc"><span class="mv-ico" aria-hidden="true">${icon}</span><div><span class="sub">Acessório</span><b>${e(meta[3])}</b></div></div></div>
      <div class="mv-map">${window.PMoveSkin ? window.PMoveSkin.bodyMap(ex.prim, ex.sec, { w: 128 }) : ''}<p class="mv-mus"><span class="mv-k p"></span><b>Trabalha</b><br>${D.MUSCLES[ex.prim]}${ex.sec.length ? `<br><span class="mv-k s"></span><b>Ajudam</b><br>${ex.sec.map((m) => D.MUSCLES[m]).join(' · ')}` : ''}</p></div>
      ${how.length ? `<ol class="mv-steps"><li>${e(how[0])}</li><li>${e(how[1])}</li><li class="bad"><b>Evite:</b> ${e(how[2])}</li></ol>` : ''}
      ${recInput(rec ? 'Gravar de novo' : 'Gravar minha execução', 'btn cob')}
      ${live ? '<a class="btn ghost" href="#sessao">← Voltar à série</a>' : ''}
      <section class="sec">${V.sechead('Outros exercícios', 'toque para ver')}<div class="chips scroll">${ids.filter((x) => x !== id).slice(0, 51).map((x) => `<button class="chip" data-a="mv-pick" data-v="${x}">${e(D.EX[x].name)}</button>`).join('')}</div></section>
    </div>`;
  };
  H['mv-pick'] = (v) => { U.mvEx = v; window.scrollTo(0, 0); };

  // ficha do exercício na tela de Treino ganha "Ver o movimento"
  const prevSheet = R.exSheet;
  R.exSheet = () => { const h = prevSheet(); const x = (S.state.plan.sessions[U.ses] || [])[U.exSheet]; if (!x || !h) return h; return h.replace('<div class="grid3">', `<a class="btn sm cob" style="width:100%" href="#execucao" data-a="mv-from-sheet" data-v="${x.id}">Ver o movimento</a><div class="grid3">`); };
  H['mv-from-sheet'] = (v) => { U.mvEx = v; U.exSheet = null; return false; };

  // ---------- Início: semana com rostinhos e treino em andamento ----------
  const prevInicio = R.inicio;
  R.inicio = () => {
    let h = prevInicio(); const st = S.state; if (!st.profile) return h;
    const today = S.today(), days = [];
    for (let i = 0; i < 7; i++) { const d = new Date(S.weekKey() + 'T12:00'); d.setDate(d.getDate() + i); const ds = d.toISOString().slice(0, 10); const did = st.workouts.some((w) => w.d === ds) || st.runs.some((r) => r.d === ds) || (st.diary || []).some((x) => x.d === ds); days.push({ ds, n: d.getDate(), w: ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'][i], did, today: ds === today, fut: ds > today }); }
    const wk = Math.ceil(((new Date(today + 'T12:00') - new Date(new Date(today).getFullYear(), 0, 1)) / 864e5 + 1) / 7);
    const strip = `<div class="wkstrip" role="list" aria-label="Sua semana">${days.map((d) => `<div role="listitem" class="wkd${d.today ? ' on' : ''}${d.fut ? ' fut' : ''}" aria-label="${d.w} ${d.n}${d.did ? ', treinou' : d.today ? ', hoje' : ''}">${V.mascot({ mood: d.did ? 'happy' : d.today ? 'idle' : d.fut ? 'idle' : 'tired', size: 30 })}<b>${d.n}</b><span>${d.today ? 'hoje' : d.w}</span></div>`).join('')}</div>`;
    h = h.replace('<div class="home-cta">', `<p class="lbl sub wk-l">Semana ${wk} · ${V.dm(days[0].ds)} a ${V.dm(days[6].ds)}</p>${strip}<div class="home-cta">`);
    const c = liveCur();
    if (c) {
      const { L, list } = c, done = list.filter((x) => (L.sets[x.id] || []).length >= x.sets).length;
      const card = `<a class="liveCard" href="#sessao"><span class="lbl">Treino em andamento · Treino ${e(L.ses)}</span><b>${e(D.EX[c.cur.id].name)}</b><span>${done} de ${list.length} exercícios feitos</span><span class="btn sm">Continuar</span></a>`;
      h = h.replace('<div class="sec">', card + '<div class="sec">');
    }
    return h;
  };
})();

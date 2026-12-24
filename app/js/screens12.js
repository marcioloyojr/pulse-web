// Pulse — Amigos: liga da semana, atividades com "dar força" e "cutucar", metas em conjunto e conquistas.
// Tudo passa pelo quadro compartilhado (board): cada pessoa só escreve no próprio registro.
(function () {
  window.PRoutesX = (window.PRoutesX || []).concat(['amigos']);
  const S = window.PS, V = window.PV, R = window.PR, H = window.PH, D = window.PD, U = V.U, e = V.e, P = () => window.PApp;
  const WD = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const str = (x, n) => String(x == null ? '' : x).slice(0, n);
  const num = (x) => (Number.isFinite(+x) ? +x : 0);
  const obj = (o) => { const r = {}; if (o && typeof o === 'object') Object.entries(o).slice(0, 60).forEach(([k, v]) => { r[str(k, 64)] = num(v); }); return r; };
  // dados de outras pessoas: só os campos esperados, com tamanho limitado
  const clean = (b) => ({ id: str(b.id, 64), nm: str(b.nm, 24), xp: num(b.xp), level: num(b.level) || 1, char: str(b.char, 12) || 'gota', acc: str(b.acc, 120), streak: num(b.streak), km: num(b.km), kmT: num(b.kmT), prs: num(b.prs), treinos: num(b.treinos), pontos: num(b.pontos), w: str(b.w, 10), m: str(b.m, 7), updated: num(b.updated),
    friends: Array.isArray(b.friends) ? b.friends.slice(0, 60).map((x) => str(x, 64)) : [], cheers: obj(b.cheers), nudges: obj(b.nudges),
    feed: Array.isArray(b.feed) ? b.feed.slice(0, 6).map((f) => ({ k: f && f.k === 'r' ? 'r' : 'w', t: str(f && f.t, 30), d: str(f && f.d, 10), v: num(f && f.v), ts: num(f && f.ts) })) : [] });
  window.PSocial = { clean };
  const me = () => P().uid;
  const people = () => (P().people || []).filter((b) => b.id);
  const meBoard = () => { const st = S.state; return { id: me() || 'eu', nm: String((st.profile && st.profile.name) || 'Você').split(' ')[0], xp: st.xp, level: S.level(st.xp), char: st.mascot.char || 'gota', acc: (st.mascot.acc || []).join(','), streak: S.streak(), km: S.kmMonth(), kmT: (st.stats && st.stats.km) || 0, prs: (st.stats && st.stats.prs) || 0, treinos: S.workoutsMonth(), pontos: S.ptsWeek(), w: S.weekKey(), feed: [], cheers: (st.social || {}).cheers || {}, nudges: (st.social || {}).nudges || {}, self: true }; };
  const friends = () => { const ids = S.state.friends || []; return people().filter((b) => ids.includes(b.id)); };
  const weekPts = (b) => b.w === S.weekKey() ? b.pontos : 0;
  const name = (b) => b.self ? 'Você' : e(b.nm || 'Amigo');
  const nameEl = (b) => b.self ? 'Você' : b.nm ? e(b.nm) : `<span data-name="${e(b.id)}">Amigo</span>`;
  const ago = (ts) => { const h = (Date.now() - ts) / 36e5; return h < 1 ? 'agora há pouco' : h < 24 ? 'há ' + Math.floor(h) + ' h' : h < 48 ? 'ontem' : 'há ' + Math.floor(h / 24) + ' dias'; };
  const avatar = (b, size, mood) => V.mascot({ char: b.char, accessory: b.acc, size, mood: mood || 'idle', stage: 2 });
  // conquistas: calculadas a partir do que cada um publica
  const BADGES = [['n5', 'Nível 5', (b) => b.level >= 5], ['n10', 'Nível 10', (b) => b.level >= 10], ['n20', 'Nível 20', (b) => b.level >= 20], ['s7', '7 dias seguidos', (b) => b.streak >= 7], ['s30', '30 dias seguidos', (b) => b.streak >= 30], ['k50', '50 km corridos', (b) => b.kmT >= 50], ['k100', '100 km corridos', (b) => b.kmT >= 100], ['pr', 'Recorde na corrida', (b) => b.prs >= 1], ['t12', '12 treinos no mês', (b) => b.treinos >= 12]];
  const badgeIco = { n: 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z', s: 'M12 3c1 3 4 5 4 9a4 4 0 0 1-8 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 0-8z', k: 'M5 19c2-6 4-9 7-9s5 3 7 9M9 7a3 3 0 1 0 6 0 3 3 0 0 0-6 0z', p: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z', t: 'M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12' };
  const badge = (id, label, on) => `<span class="bd${on ? ' on' : ''}" title="${label}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${badgeIco[id[0]]}"/></svg><span>${label}</span></span>`;

  // ---------- adicionar por link ----------
  const pending = (() => { try { const q = new URLSearchParams(location.search).get('amigo'); if (q) { localStorage.setItem('pulse.amigo', q); history.replaceState(null, '', location.pathname + location.hash); } return localStorage.getItem('pulse.amigo'); } catch (er) { return null; } })();
  const addPending = () => { try { const id = localStorage.getItem('pulse.amigo'); if (!id || !me() || id === me()) return; const st = S.state; st.friends = st.friends || []; if (!st.friends.includes(id)) { st.friends.push(id); S.commit(); P().toast('Amigo adicionado. Vocês já aparecem na liga um do outro.', 'happy'); } localStorage.removeItem('pulse.amigo'); } catch (er) { } };
  (window.PAfterRender = window.PAfterRender || []).push(() => { if (pending) addPending(); });

  // ---------- tela de amigos ----------
  R.amigos = () => {
    const st = S.state, online = !!P().db && !!me(), fr = friends(), you = meBoard();
    const hero = (inner) => `<section class="hero">${V.blobs([[160, 20, 260, 260, '#2F54EB', .5], [-40, 200, 200, 180, '#FF8A7A', .35]])}${V.top([V.back('eu', 'Perfil'), 'Amigos', fr.length ? fr.length + (fr.length > 1 ? ' amigos' : ' amigo') : ''])}${inner}</section>`;
    if (!online) return hero(`<h1 class="h1">Treine junto.</h1><p class="lead" style="margin:0">Para ver o nível dos seus amigos, disputar a liga da semana e ter metas em conjunto, entre na sua conta.</p>${R.conta ? '<a class="btn cob dt-go" href="#conta">Entrar ou criar conta</a>' : '<p class="note">Os amigos funcionam quando o app está ligado ao servidor.</p>'}`);
    // liga da semana
    const league = [you, ...fr].sort((a, b) => weekPts(b) - weekPts(a));
    const end = new Date(S.weekKey() + 'T12:00:00'); end.setDate(end.getDate() + 7); const left = Math.max(0, Math.ceil((end - Date.now()) / 864e5));
    const pos = league.findIndex((b) => b.self) + 1;
    const top = league.slice(0, 3), podium = top.length >= 2 ? `<div class="pd">${[1, 0, 2].filter((i) => top[i]).map((i) => `<div class="pd-c p${i + 1}${top[i].self ? ' me' : ''}">${avatar(top[i], i === 0 ? 70 : 56, i === 0 ? 'happy' : 'idle')}<b>${nameEl(top[i])}</b><span>${S.fmt(weekPts(top[i]))} pts</span><i>${i + 1}</i></div>`).join('')}</div>` : '';
    const rows = league.map((b, i) => `<div class="lg-r${b.self ? ' me' : ''}"><span class="lg-n">${i + 1}</span><span class="lg-a">${avatar(b, 34)}</span><span class="grow"><b>${nameEl(b)}</b><span>Nível ${b.level} · ${b.streak} dia${b.streak === 1 ? '' : 's'} seguido${b.streak === 1 ? '' : 's'}</span></span><b class="lg-p">${S.fmt(weekPts(b))}</b></div>`).join('');
    const h1 = fr.length ? `<h1 class="h1">${pos === 1 ? 'Você lidera.' : pos + 'º lugar.'}</h1><p class="lead" style="margin:0">Liga da semana · termina em ${left} dia${left === 1 ? '' : 's'}. Pontos de treino, corrida e esporte.</p>` : `<h1 class="h1">Chame alguém.</h1><p class="lead" style="margin:0">Com amigos, vocês disputam a liga da semana, se cutucam e batem metas juntos.</p>`;
    // recebidos
    const cheersMe = people().filter((b) => b.cheers && b.cheers[me()] && Date.now() - b.cheers[me()] < 3 * 864e5);
    const nudgesMe = people().filter((b) => b.nudges && b.nudges[me()] && Date.now() - b.nudges[me()] < 2 * 864e5);
    const inbox = (cheersMe.length || nudgesMe.length) ? `<div class="ib">${nudgesMe.map((b) => `<div class="ib-r">${avatar(b, 30, 'surprise')}<span><b>${nameEl(b)}</b> te cutucou: bora treinar hoje?</span></div>`).join('')}${cheersMe.length ? `<div class="ib-r">${avatar(cheersMe[0], 30, 'happy')}<span><b>${cheersMe.slice(0, 2).map(nameEl).join(' e ')}</b>${cheersMe.length > 2 ? ' e mais ' + (cheersMe.length - 2) : ''} te ${cheersMe.length > 1 ? 'deram' : 'deu'} força.</span></div>` : ''}</div>` : '';
    // atividades (estilo check-in)
    const myCheers = (st.social || {}).cheers || {}, myNudges = (st.social || {}).nudges || {};
    const feed = fr.flatMap((b) => (b.feed || []).map((f) => Object.assign({ who: b }, f))).filter((f) => f.ts > Date.now() - 7 * 864e5).sort((a, b) => b.ts - a.ts).slice(0, 12);
    const feedSec = `<section class="sec" style="gap:8px">${V.sechead('Atividades', 'últimos 7 dias')}${feed.length ? feed.map((f) => { const cheered = myCheers[f.who.id] && myCheers[f.who.id] > f.ts; return `<div class="fd">${avatar(f.who, 40, f.k === 'r' ? 'focus' : 'happy')}<div class="grow"><b>${nameEl(f.who)} ${f.k === 'r' ? 'correu ' + e(f.t) : 'fez o ' + e(f.t)}</b><span>${ago(f.ts)}${f.k === 'r' && f.v ? ' · ' + S.hhmm(f.v) + ' /km' : f.v ? ' · ' + f.v + ' min' : ''}</span></div><button class="chip fd-b${cheered ? ' on' : ''}" data-a="am-cheer" data-v="${e(f.who.id)}" aria-pressed="${!!cheered}">${cheered ? 'Você deu força' : 'Dar força'}</button></div>`; }).join('') : '<p class="empty">Quando seus amigos treinarem ou correrem, aparece aqui.</p>'}</section>`;
    // quem sumiu: cutucar
    const quiet = fr.filter((b) => !(b.feed || []).some((f) => f.ts > Date.now() - 2 * 864e5));
    const nudgeSec = quiet.length ? `<section class="sec" style="gap:8px">${V.sechead('Sumidos', 'sem treinar há 2 dias ou mais')}<div class="qt">${quiet.map((b) => { const done = myNudges[b.id] && Date.now() - myNudges[b.id] < 864e5; return `<div class="qt-c">${avatar(b, 52, 'tired')}<b>${nameEl(b)}</b><button class="chip${done ? ' on' : ''}" data-a="am-nudge" data-v="${e(b.id)}" ${done ? 'disabled' : ''}>${done ? 'Cutucado' : 'Cutucar'}</button></div>`; }).join('')}</div></section>` : '';
    // metas em conjunto (todos somados)
    const team = [you, ...fr], kmGoal = Math.max(50, Math.round(team.length * 40 / 10) * 10), trGoal = team.length * 12;
    const kmSum = team.reduce((a, b) => a + (b.m === S.month() || b.self ? b.km : 0), 0), trSum = team.reduce((a, b) => a + (b.m === S.month() || b.self ? b.treinos : 0), 0);
    const goalRow = (label, v, g, unit) => `<div class="tg"><div class="tg-h"><b>${label}</b><span>${S.fmt(v, unit === 'km' ? 1 : 0)} de ${S.fmt(g)} ${unit}</span></div><span class="tg-b">${team.map((b) => { const x = (unit === 'km' ? b.km : b.treinos) / g * 100; return x > 0 ? `<i style="width:${Math.min(100, x).toFixed(1)}%" class="${b.self ? 'me' : ''}" title="${name(b)}"></i>` : ''; }).join('')}</span></div>`;
    const teamSec = fr.length ? `<section class="sec" style="gap:12px">${V.sechead('Juntos neste mês', 'cada cor é uma pessoa')}${goalRow('Quilômetros do grupo', kmSum, kmGoal, 'km')}${goalRow('Treinos do grupo', trSum, trGoal, 'treinos')}<a class="row" href="#desafios"><div class="grow"><span class="t">Desafios</span><span class="s">Crie uma disputa com prazo e meta</span></div><span class="sub">›</span></a></section>` : '';
    // lista + conquistas
    const sel = fr.find((b) => b.id === U.amSel);
    const list = `<section class="sec" style="gap:0">${V.sechead('Seus amigos', 'toque para ver conquistas')}${fr.length ? fr.map((b) => `<button type="button" class="fr${b.id === U.amSel ? ' on' : ''}" data-a="am-sel" data-v="${e(b.id)}" aria-expanded="${b.id === U.amSel}"><span class="lg-a">${avatar(b, 40)}</span><span class="grow"><b>${nameEl(b)}</b><span>Nível ${b.level} · ${S.fmt(b.xp)} XP</span></span><span class="fr-s"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${badgeIco.s}"/></svg>${b.streak}</span></button>${b.id === U.amSel ? `<div class="fr-x"><div class="bds">${BADGES.map(([id, l, f]) => badge(id, l, f(b))).join('')}</div><div class="vs3">${[['Pontos na semana', weekPts(you), weekPts(b)], ['Treinos no mês', you.treinos, b.m === S.month() ? b.treinos : 0], ['Km no mês', you.km, b.m === S.month() ? b.km : 0]].map(([l, a, c]) => `<div><span>${l}</span><b class="${a >= c ? 'good' : ''}">${S.fmt(a, l.startsWith('Km') ? 1 : 0)}</b><em>você</em><b class="${c > a ? 'good' : ''}">${S.fmt(c, l.startsWith('Km') ? 1 : 0)}</b><em>${nameEl(b)}</em></div>`).join('')}</div><button class="link" style="color:var(--bad)" data-a="am-rm" data-v="${e(b.id)}">Remover amigo</button></div>` : ''}`).join('') : '<p class="empty">Nenhum amigo ainda.</p>'}</section>`;
    // adicionar
    const others = people().filter((b) => b.id !== me() && !(st.friends || []).includes(b.id)).sort((a, b) => b.updated - a.updated).slice(0, 8);
    const addSec = `<section class="sec" style="gap:10px">${V.sechead('Adicionar amigos')}<button class="btn cob" data-a="am-invite">Convidar com um link</button>${others.length ? `<span class="sub" style="font-size:13px">Pessoas que já usam o Pulse aqui</span><div class="qt">${others.map((b) => `<div class="qt-c">${avatar(b, 48)}<b>${nameEl(b)}</b><span class="sub" style="font-size:11.5px">Nível ${b.level}</span><button class="chip" data-a="am-add" data-v="${e(b.id)}">Adicionar</button></div>`).join('')}</div>` : ''}</section>`;
    return hero(h1 + podium + inbox) + `<div class="wrap">${fr.length ? `<section class="sec" style="gap:0">${V.sechead('Liga da semana', 'pontos')}${rows}</section>` : ''}${feedSec}${nudgeSec}${teamSec}${list}${addSec}<p class="note" style="font-size:12px">Seus amigos veem seu nome, personagem, nível, sequência, pontos da semana e suas últimas atividades. Peso, dieta e medidas nunca são compartilhados.</p></div>`;
  };
  const soc = () => { const st = S.state; st.social = st.social || { cheers: {}, nudges: {} }; st.social.cheers = st.social.cheers || {}; st.social.nudges = st.social.nudges || {}; return st.social; };
  H['am-cheer'] = (id) => { soc().cheers[id] = Date.now(); S.commit(); P().toast('Força enviada.', 'happy'); };
  H['am-nudge'] = (id) => { soc().nudges[id] = Date.now(); S.commit(); P().toast('Cutucada enviada. Seu amigo vê na próxima vez que abrir o app.', 'think'); };
  H['am-sel'] = (id) => { U.amSel = U.amSel === id ? null : id; };
  H['am-add'] = (id) => { const st = S.state; st.friends = st.friends || []; if (!st.friends.includes(id)) st.friends.push(id); S.commit(); P().toast('Amigo adicionado.', 'happy'); };
  H['am-rm'] = (id) => { S.state.friends = (S.state.friends || []).filter((x) => x !== id); U.amSel = null; S.commit(); };
  H['am-invite'] = async () => {
    const url = location.origin + location.pathname + '?amigo=' + encodeURIComponent(me() || '');
    const txt = 'Treina comigo no Pulse? Abre este link e a gente vira amigo no app: ' + url;
    try { if (navigator.share) { await navigator.share({ title: 'Pulse', text: txt }); return false; } } catch (er) { return false; }
    try { await navigator.clipboard.writeText(txt); P().toast('Convite copiado. Mande para seu amigo.', 'happy'); } catch (er) { P().toast('Não consegui copiar o convite aqui.'); }
    return false;
  };

  // ---------- cartão no Perfil ----------
  const oldEu = R.eu;
  R.eu = () => {
    const html = oldEu(); if (!S.state.profile) return html;
    const online = !!P().db && !!me(), fr = friends(), you = meBoard();
    const league = [you, ...fr].sort((a, b) => weekPts(b) - weekPts(a)), pos = league.findIndex((b) => b.self) + 1;
    const cheersMe = online ? people().filter((b) => (b.cheers && b.cheers[me()] && Date.now() - b.cheers[me()] < 3 * 864e5) || (b.nudges && b.nudges[me()] && Date.now() - b.nudges[me()] < 2 * 864e5)).length : 0;
    const card = `<a class="am-card" href="#amigos"><span class="am-st">${(fr.length ? league.slice(0, 4) : [you]).map((b, i) => `<span style="z-index:${9 - i}">${avatar(b, 40)}</span>`).join('')}</span><span class="grow"><b>${fr.length ? `Amigos · você está em ${pos}º na liga` : 'Amigos'}</b><span>${!online ? 'Entre na conta para treinar com amigos' : fr.length ? `${fr.length} amigo${fr.length > 1 ? 's' : ''}${cheersMe ? ` · ${cheersMe} novidade${cheersMe > 1 ? 's' : ''}` : ''}` : 'Convide alguém para a liga da semana'}</span></span>${cheersMe ? `<i class="am-dot">${cheersMe}</i>` : ''}<span class="sub">›</span></a>`;
    const i = html.indexOf('<div class="wrap eu">'); return i < 0 ? html : html.slice(0, i + 21) + card + html.slice(i + 21);
  };
})();

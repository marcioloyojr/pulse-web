// Pulse — acessórios no app: escolher e combinar, ver o que falta para ganhar e comemorar quando uma peça chega.
(function () {
  const S = window.PS, V = window.PV, R = window.PR, H = window.PH, D = window.PD, A = window.PAcc, e = V.e;
  if (!A) return;
  const SLOTN = { cabeca: 'Cabeça', orelhas: 'Orelhas', olhos: 'Olhos', peito: 'Peito', pulsos: 'Pulsos', pes: 'Pés', flutua: 'Flutuante' };
  // progresso de cada meta: [atual, meta, unidade]
  const progress = () => {
    const st = S.state.stats || {}, streak = Math.max(st.maxStreak || 0, S.streak());
    return { faixa: [streak, 12, 'dias seguidos'], touca: [st.early || 0, 10, 'treinos antes das 7h'], fone: [st.runs || 0, 20, 'corridas'], oculos: [st.matchesFull || 0, 5, 'partidas completas'],
      medalha: [st.prs || 0, 1, 'recorde na corrida'], munhequeira: [st.sets || 0, 100, 'séries ao vivo'], tenis: [Math.round(st.km || 0), 100, 'km'], cachecol: [S.proteinDays(), 30, 'dias na meta de proteína'],
      estrela: [S.weeksMet(), 4, 'semanas cumpridas'], nota: [st.runs || 0, 10, 'corridas'] };
  };
  const NAME = Object.fromEntries(A.LIST.map((a) => [a[0], a[1]]));
  window.PAccUI = { progress, NAME };
  const equip = (id) => { const m = S.state.mascot; m.acc = (m.acc || []).filter((a) => A.SLOT[a] !== A.SLOT[id]); m.acc.push(id); };
  // ---------- seção na tela do personagem ----------
  const prevMascote = R.mascote;
  R.mascote = () => {
    const html = prevMascote(), st = S.state, un = S.unlocked(), pr = progress(), on = st.mascot.acc || [];
    const got = A.LIST.filter(([id]) => un[id]).length;
    const card = ([id, name, slot, how]) => {
      const ok = un[id], eq = on.includes(id), [c, g, u] = pr[id], p = Math.min(100, c / g * 100);
      return `<button type="button" class="acc ${ok ? '' : 'lock'}" aria-pressed="${eq}" data-a="acc-tap" data-v="${id}" aria-label="${name}${ok ? (eq ? ', usando' : ', disponível') : ', bloqueado: ' + c + ' de ' + g + ' ' + u}">
        <span class="acc-fig">${V.mascot({ size: 62, mood: eq ? 'happy' : 'idle', accessory: id })}${ok ? '' : '<i class="acc-lk" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></i>'}</span>
        <b>${name}</b><span class="acc-s">${ok ? (eq ? 'Usando' : SLOTN[slot]) : `${S.fmt(Math.min(c, g))} de ${S.fmt(g)} ${u}`}</span>${ok ? '' : `<span class="acc-bar"><i style="width:${p.toFixed(0)}%"></i></span>`}</button>`;
    };
    const sec = `<section class="sec" style="gap:10px">${V.sechead('Acessórios', got + ' de ' + A.LIST.length)}<p class="note" style="margin:0;font-size:13.5px">Uma peça por parte do corpo: faixa ou touca, medalha ou cachecol, estrela ou nota. Toque numa bloqueada para ver como ganhar.</p><div class="accs">${A.LIST.map(card).join('')}</div>${on.length ? '<button class="link" data-a="acc-clear">Tirar todos</button>' : ''}</section>`;
    const at = html.indexOf('<section class="sec" style="gap:10px">' + V.sechead('Humores'));
    return at > 0 ? html.slice(0, at) + sec + html.slice(at) : html + sec;
  };
  H['acc-tap'] = (id) => {
    const un = S.unlocked(), m = S.state.mascot; if (!NAME[id]) return false;
    if (!un[id]) { const [c, g, u] = progress()[id]; window.PApp.toast(c > 0 ? `${NAME[id]}: faltam ${S.fmt(Math.max(0, g - c))} ${u}.` : `${NAME[id]}: ${A.LIST.find((a) => a[0] === id)[3]}`, 'think'); return false; }
    if ((m.acc || []).includes(id)) m.acc = m.acc.filter((a) => a !== id); else equip(id);
    S.commit();
  };
  H['acc-clear'] = () => { S.state.mascot.acc = []; S.commit(); };
  // ---------- peça nova: comemoração ----------
  const unseen = () => { const m = S.state.mascot, un = S.unlocked(); if (!m.seenAcc) { m.seenAcc = A.LIST.filter(([id]) => un[id]).map(([id]) => id); S.commit(); return null; } return A.LIST.map(([id]) => id).find((id) => un[id] && !m.seenAcc.includes(id)) || null; };
  (window.PAfterRender = window.PAfterRender || []).push(() => {
    try {
      const id = unseen(), root = document.getElementById('app'); if (!id || !root || root.querySelector('.sheet')) return;
      const how = A.LIST.find((a) => a[0] === id)[3];
      const map = (h) => window.PPAL ? window.PPAL.map(h) : h;
      root.insertAdjacentHTML('beforeend', map(`<div class="sheet acc-new" data-a="acc-later"><div role="dialog" aria-label="Nova peça desbloqueada"><span class="acc-burst" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i style="--a:${i * 36}deg;--d:${(i % 3) * 60}ms"></i>`).join('')}</span><div class="acc-hero">${V.mascot({ size: 150, mood: 'jump', accessory: [...(S.state.mascot.acc || []).filter((a) => A.SLOT[a] !== A.SLOT[id]), id].join(',') })}</div><span class="sub" style="text-align:center">Peça nova</span><h2 class="h2" style="margin:0;text-align:center">${NAME[id]}</h2><p class="note" style="margin:0;text-align:center">${e(how)}</p><button class="btn cob" data-a="acc-use" data-v="${id}">Usar agora</button><button class="btn ghost" data-a="acc-later">Depois</button></div></div>`));
      const hop = root.querySelector('.acc-new .mz'); if (hop) hop.dataset.hop = '1';
    } catch (er) { console.error(er); }
  });
  const seen = () => { const m = S.state.mascot, id = unseen(); if (id) { m.seenAcc.push(id); S.commit(); } return id; };
  H['acc-use'] = (id) => { seen(); equip(id); S.commit(); window.PApp.toast(NAME[id] + ' no seu personagem.', 'happy'); };
  H['acc-later'] = (v, el, ev) => { if (el && el.classList.contains('sheet') && ev && ev.target !== el) return false; seen(); };
})();

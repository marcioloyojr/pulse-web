// Pulse — passos do dia: contador do Android (app nativo, funciona com a tela desligada) e Atalho do iPhone
window.PSteps = {};
(function (X) {
  const S = window.PS, V = window.PV, U = V.U, R = window.PR, H = window.PH, e = V.e, A = window.PAuth;
  const P = () => window.PApp;
  const cap = window.Capacitor;
  X.native = !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());
  const plugin = X.native ? ((cap.registerPlugin && cap.registerPlugin('StepCounter')) || (cap.Plugins && cap.Plugins.StepCounter)) : null;
  const isIOS = /iphone|ipad/i.test(navigator.userAgent);
  const map = () => (S.state.steps = S.state.steps || {});
  const goal = () => S.state.stepGoal || 8000;
  Object.assign(U, { stepKey: null, stepKeyBusy: false });

  X.merge = (m, src) => {
    let ch = false;
    Object.entries(m || {}).forEach(([d, n]) => { n = Math.round(+n || 0); if (/^\d{4}-\d{2}-\d{2}$/.test(d) && n > (map()[d] || 0)) { map()[d] = n; ch = true; } });
    const lim = S.dayOffset(-90); Object.keys(map()).forEach((d) => { if (d < lim) delete map()[d]; });
    if (ch) { if (src) S.state.stepSrc = src; S.commit(); }
    return ch;
  };
  let busy = false;
  X.refresh = async () => {
    if (busy) return; busy = true; let ch = false;
    if (plugin && S.state.stepsOn) { try { const r = await plugin.getSteps({ days: 14 }); ch = X.merge(r && r.days, 'android') || ch; } catch (er) { /* sem sensor ou sem permissão */ } }
    const P0 = P();
    if (P0 && P0.db && P0.uid) { try { const d = await P0.db.doc('data/users/' + P0.uid + '/steps').get(); if (d.exists) ch = X.merge((d.data() || {}).d, 'iphone') || ch; } catch (er) { } }
    busy = false;
    if (ch && P0 && /^#?(inicio)?$/.test(location.hash.replace('#', ''))) P0.render();
  };
  X.enable = async () => {
    if (!plugin) return;
    try { await plugin.start(); S.state.stepsOn = true; S.commit(); P().toast('Contador de passos ligado.', 'happy'); setTimeout(X.refresh, 2500); }
    catch (er) { P().toast((er && er.message) || 'Não consegui ligar o contador.', 'think'); }
  };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') X.refresh(); });
  setTimeout(X.refresh, 3000);
  setInterval(() => { if (document.visibilityState === 'visible' && plugin && S.state.stepsOn) X.refresh(); }, 60000);

  // ---------- cartão no início ----------
  R.stepsCard = () => {
    const today = map()[S.today()] || 0, g = goal();
    const days = []; for (let i = 6; i >= 0; i--) days.push(S.dayOffset(-i));
    const has = Object.keys(map()).length > 0;
    if (!has && !plugin && !isIOS) return '';
    if (!has && plugin && !S.state.stepsOn) return `<section class="sec" style="gap:10px;padding:14px;border-radius:22px;background:rgba(47,84,235,.07)">${V.lbl('Passos', 'cob')}<b style="font-size:18px;letter-spacing:-.02em">Conte seus passos com a tela desligada.</b><span class="note" style="margin:0">O Android conta os passos o tempo todo, até com o celular no bolso. O Pulse anota o total a cada 15 minutos, mesmo fechado. É preciso permitir “atividade física”.</span><button class="btn" data-a="steps-on">Ativar contador de passos</button></section>`;
    if (!has && isIOS) return `<a class="row" href="#conta" style="border-top:1px solid var(--rule)"><div class="grow"><span class="t">Passos do iPhone</span><span class="s">Envie os passos do app Saúde com um Atalho automático</span></div><span class="sub">→</span></a>`;
    const max = Math.max(g, ...days.map((d) => map()[d] || 0));
    return `<section class="sec" style="gap:10px">${V.sechead('Passos hoje', S.state.stepSrc === 'iphone' ? 'app Saúde' : 'sensor do celular')}
      <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:10px"><div><span class="num" style="font-size:46px">${S.fmt(today)}</span><br><span class="sub" style="font-size:12px">meta ${S.fmt(g)} · ${Math.round(today / g * 100)}%</span></div>
      <div style="display:flex;align-items:flex-end;gap:5px;height:60px" role="img" aria-label="Passos dos últimos 7 dias">${days.map((d) => { const n = map()[d] || 0; return `<div style="width:14px;height:${Math.max(3, Math.round(n / max * 60))}px;background:${n >= g ? '#2F54EB' : 'rgba(47,84,235,.35)'}" title="${V.dm(d)}: ${n}"></div>`; }).join('')}</div></div>
      ${V.bar(today / g * 100, 'linear-gradient(to right,#2F54EB,#FF8A7A)', 't6')}
      <div style="display:flex;gap:6px;align-items:center"><span class="sub" style="font-size:12px;flex:1">${plugin ? 'Contando com a tela desligada · atualiza a cada 15 min' : 'Atualizado pelo seu Atalho'}</span><button class="chip" data-a="steps-goal" data-v="-1000" aria-label="Diminuir meta">−</button><button class="chip" data-a="steps-goal" data-v="1000" aria-label="Aumentar meta">+</button></div></section>`;
  };
  H['steps-on'] = () => X.enable();
  H['steps-goal'] = (v) => { S.state.stepGoal = S.clamp(goal() + +v, 2000, 30000); S.commit(); };
  const oldInicio = R.inicio;
  R.inicio = () => { const h = oldInicio(), card = S.state.profile ? R.stepsCard() : ''; if (!card) return h; const mark = '<section class="sec">' + V.sechead('Sua semana', 'Seg–Dom'); return h.includes(mark) ? h.replace(mark, card + mark) : h; };

  // ---------- Atalho do iPhone (na tela de conta) ----------
  const BASE = String((window.PULSE_CONFIG || {}).supabaseUrl || '').replace(/\/$/, '');
  R.stepsShortcut = () => {
    if (!A || !A.user()) return '';
    const url = U.stepKey ? BASE + '/functions/v1/passos?k=' + U.stepKey + '&n=' : '';
    return `<section class="sec" style="gap:10px">${V.sechead('Passos do iPhone', 'Atalhos')}
      <p class="note" style="margin:0">O iPhone conta seus passos o tempo todo, com a tela desligada, no app Saúde. Um Atalho automático manda esse total para o Pulse algumas vezes por dia.</p>
      ${url ? `<div style="padding:10px 12px;border-radius:14px;background:var(--chip);font:500 12px/1.4 ui-monospace,Menlo,monospace;word-break:break-all">${e(url)}<b style="color:var(--cobt)">[Passos]</b></div>
      <div class="grid2"><button class="btn sm" data-a="steps-copy">Copiar link</button><button class="btn sm ghost" data-a="steps-newkey">Gerar novo link</button></div>
      <ol style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px;font-size:14px;line-height:1.4">
        <li>Abra o app <b>Atalhos</b> → <b>Automação</b> → <b>+</b> → <b>Hora do Dia</b>. Escolha 12h e marque <b>Executar Imediatamente</b>.</li>
        <li>Adicione a ação <b>Encontrar Amostras de Saúde</b>: tipo <b>Passos</b>, data de início <b>Hoje</b>, agrupar por <b>Dia</b>.</li>
        <li>Adicione <b>Obter Detalhes das Amostras de Saúde</b> → <b>Valor</b>.</li>
        <li>Adicione <b>Obter Conteúdo do URL</b>. No endereço, cole o link copiado e, no fim, insira a variável <b>Valor</b> (no lugar de [Passos]).</li>
        <li>Repita a automação para outros horários (por exemplo 18h e 22h).</li>
      </ol>` : `<button class="btn" data-a="steps-key" ${U.stepKeyBusy ? 'disabled' : ''}>${U.stepKeyBusy ? 'Gerando…' : 'Gerar meu link para o Atalho'}</button>`}</section>`;
  };
  const getKey = async (action) => { U.stepKeyBusy = true; P().render(); try { const r = await A.fn('passos', '?action=' + action, {}); if (!r.ok) throw new Error(r.status === 404 ? 'A função “passos” não está no servidor (veja o guia).' : 'Erro ' + r.status); U.stepKey = (await r.json()).key; } catch (er) { P().toast(er.message || 'Não consegui gerar o link.', 'think'); } U.stepKeyBusy = false; };
  H['steps-key'] = () => getKey('key');
  H['steps-newkey'] = () => getKey('newkey');
  H['steps-copy'] = async () => { try { await navigator.clipboard.writeText(BASE + '/functions/v1/passos?k=' + U.stepKey + '&n='); P().toast('Link copiado.'); } catch (er) { P().toast('Não consegui copiar. Selecione o texto e copie.'); } };
  if (R.conta) { const oldConta = R.conta; R.conta = () => { const h = oldConta(), extra = R.stepsShortcut() + (plugin ? `<section class="sec" style="gap:8px">${V.sechead('Passos no Android')}<p class="note" style="margin:0">${S.state.stepsOn ? 'Contador ligado. Se os passos pararem de atualizar, tire o Pulse da economia de bateria nas configurações do celular.' : 'Ative o contador para o Pulse contar seus passos com a tela desligada.'}</p>${S.state.stepsOn ? '' : '<button class="btn" data-a="steps-on">Ativar contador de passos</button>'}</section>` : ''); const i = h.indexOf('<button class="btn ghost" style="color:var(--bad)" data-a="au-out">'); return i < 0 ? h : h.slice(0, i) + extra + h.slice(i); }; }
})(window.PSteps);

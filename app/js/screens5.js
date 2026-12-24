// Pulse independente — conta, notificações e retorno do Strava
window.PR = window.PR || {}; window.PH = window.PH || {};
(function (R, H) {
  const S = window.PS, V = window.PV, U = window.PV.U, e = V.e, A = window.PAuth;
  const P = () => window.PApp;
  if (!A) return;
  Object.assign(U, { auth: { mode: 'entrar', name: '', email: '', pw: '', busy: false, err: '' }, pushHour: 8, pushBusy: false, pushMsg: '', stv: null });
  const MSG = { invalid_credentials: 'E-mail ou senha incorretos.', user_already_exists: 'Já existe uma conta com esse e-mail. Toque em Entrar.', weak_password: 'Senha fraca: use pelo menos 6 caracteres.', email_address_invalid: 'Esse e-mail não parece válido.', confirm_email: 'Sua conta foi criada, mas precisa confirmar o e-mail. No Supabase, desligue “Confirm email” (veja o guia) e entre de novo.', over_request_rate_limit: 'Muitas tentativas. Espere um minuto.', signup_disabled: 'Novos cadastros estão desligados no servidor.' };

  R.conta = () => {
    const a = U.auth, u = A.user(), st = S.state;
    const head = `<section class="hero">${V.blobs([[-40, 60, 260, 220, '#2F54EB', .35], [220, 120, 200, 200, '#FF8A7A', .35]])}${V.top([V.back(st.profile ? 'perfil' : 'inicio', st.profile ? 'Perfil' : 'Início'), 'Conta', ''])}<h1 class="h1">${u ? 'Sua conta.' : 'Entre no Pulse.'}</h1><p class="note">${u ? 'Seus dados ficam salvos no seu servidor e aparecem em qualquer celular em que você entrar.' : 'Com uma conta, seus dados ficam salvos com segurança, você entra em desafios com amigos e usa a IA e o Strava.'}</p></section>`;
    if (!A.configured) return head + `<div class="wrap"><p class="note" style="color:var(--bad)">O servidor ainda não foi configurado neste app (arquivo config.js). Siga o guia de instalação.</p></div>`;
    if (!u) return head + `<div class="wrap">
      ${V.seg([['entrar', 'Entrar'], ['criar', 'Criar conta']], 'au-mode', a.mode)}
      ${a.mode === 'criar' ? `<label class="field">Seu nome<input data-f="auth.name" value="${e(a.name)}" autocomplete="given-name"></label>` : ''}
      <label class="field">E-mail<input type="email" data-f="auth.email" value="${e(a.email)}" autocomplete="email" inputmode="email"></label>
      <label class="field">Senha<input type="password" data-f="auth.pw" value="${e(a.pw)}" autocomplete="${a.mode === 'criar' ? 'new-password' : 'current-password'}"></label>
      ${a.err ? `<p class="note" style="margin:0;color:var(--bad)">${e(a.err)}</p>` : ''}
      <button class="btn" data-a="au-go" ${a.busy ? 'disabled' : ''}>${a.busy ? 'Aguarde…' : a.mode === 'criar' ? 'Criar conta' : 'Entrar'}</button>
      <p class="note" style="font-size:12px">Se você já usou o Pulse sem conta neste celular, seus registros vão junto para a conta nova.</p></div>`;
    const supported = A.pushSupported(), standaloneIOS = /iphone|ipad/i.test(navigator.userAgent) && !window.matchMedia('(display-mode: standalone)').matches;
    const push = st.push || {};
    const sv = U.stv;
    return head + `<div class="wrap">
      <section class="sec">${V.sechead('Conta')}<div class="row"><div class="grow"><span class="t">${e((u.user_metadata || {}).name || (st.profile && st.profile.name) || 'Você')}</span><span class="s">${e(u.email || '')}</span></div></div><div class="row"><div class="grow"><span class="t">Sincronização</span><span class="s">${{ ok: 'Tudo salvo no servidor', local: 'Conectando…', erro: 'Falhou: tento de novo sozinho', quota: 'Dados grandes demais para salvar' }[S.syncState] || S.syncState}</span></div></div></section>
      <section class="sec" style="gap:10px">${V.sechead('Lembretes no celular')}
        ${!supported ? `<p class="note" style="margin:0">${standaloneIOS ? 'No iPhone, as notificações só funcionam com o Pulse instalado: Safari → Compartilhar → Adicionar à Tela de Início, e abra pelo ícone (iOS 16.4 ou mais novo).' : 'Este navegador não aceita notificações. Instale o Pulse na tela inicial e abra pelo ícone.'}</p>` : `
        <span class="note" style="margin:0">O Pulso te avisa uma vez por dia: treino do dia, água ou plano de corrida.</span>
        <div class="chips">${[7, 8, 12, 18, 20].map((h) => V.chip(h + 'h', 'push-hour', h, (push.on ? push.hour : U.pushHour) === h)).join('')}</div>
        ${U.pushMsg ? `<p class="note" style="margin:0">${e(U.pushMsg)}</p>` : ''}
        <div class="grid2"><button class="btn ${push.on ? 'ghost' : ''}" data-a="push-on" ${U.pushBusy ? 'disabled' : ''}>${push.on ? 'Atualizar horário' : 'Ativar notificações'}</button>${push.on ? '<button class="btn ghost" data-a="push-test">Enviar teste</button>' : ''}</div>
        ${push.on ? '<button class="link" data-a="push-off">Desligar notificações</button>' : ''}`}</section>
      <section class="sec" style="gap:10px">${V.sechead('Strava')}<p class="note" style="margin:0">${sv ? (sv.connected ? 'Conectado' + (sv.athlete ? ' como ' + e(sv.athlete) : '') + '.' : 'Não conectado.') : 'Verificando…'}</p>${sv && sv.connected ? '<button class="btn ghost" data-a="stv-off">Desconectar Strava</button>' : '<button class="btn" style="background:#FC4C02;color:#fff" data-a="stv-on">Conectar Strava</button>'}</section>
      <button class="btn ghost" style="color:var(--bad)" data-a="au-out">Sair da conta</button></div>`;
  };
  H['au-mode'] = (v) => { U.auth.mode = v; U.auth.err = ''; };
  H['au-go'] = async () => {
    const a = U.auth; a.err = '';
    if (!/.+@.+\..+/.test(a.email)) { a.err = 'Digite um e-mail válido.'; return; }
    if ((a.pw || '').length < 6) { a.err = 'A senha precisa de pelo menos 6 caracteres.'; return; }
    a.busy = true; P().render();
    try {
      if (a.mode === 'criar') { await A.signUp(a.email.trim(), a.pw, a.name.trim()); if (a.name.trim() && S.state.profile && !S.state.profile.name) S.state.profile.name = a.name.trim(); }
      else await A.signIn(a.email.trim(), a.pw);
      a.pw = ''; a.busy = false;
      await P().connect();
      P().toast('Conta conectada.', 'happy');
      location.hash = S.state.profile ? 'inicio' : 'perfil';
    } catch (er) { a.busy = false; a.err = MSG[er.code] || er.message || 'Não consegui entrar agora.'; }
  };
  H['au-out'] = async () => { await A.pushOff(); await A.signOut(); try { localStorage.removeItem('pulse.app.v1'); localStorage.removeItem('pulse.track'); } catch (er) { } location.hash = 'inicio'; location.reload(); };
  H['push-hour'] = (v) => { U.pushHour = +v; if (S.state.push && S.state.push.on) S.state.push.hour = +v; };
  H['push-on'] = async () => {
    U.pushBusy = true; U.pushMsg = '';
    const hour = (S.state.push && S.state.push.on) ? S.state.push.hour : U.pushHour;
    try { await A.pushOn(hour); S.state.push = { on: true, hour }; S.commit(); U.pushMsg = 'Pronto! Você vai receber o lembrete às ' + hour + 'h.'; }
    catch (er) { U.pushMsg = er.message || 'Não consegui ativar as notificações.'; }
    U.pushBusy = false;
  };
  H['push-off'] = async () => { await A.pushOff(); S.state.push = { on: false, hour: U.pushHour }; S.commit(); U.pushMsg = 'Notificações desligadas.'; };
  H['push-test'] = async () => { const n = await A.pushTest().catch(() => 0); U.pushMsg = n ? 'Teste enviado. Deve chegar em instantes.' : 'Não consegui enviar o teste.'; };
  H['stv-on'] = async () => { try { await A.stravaStart(); } catch (er) { P().toast(er.message || 'Não consegui abrir o Strava.', 'think'); } };
  H['stv-off'] = async () => { try { await A.stravaDisconnect(); U.stv = { connected: false }; if (S.state.strava) S.state.strava.on = false; S.commit(); } catch (er) { P().toast('Não consegui desconectar agora.'); } };
  const oldConta = R.conta;
  R.conta = () => { if (A.user() && Date.now() - (U._stvAt || 0) > 20000) { U._stvAt = Date.now(); A.stravaStatus().then((s) => { U.stv = s; }).catch(() => { U.stv = { connected: false }; }).then(() => P().render()); } return oldConta(); };

  // início sem perfil: atalho para quem já tem conta
  const oldInicio = R.inicio;
  R.inicio = () => { const h = oldInicio(); return !S.state.profile && A.configured && !A.user() ? h.replace('<a class="btn" href="#perfil">Começar</a>', '<a class="btn" href="#perfil">Começar</a><a class="btn ghost" style="margin-top:8px" href="#conta">Já tenho conta</a>') : h; };
  // perfil: atalho para a conta e nome no placar
  const oldPerfil = R.perfil;
  R.perfil = () => oldPerfil().replace('<a class="row" href="#historico">', `<a class="row" href="#conta"><div class="grow"><span class="t">Conta e notificações</span><span class="s">${A.user() ? e(A.user().email || '') : 'Entrar ou criar conta'}</span></div><span class="sub">→</span></a><a class="row" href="#historico">`);
  const oldSave = H['pf-save'];
  H['pf-save'] = () => { const r = oldSave(); if (A.user() && S.state.profile && S.state.profile.name) A.setName(S.state.profile.name).catch(() => { }); return r; };

  // Strava: botão conecta pelo seu servidor
  const PSV = window.PStrava;
  if (PSV) {
    const oldCard = R.stravaCard;
    R.stravaCard = () => {
      if (!P().mcp) return `<section class="sec" style="gap:6px">${V.sechead('Strava')}<p class="note" style="margin:0">Entre na sua conta para conectar o Strava. Ele grava a corrida com a tela apagada e o Pulse importa sozinho.</p><a class="link" href="#conta">Entrar →</a></section>`;
      return oldCard();
    };
    const oldSync = H['strava-sync'];
    H['strava-sync'] = async () => { await oldSync(); if (PSV.status.code === 'server_not_connected') { PSV.status.err = 'Abrindo o Strava para você autorizar…'; P().render(); try { await A.stravaStart(); } catch (er) { PSV.status.err = er.message; } } else if (PSV.status.code === 'not_configured') PSV.status.err = 'O Strava ainda não foi configurado no servidor (veja o guia).'; };
  }
  // volta do Strava: ?strava=ok
  const q = new URLSearchParams(location.search).get('strava');
  if (q) {
    history.replaceState(null, '', location.pathname + location.hash);
    setTimeout(() => {
      const M = { ok: 'Strava conectado! Buscando suas atividades…', cancelado: 'Conexão com o Strava cancelada.', expirou: 'O pedido expirou. Tente conectar de novo.', limite: 'O app do Strava atingiu o limite de atletas. Veja o guia.', erro: 'O Strava recusou a conexão. Tente de novo.' };
      if (P() && P().toast) P().toast(M[q] || M.erro, q === 'ok' ? 'happy' : 'think');
      if (q === 'ok' && PSV) { const s = (S.state.strava = S.state.strava || { on: false, last: 0, ids: [], n: 0 }); s.on = true; const go = () => (P().mcp ? PSV.sync(true) : setTimeout(go, 800)); go(); }
    }, 900);
  }
})(window.PR, window.PH);

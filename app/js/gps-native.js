// Pulse — no app Android, a corrida é gravada por um serviço nativo que continua com a tela desligada.
// No navegador nada muda: o GPS da página segue funcionando com a tela ligada.
(function () {
  const CAP = window.Capacitor, NATIVE = !!(CAP && typeof CAP.isNativePlatform === 'function' && CAP.isNativePlatform());
  if (!NATIVE) return;
  const G = (CAP.registerPlugin && CAP.registerPlugin('GpsTrack')) || (CAP.Plugins && CAP.Plugins.GpsTrack);
  if (!G) return;
  const S = window.PS, H = window.PH, P = () => window.PApp;
  let n = 0, timer = 0;
  const T = () => window.PTrack || { pts: [] };
  const pull = async () => {
    try {
      const r = await G.points({ from: n }); const pts = (r && r.points) || [];
      if (pts.length) { n += pts.length; const rl = S.state.runLive; if (rl && rl.running) { pts.forEach((p) => T().pts.push({ lat: +p.lat, lon: +p.lon, t: +p.t, acc: +p.acc })); rl.gpsOk = true; rl.gpsErr = ''; } try { localStorage.setItem('pulse.track', JSON.stringify(T().pts.slice(-5000))); } catch (er) { } }
    } catch (er) { }
  };
  const loop = () => { clearInterval(timer); timer = setInterval(pull, 4000); };
  const begin = async (keep) => {
    try { await G.start({ keep: !!keep }); if (!keep) n = 0; loop(); return true; }
    catch (er) { const rl = S.state.runLive; if (rl) { rl.gps = false; rl.gpsErr = 'Sem permissão de localização'; } P().toast('Sem permissão de localização: libere nas configurações do celular para gravar o percurso.', 'think'); return false; }
  };
  H['run-start'] = () => { T().pts = []; S.state.runLive = { t0: Date.now(), acc: 0, running: true, gps: true, gpsOk: false, bg: true }; S.commit(); begin(false).then(() => P().render()); };
  H['run-toggle'] = () => {
    const r = S.state.runLive; if (!r) return;
    if (r.running) { clearInterval(timer); return pull().then(() => { r.acc += Date.now() - r.t0; r.running = false; S.commit(); return G.stop().catch(() => { }); }); }
    else { r.t0 = Date.now(); r.running = true; if (r.gps) begin(true); }
    S.commit();
  };
  H['run-stop'] = () => {
    const r = S.state.runLive; if (!r) return;
    clearInterval(timer);
    return pull().then(() => { if (r.running) { r.acc += Date.now() - r.t0; r.running = false; } S.commit(); return G.stop().catch(() => { }); }).then(() => { setTimeout(() => { const el = document.getElementById('run-km-in'); if (el) el.focus(); }, 60); });
  };
  const discard0 = H['run-discard'];
  H['run-discard'] = () => { clearInterval(timer); G.stop().catch(() => { }); G.clear().catch(() => { }); n = 0; return discard0 ? discard0() : undefined; };
  const R = window.PR, old = R.corrida;
  R.corrida = () => old().replace(/O GPS do Pulse funciona com a tela ligada e o app aberto\.[^<]*/, 'Pode apagar a tela e guardar o celular: o GPS continua gravando, e uma notificação do Pulse fica visível enquanto a corrida estiver ligada.');
  // ao voltar para o app (tela ligada de novo), busca o que foi gravado enquanto estava apagada
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.state.runLive && S.state.runLive.running) pull().then(() => P().render()); });
  // app reaberto no meio de uma corrida: continua de onde parou
  setTimeout(async () => { const rl = S.state.runLive; if (!rl || !rl.bg) return; try { const st = await G.status(); n = 0; T().pts = []; await pull(); if (st && st.running) loop(); else if (rl.running) begin(true); P().render(); } catch (er) { } }, 800);
})();

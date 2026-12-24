// Pulse — levar o progresso de uma versão do app para outra (APK antigo → novo, Claude → APK, celular → celular).
// Um arquivo .json com tudo: treinos, refeições, corridas, exames, personagem, acessórios, amigos e configurações.
(function () {
  window.PRoutesX = (window.PRoutesX || []).concat(['transferir']);
  const S = window.PS, V = window.PV, R = window.PR, H = window.PH, U = V.U, e = V.e, P = () => window.PApp;
  const CAP = window.Capacitor, NATIVE = !!(CAP && CAP.isNativePlatform && CAP.isNativePlatform());
  const plug = (n) => NATIVE && ((CAP.Plugins && CAP.Plugins[n]) || (CAP.registerPlugin && CAP.registerPlugin(n)));
  const LISTS = ['workouts', 'runs', 'meals', 'diary', 'matches', 'labs', 'games', 'chat', 'joined', 'friends'];
  const where = () => NATIVE ? 'app Android' : window.PULSE_INDEP ? 'app instalado pelo navegador' : window.PULSE_STANDALONE ? 'versão de teste' : 'Pulse no Claude';

  const summary = (st) => ({ treinos: (st.workouts || []).length, corridas: (st.runs || []).length, refeicoes: (st.meals || []).length, exames: (st.labs || []).length, xp: st.xp || 0, nivel: S.level(st.xp || 0), nome: String((st.profile && st.profile.name) || '').split(' ')[0] });
  const pack = () => JSON.stringify({ app: 'pulse', version: 3, exported: new Date().toISOString(), from: where(), summary: summary(S.state), state: S.state });

  // junta dois progressos sem perder nada: listas pelo id, números pelo maior, o resto pelo mais recente
  const merge = (cur, inc) => {
    const out = Object.assign({}, cur);
    const newer = !cur.profile || (inc.updated || 0) > (cur.updated || 0); // aparelho recém-instalado: vale o do arquivo
    Object.keys(inc).forEach((k) => {
      const a = cur[k], b = inc[k];
      if (LISTS.includes(k) && Array.isArray(b)) {
        if (b.every((x) => typeof x !== 'object')) { out[k] = [...new Set([...(a || []), ...b])]; return; }
        const by = new Map(); (a || []).forEach((x) => by.set(x && x.id != null ? x.id : JSON.stringify(x), x)); b.forEach((x) => { const id = x && x.id != null ? x.id : JSON.stringify(x); if (!by.has(id)) by.set(id, x); });
        out[k] = [...by.values()].sort((x, y) => (x.ts || 0) - (y.ts || 0) || String(x.d || '').localeCompare(String(y.d || '')));
      } else if (typeof b === 'number' && typeof a === 'number' && /^(xp|bestStreak|maxStreak)$/.test(k)) out[k] = Math.max(a, b);
      else if (k === 'stats' && a && b) { out[k] = Object.assign({}, a); Object.keys(b).forEach((s) => { out[k][s] = typeof b[s] === 'number' && typeof a[s] === 'number' ? Math.max(a[s], b[s]) : (a[s] == null ? b[s] : a[s]); }); }
      else if (k === 'water' && a && b) { out[k] = Object.assign({}, a); Object.keys(b).forEach((d) => { out[k][d] = Math.max(a[d] || 0, b[d] || 0); }); }
      else if (a == null || (newer && k !== 'updated')) out[k] = b;
    });
    return out;
  };
  const apply = (st, mode) => {
    const months = new Set(); const kinds = ['workouts', 'runs', 'meals', 'diary', 'matches'];
    S.state = mode === 'replace' ? Object.assign({}, st) : merge(S.state, st);
    S.state.updated = Date.now();
    kinds.forEach((k) => (S.state[k] || []).forEach((x) => x && x.d && months.add(S.month(x.d))));
    S.commit({ months: [...months] });
  };

  R.transferir = () => {
    const st = S.state, me = summary(st), inc = U.trIn, logged = window.PAuth && window.PAuth.user && window.PAuth.user();
    const box = (s) => `<div class="tf-sum"><span><b>${s.treinos}</b>treinos</span><span><b>${s.corridas}</b>corridas</span><span><b>${s.refeicoes}</b>refeições</span><span><b>${s.nivel}</b>nível</span></div>`;
    const incoming = inc ? `<section class="sec tf-in" style="gap:10px">${V.sechead('Progresso encontrado', inc.from || '')}<p class="note" style="margin:0">Arquivo de ${new Date(inc.exported || Date.now()).toLocaleDateString('pt-BR')}${inc.summary && inc.summary.nome ? ', de ' + e(inc.summary.nome) : ''}.</p>${box(summary(inc.state))}
      <button class="btn cob" data-a="tf-apply" data-v="merge">Juntar com o que já tenho aqui</button>
      <button class="btn ghost" data-a="tf-apply" data-v="replace">Substituir tudo por este arquivo</button>
      <p class="note" style="margin:0;font-size:12.5px">Juntar mantém os dois lados: nada some, e treinos ou refeições repetidos não duplicam. Substituir apaga o progresso deste aparelho e fica só o do arquivo.</p>
      <button class="link" data-a="tf-cancel">Cancelar</button></section>` : '';
    return `<section class="hero">${V.blobs([[150, 10, 260, 260, '#2F54EB', .5], [-40, 200, 220, 200, '#FF8A7A', .35]])}${V.top([V.back('eu', 'Perfil'), 'Levar meu progresso', ''])}
      <h1 class="h1">Leve tudo junto.</h1><p class="lead" style="margin:0">Para atualizar o app, trocar de celular ou passar da versão do Claude para o APK. Vai tudo: treinos, refeições, corridas, exames, personagem, acessórios e amigos.</p>
      <div class="tf-now"><span class="sub">Neste aparelho (${where()})</span>${box(me)}</div></section>
      <div class="wrap">${incoming}
        <section class="sec" style="gap:10px">${V.sechead('1. Enviar daqui')}
          <button class="btn cob" data-a="tf-send">${NATIVE ? 'Enviar arquivo de progresso' : 'Baixar arquivo de progresso'}</button>
          <p class="note" style="margin:0;font-size:13px">${NATIVE ? 'Abre o menu de compartilhar: mande para você mesmo no WhatsApp, e-mail ou Google Drive, ou salve nos arquivos do celular.' : 'Salva o arquivo pulse-progresso.json. Mande para o celular (WhatsApp, e-mail ou Drive) se a outra versão estiver em outro aparelho.'}</p>
          <button class="btn ghost sm" data-a="tf-copy">Copiar como texto</button></section>
        <section class="sec" style="gap:10px">${V.sechead('2. Receber na outra versão')}
          <label class="btn ghost">Escolher arquivo de progresso<input class="sr" type="file" accept="application/json,.json,text/plain" data-file="tf-file"></label>
          <details class="lb-more"><summary>Colar o texto copiado</summary><textarea class="tf-ta" data-f="trPaste" placeholder="Cole aqui o texto do progresso">${e(U.trPaste || '')}</textarea><button class="btn ghost sm" data-a="tf-paste">Usar este texto</button></details>
          ${U.trErr ? `<p class="note" style="color:var(--bad);margin:0">${e(U.trErr)}</p>` : ''}</section>
        ${window.PULSE_INDEP ? `<section class="sec" style="gap:8px">${V.sechead('Com conta, é automático')}<p class="note" style="margin:0">${logged ? 'Você está na sua conta: na outra versão, é só entrar com o mesmo e-mail que o progresso aparece sozinho.' : 'Se você entrar na sua conta, o progresso fica salvo no servidor e aparece em qualquer versão em que você entrar.'}</p>${R.conta && !logged ? '<a class="btn ghost sm" href="#conta">Entrar na conta</a>' : ''}</section>` : ''}
        <section class="sec" style="gap:8px">${V.sechead('Ao atualizar o APK')}<p class="note" style="margin:0">Instalar o APK novo por cima do antigo mantém seus dados, porque os dois são assinados com a mesma chave. Por garantia, envie o arquivo de progresso antes de atualizar. Se o Android pedir para desinstalar o antigo, é aí que o arquivo salva o seu progresso.</p></section>
      </div>`;
  };
  const read = (text) => {
    let d; try { d = JSON.parse(String(text).trim()); } catch (er) { return 'Não reconheci este arquivo. Ele precisa ser o pulse-progresso.json.'; }
    const st = d && d.state; if (!d || d.app !== 'pulse' || !st || typeof st !== 'object' || !Array.isArray(st.workouts) || !Array.isArray(st.meals)) return 'Este arquivo não é um progresso do Pulse.';
    U.trIn = d; U.trErr = ''; return '';
  };
  H['tf-file'] = (file) => { if (!file) return; const rd = new FileReader(); rd.onload = () => { U.trErr = read(rd.result); P().render(); window.scrollTo(0, 0); }; rd.readAsText(file); };
  H['tf-paste'] = () => { U.trErr = read(U.trPaste || ''); if (!U.trErr) U.trPaste = ''; window.scrollTo(0, 0); };
  H['tf-cancel'] = () => { U.trIn = null; };
  H['tf-apply'] = (mode) => {
    const d = U.trIn; if (!d) return;
    if (mode === 'replace' && !confirmed) { confirmed = true; P().toast('Toque de novo em “Substituir” para confirmar: o progresso deste aparelho será apagado.', 'surprise'); setTimeout(() => { confirmed = false; }, 6000); return false; }
    confirmed = false;
    apply(d.state, mode); U.trIn = null;
    P().toast(mode === 'replace' ? 'Progresso substituído pelo do arquivo.' : 'Progresso juntado. Está tudo aqui.', 'happy');
    location.hash = 'inicio'; return false;
  };
  let confirmed = false;
  H['tf-copy'] = async () => { try { await navigator.clipboard.writeText(pack()); P().toast('Progresso copiado. Cole na outra versão, em “Colar o texto copiado”.', 'happy'); } catch (er) { P().toast('Não consegui copiar aqui. Use o arquivo.', 'think'); } return false; };
  H['tf-send'] = async () => {
    const data = pack(), name = 'pulse-progresso-' + S.today() + '.json';
    const FS = plug('Filesystem'), SH = plug('Share');
    if (FS && SH) { try { const w = await FS.writeFile({ path: name, data, directory: 'CACHE', encoding: 'utf8' }); await SH.share({ title: 'Progresso do Pulse', text: 'Meu progresso do Pulse', files: [w.uri], dialogTitle: 'Enviar progresso' }); return false; } catch (er) { if (er && /cancel/i.test(String(er.message || er))) return false; } }
    const dl = P().downloads;
    if (dl) { try { await dl.save({ filename: name, data }); P().toast('Arquivo de progresso salvo.', 'happy'); return false; } catch (er) { } }
    try { const f = new File([data], name, { type: 'application/json' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Progresso do Pulse' }); return false; } } catch (er) { if (er && er.name === 'AbortError') return false; }
    try { const b = new Blob([data], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800); P().toast('Arquivo de progresso salvo em Downloads.', 'happy'); }
    catch (er) { H['tf-copy'](); }
    return false;
  };

  // atalhos: no Perfil (Ajustes) e na primeira tela de quem acabou de instalar
  const oldEu = R.eu;
  R.eu = () => { const h = oldEu(); const row = `<a class="row" href="#transferir"><div class="grow"><span class="t">Levar meu progresso</span><span class="s">Para atualizar o app ou trocar de celular</span></div><span class="sub">›</span></a>`; const i = h.indexOf('<a class="row" href="#perfil">'); return i > 0 ? h.slice(0, i) + row + h.slice(i) : h; };
  const oldInicio = R.inicio;
  R.inicio = () => { const h = oldInicio(); if (S.state.profile) return h; return h.replace(/(<a class="btn"[^>]*href="#perf[^"]*"[^>]*>[^<]*<\/a>)/, '$1<a class="link tf-first" href="#transferir">Já uso o Pulse: trazer meu progresso</a>'); };
})();

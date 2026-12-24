// Pulse — exames de sangue na Dieta: foto ou PDF do exame → valores lidos pelo Claude → você confere e salva.
// Cada resultado mostra a faixa de referência, o histórico e como a sua dieta da semana se relaciona com ele.
(function () {
  window.PRoutesX = (window.PRoutesX || []).concat(['exame', 'exames']);
  const S = window.PS, V = window.PV, R = window.PR, H = window.PH, D = window.PD, U = V.U, e = V.e, P = () => window.PApp;
  const female = () => { const p = S.state.profile || {}; return p.sex === 'm' ? false : p.sex === 'f' || p.sex === 'mulher'; };
  // chave, nome, unidade, faixa [baixo, alto] (null = sem limite), nutriente da dieta ligado, dica
  const A = () => { const f = female(); return [
    ['vitd', 'Vitamina D (25-OH)', 'ng/mL', [20, 100], 'vd', 'Sol de 15 a 20 minutos em dias claros, peixes gordos (sardinha, salmão) e ovos. Suplemento só com orientação.'],
    ['b12', 'Vitamina B12', 'pg/mL', [200, 900], 'b12', 'Carnes, peixes, ovos e laticínios. Quem não come carne costuma precisar de suplemento.'],
    ['folato', 'Ácido fólico', 'ng/mL', [4, null], null, 'Feijão, lentilha, folhas verde-escuras e laranja.'],
    ['ferritina', 'Ferritina', 'ng/mL', f ? [15, 150] : [30, 400], 'fe', 'Carne vermelha magra, feijão e lentilha. Comer com uma fruta cítrica ajuda a absorver o ferro.'],
    ['ferro', 'Ferro sérico', 'mcg/dL', [60, 170], 'fe', 'Carne vermelha magra, feijão, grão-de-bico e folhas escuras, com vitamina C na mesma refeição.'],
    ['hemoglobina', 'Hemoglobina', 'g/dL', f ? [12, 15.5] : [13.5, 17.5], 'fe', 'Ferro, B12 e ácido fólico na dieta ajudam a manter a hemoglobina.'],
    ['glicose', 'Glicose em jejum', 'mg/dL', [70, 99], 'sug', 'Menos açúcar e farinha branca, mais fibras e proteína em cada refeição.'],
    ['hba1c', 'Hemoglobina glicada', '%', [null, 5.6], 'sug', 'A glicada mostra a média de açúcar dos últimos 3 meses: fibras, menos doces e exercício ajudam.'],
    ['colesterol', 'Colesterol total', 'mg/dL', [null, 189], 'sat', 'Menos frituras e embutidos, mais aveia, feijão, azeite e peixe.'],
    ['ldl', 'LDL', 'mg/dL', [null, 129], 'sat', 'Diminua gordura saturada (carne gorda, manteiga, frituras) e aumente fibras.'],
    ['hdl', 'HDL', 'mg/dL', [40, null], null, 'Exercício aeróbico, azeite, castanhas e peixe ajudam a subir o HDL.'],
    ['trig', 'Triglicerídeos', 'mg/dL', [null, 149], 'sug', 'Corte açúcar, refrigerante e álcool; prefira carboidratos integrais.'],
    ['sodio', 'Sódio no sangue', 'mEq/L', [135, 145], 'na', 'O sódio do sangue fica estável mesmo com sal demais na comida; ainda assim vale manter o sal abaixo de 5 g por dia.'],
    ['potassio', 'Potássio', 'mEq/L', [3.5, 5.1], 'k', 'Banana, batata, feijão, abacate e folhas.'],
    ['calcio', 'Cálcio', 'mg/dL', [8.5, 10.5], 'ca', 'Leite, iogurte, queijo branco, sardinha e brócolis.'],
    ['magnesio', 'Magnésio', 'mg/dL', [1.7, 2.4], 'mg', 'Castanhas, aveia, espinafre, feijão e chocolate amargo.'],
    ['zinco', 'Zinco', 'mcg/dL', [70, 120], 'zn', 'Carnes, frango, ovos, castanhas e sementes de abóbora.']
  ]; };
  const META = () => Object.fromEntries(A().map((a) => [a[0], a]));
  const DIETN = { vd: 'vitamina D', b12: 'vitamina B12', fe: 'ferro', sug: 'açúcar adicionado', sat: 'gordura saturada', na: 'sódio', k: 'potássio', ca: 'cálcio', mg: 'magnésio', zn: 'zinco' };
  const labs = () => (S.state.labs || []).slice().sort((a, b) => (a.d < b.d ? 1 : -1));
  const range = (it) => { const m = META()[it.key]; const lo = it.lo != null ? it.lo : m ? m[3][0] : null, hi = it.hi != null ? it.hi : m ? m[3][1] : null; return [lo, hi]; };
  const status = (it) => { const [lo, hi] = range(it), v = +it.value; if (!Number.isFinite(v)) return 'na'; if (lo != null && v < lo) return 'low'; if (hi != null && v > hi) return 'high'; return 'ok'; };
  const SL = { low: 'Abaixo', high: 'Acima', ok: 'Na faixa', na: '—' };
  const fmtV = (v) => S.fmt(+v, Math.abs(+v) < 10 ? 1 : 0);
  // média da dieta nos últimos 7 dias registrados (% da meta) para ligar exame e alimentação
  const dietPct = (k) => { const t = S.targets(), days = []; for (let i = 0; i < 7; i++) days.push(S.dayOffset(-i)); const tot = days.map((d) => S.dayTotals(d)).filter((x) => x.kcal > 0); if (!tot.length || !t[k]) return null; const a = tot.reduce((s, x) => s + (x[k] || 0), 0) / tot.length; return { a, p: Math.round(a / (k === 'na' ? 2000 : t[k]) * 100) }; };
  const dietLine = (m) => { if (!m || !m[4]) return ''; const d = dietPct(m[4]); if (!d) return ''; const lim = ['sug', 'sat', 'na'].includes(m[4]); return `<p class="lb-diet"><b>Na sua dieta:</b> ${DIETN[m[4]]} ${lim ? `em ${d.p}% do limite` : `em ${d.p}% da recomendação`} na média dos últimos 7 dias.</p>`; };
  const bar = (it) => { const [lo, hi] = range(it), v = +it.value; const a = lo != null ? lo : (hi != null ? hi * 0.5 : v * 0.5), b = hi != null ? hi : a * 2; const min = Math.min(v, a - (b - a) * 0.5), max = Math.max(v, b + (b - a) * 0.5), X = (x) => ((x - min) / ((max - min) || 1) * 100).toFixed(1);
    return `<span class="lb-bar"><i class="lb-ok" style="left:${lo != null ? X(lo) : 0}%;right:${hi != null ? 100 - X(hi) : 0}%"></i><em class="${status(it)}" style="left:${X(v)}%"></em></span><span class="lb-ref">${lo != null && hi != null ? `Referência ${fmtV(lo)} a ${fmtV(hi)} ${e(it.unit || '')}` : lo != null ? `Referência acima de ${fmtV(lo)} ${e(it.unit || '')}` : hi != null ? `Referência abaixo de ${fmtV(hi)} ${e(it.unit || '')}` : 'Sem faixa de referência'}${it.lo != null || it.hi != null ? ' · do seu laboratório' : ''}</span>`; };

  // ---------- seção na Dieta ----------
  R.labSection = () => {
    const L = labs(), last = L[0];
    if (!last) return `<section class="sec" style="gap:10px">${V.sechead('Exames de sangue')}<div class="lb-empty"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c3 4.5 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 3-6.5 6-11z"/><path d="M9.5 14.5h5M12 12v5"/></svg><div><b>Junte seu exame à sua dieta</b><span>Mande uma foto ou o PDF do exame. Eu leio vitamina D, B12, ferro, glicose, colesterol, sódio e outros, e mostro o que comer para cada um.</span></div></div><a class="btn cob" href="#exame" data-a="lb-new">Adicionar exame</a></section>`;
    const items = last.items.filter((it) => Number.isFinite(+it.value)), off = items.filter((it) => status(it) !== 'ok');
    const order = items.slice().sort((a, b) => (status(a) === 'ok') - (status(b) === 'ok'));
    return `<section class="sec" style="gap:10px">${V.sechead('Exames de sangue', V.dm(last.d))}<a class="lb-sum" href="#exames"><span class="lb-n ${off.length ? 'warn' : 'ok'}"><b>${off.length}</b><small>${off.length === 1 ? 'fora da faixa' : 'fora da faixa'}</small></span><span class="grow"><b>${off.length ? off.slice(0, 3).map((it) => e(it.name)).join(', ') + (off.length > 3 ? ' e mais ' + (off.length - 3) : '') : 'Tudo dentro da faixa'}</b><span>${items.length} resultado${items.length > 1 ? 's' : ''}${last.lab ? ' · ' + e(last.lab) : ''} · toque para ver todos</span></span><span class="sub">›</span></a>
      <div class="lb-chips">${order.slice(0, 6).map((it) => `<a class="lb-c ${status(it)}" href="#exames" data-a="lb-open" data-v="${e(it.key + '|' + it.name)}"><span>${e(it.name)}</span><b>${fmtV(it.value)}</b></a>`).join('')}</div>
      <a class="btn ghost sm" href="#exame" data-a="lb-new">Adicionar outro exame</a></section>`;
  };
  const oldDieta = R.dieta;
  R.dieta = () => { const html = oldDieta(); if (!S.state.profile) return html; const sec = R.labSection(); const i = html.indexOf('<section class="sec" style="gap:12px">' + V.sechead('Para ficar de olho', '7 dias')); return i > 0 ? html.slice(0, i) + sec + html.slice(i) : html.replace('</div><p class="note" style="font-size:12px">Valores estimados', sec + '</div><p class="note" style="font-size:12px">Valores estimados'); };

  // ---------- todos os resultados ----------
  R.exames = () => {
    const L = labs(); if (!L.length) { location.hash = 'exame'; return ''; }
    const sel = L.find((x) => x.id === U.lbSel) || L[0], M = META();
    const hist = (it) => L.slice().reverse().map((x) => ({ d: x.d, v: (x.items.find((y) => y.key === it.key && (it.key !== 'outro' || y.name === it.name)) || {}).value })).filter((p) => Number.isFinite(+p.v));
    const spark = (pts) => { if (pts.length < 2) return ''; const ys = pts.map((p) => +p.v), mn = Math.min(...ys), mx = Math.max(...ys), X = (i) => 6 + i / (pts.length - 1) * 108, Y = (v) => 4 + (1 - (v - mn) / ((mx - mn) || 1)) * 24; return `<svg class="lb-sp" viewBox="0 0 120 32" aria-hidden="true"><path d="${pts.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(+p.v).toFixed(1)).join(' ')}" fill="none" stroke="#FF8A7A" stroke-width="2" stroke-linecap="round"/></svg>`; };
    const open = U.lbOpen;
    const rows = sel.items.filter((it) => Number.isFinite(+it.value)).sort((a, b) => (status(a) === 'ok') - (status(b) === 'ok')).map((it) => { const k = it.key + '|' + it.name, m = M[it.key], on = open === k, st = status(it), h = hist(it);
      return `<div class="lb-r${on ? ' open' : ''}"><button type="button" class="lb-h" data-a="lb-open" data-v="${e(k)}" aria-expanded="${on}"><span class="lb-dot ${st}"></span><span class="grow"><b>${e(it.name)}</b><span>${SL[st]}${h.length > 1 ? ` · antes ${fmtV(h[h.length - 2].v)}` : ''}</span></span><b class="lb-v">${fmtV(it.value)} <small>${e(it.unit || '')}</small></b></button>${on ? `<div class="lb-x">${bar(it)}${spark(h)}${m && st !== 'ok' ? `<p><b>Na comida:</b> ${m[5]}</p>` : m ? `<p>${m[5]}</p>` : ''}${dietLine(m)}</div>` : ''}</div>`; }).join('');
    return `<section class="hero">${V.blobs([[170, 20, 260, 240, '#FF8A7A', .4], [-40, 180, 220, 200, '#2F54EB', .4]])}${V.top([V.back('dieta', 'Dieta'), 'Exames de sangue', V.dm(sel.d)])}
      <h1 class="h1">Seu sangue em números.</h1>${L.length > 1 ? `<div class="chips" style="margin-top:8px">${L.map((x) => V.chip(V.dm(x.d) + (x.lab ? ' · ' + e(x.lab).slice(0, 14) : ''), 'lb-sel', x.id, x.id === sel.id)).join('')}</div>` : ''}
      <div class="lb-leg"><span><i class="ok"></i>Na faixa</span><span><i class="low"></i>Abaixo</span><span><i class="high"></i>Acima</span></div></section>
      <div class="wrap"><section class="sec" style="gap:0">${rows}</section>
      <div class="grid2"><a class="btn ghost" href="#exame" data-a="lb-new">Adicionar exame</a><button class="btn ghost" style="color:var(--bad)" data-a="lb-del" data-v="${sel.id}">Apagar este exame</button></div>
      <p class="note" style="font-size:12px">As faixas variam entre laboratórios: quando o exame traz a referência, uso a dele. Isto ajuda a ligar exame e alimentação, mas não é diagnóstico. Leve os resultados ao seu médico ou nutricionista, principalmente os que estão fora da faixa.</p></div>`;
  };
  H['lb-sel'] = (id) => { U.lbSel = id; U.lbOpen = null; };
  H['lb-open'] = (k) => { U.lbOpen = U.lbOpen === k ? null : k; if (!/exames/.test(location.hash)) { location.hash = 'exames'; } };
  H['lb-del'] = (id) => { S.state.labs = (S.state.labs || []).filter((x) => x.id !== id); U.lbSel = null; S.commit(); P().toast('Exame apagado.', 'think'); if (!(S.state.labs || []).length) location.hash = 'dieta'; };

  // ---------- adicionar: enviar, conferir, salvar ----------
  const blank = () => ({ files: [], thumbs: [], busy: false, err: '', items: null, d: S.today(), lab: '' });
  H['lb-new'] = () => { U.lb = blank(); return false; };
  R.exame = () => {
    const x = U.lb || (U.lb = blank());
    const keys = A();
    const pick = `<div class="lb-up">${x.thumbs.map((t, i) => `<span class="lb-th">${t ? `<img src="${t}" alt="Página ${i + 1} do exame">` : '<b>PDF</b>'}</span>`).join('')}<label class="lb-add"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/></svg><span>${x.files.length ? 'Mais páginas' : 'Foto ou PDF do exame'}</span><input class="sr" type="file" accept="image/*,application/pdf" multiple data-file="lb-file"></label></div>`;
    const review = x.items ? `<section class="sec" style="gap:10px">${V.sechead('Confira os valores', x.items.length + ' encontrados')}<p class="note" style="margin:0;font-size:13px">Corrija o que eu tiver lido errado antes de salvar.</p>
      <div class="grid2"><label class="field">Data do exame<input type="date" data-f="lb.d" value="${e(x.d)}"></label><label class="field">Laboratório<input type="text" data-f="lb.lab" value="${e(x.lab)}" placeholder="opcional"></label></div>
      ${x.items.map((it, i) => `<div class="lb-ed"><div class="grow"><b>${e(it.name)}</b><span>${(() => { const [lo, hi] = range(it); return lo != null || hi != null ? 'ref. ' + (lo != null ? fmtV(lo) : '') + (lo != null && hi != null ? '–' : hi != null ? 'até ' : '+') + (hi != null ? fmtV(hi) : '') : 'sem referência'; })()}</span></div><input type="text" inputmode="decimal" aria-label="Valor de ${e(it.name)}" data-f="lb.items.${i}.value" value="${e(String(it.value).replace('.', ','))}"><span class="lb-u">${e(it.unit || '')}</span><button class="link" style="color:var(--bad)" data-a="lb-rm" data-v="${i}" aria-label="Remover ${e(it.name)}">×</button></div>`).join('')}
      <details class="lb-more"><summary>Adicionar um resultado que faltou</summary><div class="chips">${keys.filter((k) => !x.items.some((it) => it.key === k[0])).map((k) => V.chip(k[1], 'lb-addk', k[0])).join('')}</div></details>
      <button class="btn cob" data-a="lb-save">Salvar exame</button></section>` : '';
    return `<section class="hero">${V.blobs([[170, 20, 260, 240, '#FF8A7A', .4], [-40, 180, 220, 200, '#2F54EB', .4]])}${V.top([V.back('dieta', 'Dieta'), 'Novo exame', ''])}<h1 class="h1">Exame de sangue.</h1><p class="lead" style="margin:0">Tire foto das páginas com os resultados ou escolha o PDF do laboratório.</p>${pick}
      ${x.files.length && !x.items ? `<button class="btn cob dt-go" data-a="lb-read" ${x.busy ? 'disabled' : ''}>${x.busy ? 'Lendo o exame…' : 'Ler o exame'}</button>` : ''}${x.err ? `<p class="note" style="color:var(--bad);margin:8px 0 0">${e(x.err)}</p>` : ''}
      ${!x.items ? `<button class="link" data-a="lb-manual">Prefiro digitar os valores</button>` : ''}</section>
      <div class="wrap">${review}<p class="note" style="font-size:12px">O exame fica só na sua conta: não aparece para amigos nem no placar. A leitura pode errar números, por isso você confere antes de salvar.</p></div>`;
  };
  // fotos grandes ficam menores para caber no envio, sem perder a leitura
  const shrink = (blob, max = 1700) => new Promise((res) => { const img = new Image(), url = URL.createObjectURL(blob); img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); c.toBlob((b) => res(b ? new File([b], 'exame.jpg', { type: 'image/jpeg' }) : blob), 'image/jpeg', 0.86); }; img.onerror = () => { URL.revokeObjectURL(url); res(blob); }; img.src = url; });
  const loadPdfJs = () => window.pdfjsLib ? Promise.resolve(window.pdfjsLib) : new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'; s.onload = () => { try { window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'; } catch (er) { } res(window.pdfjsLib); }; s.onerror = rej; document.head.appendChild(s); });
  const pdfPages = async (file) => { const lib = await loadPdfJs(); const doc = await lib.getDocument({ data: await file.arrayBuffer() }).promise; const out = []; for (let i = 1; i <= Math.min(doc.numPages, 6); i++) { const pg = await doc.getPage(i), vp = pg.getViewport({ scale: 2 }), c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height; await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise; const b = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85)); if (b) out.push(new File([b], 'pagina-' + i + '.jpg', { type: 'image/jpeg' })); } return out; };
  H['lb-file'] = async (input) => {
    const x = U.lb || (U.lb = blank()), files = input && input.length != null && !(input instanceof Blob) ? [...input] : [input].filter(Boolean);
    x.err = '';
    for (const f of files) {
      if (/pdf/i.test(f.type) || /\.pdf$/i.test(f.name || '')) {
        x.busy = true; P().render();
        try { const pages = await pdfPages(f); pages.forEach((p) => { x.files.push(p); x.thumbs.push(URL.createObjectURL(p)); }); }
        catch (er) { x.err = 'Não consegui abrir o PDF aqui. Tire um print ou uma foto das páginas com os resultados.'; }
        x.busy = false;
      } else if (/^image\//.test(f.type)) { const s = await shrink(f); x.files.push(s); x.thumbs.push(URL.createObjectURL(s)); }
    }
    x.files = x.files.slice(0, 6); x.thumbs = x.thumbs.slice(0, 6); P().render();
  };
  const PROMPT = (keys) => `Esta é a foto de um exame de sangue brasileiro. Extraia os resultados. Responda só JSON: {"date":"AAAA-MM-DD ou null","lab":"nome do laboratório ou vazio","items":[{"key":"uma de: ${keys.join(', ')}, ou outro","name":"nome do exame como aparece","value":número,"unit":"unidade","ref_low":número ou null,"ref_high":número ou null}]}. Use ponto como separador decimal. ref_low e ref_high são a faixa de referência impressa no exame para adultos (do sexo ${female() ? 'feminino' : 'masculino'}, se houver separação); use null quando não houver. Inclua outros exames de sangue relevantes com key "outro", mas ignore dados pessoais, nomes de médicos e números de pedido.`;
  const cleanAI = (j) => { const ks = A().map((a) => a[0]), M = META(); const seen = new Set();
    return (Array.isArray(j && j.items) ? j.items : []).slice(0, 40).map((it) => { const key = ks.includes(it.key) ? it.key : 'outro', v = +String(it.value).replace(',', '.'); const lo = it.ref_low == null || it.ref_low === '' ? null : +it.ref_low, hi = it.ref_high == null || it.ref_high === '' ? null : +it.ref_high;
      return { key, name: String(it.name || (M[key] ? M[key][1] : 'Exame')).slice(0, 48), value: Number.isFinite(v) ? v : '', unit: String(it.unit || (M[key] ? M[key][2] : '')).slice(0, 12), lo: Number.isFinite(lo) ? lo : null, hi: Number.isFinite(hi) ? hi : null }; })
      .filter((it) => it.value !== '' && !seen.has(it.key + it.name) && seen.add(it.key + it.name)); };
  H['lb-read'] = async () => {
    const x = U.lb; if (!x || !x.files.length) return;
    x.busy = true; x.err = ''; P().render();
    const keys = A().map((a) => a[0]); let items = [], date = null, lab = '', none = false;
    for (let i = 0; i < x.files.length; i += 2) {
      const j = await P().askJSON(PROMPT(keys), x.files.slice(i, i + 2));
      if (j === null) { none = true; break; }
      items = items.concat(cleanAI(j)); if (!date && j && /^\d{4}-\d{2}-\d{2}$/.test(j.date || '')) date = j.date; if (!lab && j && j.lab) lab = String(j.lab).slice(0, 40);
    }
    const seen = new Set(); items = items.filter((it) => !seen.has(it.key + it.name) && seen.add(it.key + it.name));
    x.busy = false;
    if (none) x.err = window.PULSE_STANDALONE ? 'Nesta versão a leitura automática não está ligada. Toque em “Prefiro digitar os valores”.' : window.PULSE_INDEP ? 'A leitura automática precisa da sua conta e da IA ligada no servidor. Você pode digitar os valores.' : 'A leitura automática precisa do Claude conectado ao app. Você pode digitar os valores.';
    else if (!items.length) x.err = 'Não encontrei resultados nesta imagem. Tente uma foto mais de perto, reta e com boa luz.';
    else { x.items = items; if (date && date <= S.today()) x.d = date; x.lab = lab; }
    P().render();
  };
  H['lb-manual'] = () => { const x = U.lb || (U.lb = blank()); x.items = ['vitd', 'b12', 'ferritina', 'glicose', 'colesterol', 'trig'].map((k) => { const m = META()[k]; return { key: k, name: m[1], value: '', unit: m[2], lo: null, hi: null }; }); x.err = ''; };
  H['lb-addk'] = (k) => { const x = U.lb, m = META()[k]; if (!x || !x.items || !m) return; x.items.push({ key: k, name: m[1], value: '', unit: m[2], lo: null, hi: null }); };
  H['lb-rm'] = (i) => { const x = U.lb; if (x && x.items) x.items.splice(+i, 1); };
  H['lb-save'] = () => {
    const x = U.lb; if (!x || !x.items) return;
    const items = x.items.map((it) => Object.assign({}, it, { value: +String(it.value).replace(',', '.') })).filter((it) => Number.isFinite(it.value) && String(it.value) !== '');
    if (!items.length) { P().toast('Preencha pelo menos um valor.', 'think'); return false; }
    const st = S.state; st.labs = st.labs || []; const id = S.uid();
    st.labs.push({ id, d: x.d || S.today(), lab: x.lab || '', items, ts: Date.now() });
    (x.thumbs || []).forEach((t) => { try { URL.revokeObjectURL(t); } catch (er) { } });
    U.lb = null; U.lbSel = id; U.lbOpen = null; S.commit();
    const off = items.filter((it) => status(it) !== 'ok').length;
    P().toast(off ? `Exame salvo: ${off} resultado${off > 1 ? 's' : ''} fora da faixa.` : 'Exame salvo: tudo dentro da faixa.', off ? 'think' : 'happy');
    location.hash = 'exames'; return false;
  };
})();

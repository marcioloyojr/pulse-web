// Pulse — acessórios dos personagens (proposta). Cada peça se encaixa no contorno medido de cada personagem.
// Cores em tons da paleta original: a paleta Riso troca automaticamente (cobalto, amarelo, azul).
window.PAcc = (function () {
  const EDGE = {"gota":{"t":14,"e":[null,null,null,null,null,null,null,[69,69],[65.5,66],[63.5,63.5],[62,62],[60.5,61],[59,60.5],[57.5,60],[56,60],[55,60.5],[53.5,62],[52,64.5],[50.5,67],[48.5,69.5],[47,72],[45.5,74],[43.5,76],[42,78],[40.5,80],[39,81.5],[37.5,83.5],[36.5,85],[35,86],[34,87.5],[32.5,88.5],[31.5,89.5],[30.5,90.5],[29.5,91.5],[29,92],[28,92.5],[27.5,93],[27,93.5],[26.5,94],[26,94.5],[25.5,94.5],[25.5,94.5],[25.5,94.5],[25,95],[25,95],[25.5,94.5],[25.5,94.5],[25.5,94.5],[26,94],[26.5,93.5],[27,93],[28,92],[28.5,91.5],[29.5,90.5],[31,89],[32.5,87.5],[34,86],[36,84],[38.5,81.5],[41,79],[45,75],[51.5,68.5],null,null]},"orelhas":{"t":26,"e":[null,null,null,null,null,null,null,null,null,null,null,null,null,[60,60],[49.5,70.5],[45.5,74.5],[42.5,77.5],[40,80],[37.5,82.5],[36,84],[34.5,85.5],[33,87],[32,88],[30.5,89.5],[29.5,90.5],[28.5,91.5],[28,92],[27,93],[26.5,93.5],[26,94],[25.5,94.5],[25,95],[24.5,95.5],[24,96],[24,96],[23.5,96.5],[23.5,96.5],[23.5,96.5],[23.5,96.5],[23.5,96.5],[23.5,96.5],[23.5,96.5],[23.5,96.5],[23.5,96.5],[24,96],[24,96],[24.5,95.5],[25,95],[25.5,94.5],[26,94],[26.5,93.5],[27.5,92.5],[28.5,91.5],[29.5,90.5],[31,89],[32.5,87.5],[34,86],[36,84],[38.5,81.5],[41,79],[45,75],[51,69],null,null]},"antena":{"t":32,"e":[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,[53,67],[48,72],[45,75],[42.5,77.5],[41,79],[39.5,80.5],[38.5,81.5],[38,82],[37.5,82.5],[37.5,82.5],[37,83],[37,83],[37,83],[37,83],[37,83],[37,83],[37,83],[37,83],[37,83],[37,83],[37,83],[37,83],[37,83],[37,83],[37,83],[37,83],[37,83],[37,83],[37,83],[37,83],[37,83],[37,83],[37,83],[37,83],[37,83],[37.5,82.5],[37.5,82.5],[37.5,82.5],[38,82],[38.5,81.5],[39,81],[40,80],[41.5,78.5],[43,77],[45.5,74.5],[49,71],[60,60],null]},"quadrado":{"t":32,"e":[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,[44,76],[33.5,86.5],[30,90],[28,92],[26.5,93.5],[25.5,94.5],[24.5,95.5],[24,96],[23.5,96.5],[23.5,96.5],[23.5,96.5],[23,97],[23,97],[23,97],[23,97],[23,97],[23,97],[23,97],[23,97],[23,97],[23,97],[23,97],[23,97],[23,97],[23,97],[23,97],[23,97],[23,97],[23,97],[23,97],[23,97],[23,97],[23,97],[23,97],[23,97],[23.5,96.5],[23.5,96.5],[24,96],[24.5,95.5],[25,95],[26,94],[27,93],[28.5,91.5],[30.5,89.5],[33.5,86.5],[38.5,81.5],null,null]},"sino":{"t":26,"e":[null,null,null,null,null,null,null,null,null,null,null,null,null,[52,68],[46.5,73.5],[43,77],[40.5,79.5],[38.5,81.5],[37,83],[35.5,84.5],[34.5,85.5],[33.5,86.5],[32.5,87.5],[31.5,88.5],[31,89],[30.5,89.5],[30,90],[29.5,90.5],[29,91],[29,91],[28.5,91.5],[28.5,91.5],[28.5,91.5],[28.5,91.5],[28.5,91.5],[28,92],[28,92],[28,92],[27.5,92.5],[27.5,92.5],[27.5,92.5],[27,93],[27,93],[27,93],[27,93],[26.5,93.5],[26.5,93.5],[26.5,93.5],[26,94],[26,94],[26,94],[25.5,94.5],[25.5,94.5],[25.5,94.5],[25,95],[26.5,93],[28.5,90.5],[39.5,78.5],null,null,null,null,null,null]},"crista":{"t":42,"e":[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,[60,60],[45,75],[39.5,80.5],[35.5,84.5],[32,88],[29.5,90.5],[27,93],[25,95],[23.5,96.5],[22,98],[21,99],[19.5,100.5],[18.5,101.5],[18,102],[17,103],[16.5,103.5],[16,104],[16,104],[15.5,104.5],[15.5,104.5],[15.5,104.5],[15.5,104.5],[15.5,104.5],[15.5,104.5],[16,104],[16,104],[16.5,103.5],[17,103],[18,102],[19,101],[19.5,100.5],[21,99],[22,98],[24,96],[25.5,94.5],[27.5,92.5],[30,90],[33,87],[36.5,83.5],[41.5,78.5],[49,71],null,null]}};
  const COB = '#2F54EB', YEL = '#FF8A7A', SKY = '#8FA6FF', CREAM = '#F3F1E7', DEEP = '#10226B';
  const LIST = [
    ['faixa', 'Faixa', 'cabeca', 'Treine 12 dias seguidos.'], ['touca', 'Touca', 'cabeca', 'Treine 10 vezes antes das 7h.'],
    ['fone', 'Fone', 'orelhas', 'Faça 20 corridas.'], ['oculos', 'Óculos', 'olhos', 'Monte 5 partidas com todos os critérios.'],
    ['medalha', 'Medalha', 'peito', 'Bata um recorde pessoal na corrida.'], ['cachecol', 'Cachecol', 'peito', 'Fique 30 dias na meta de proteína.'],
    ['munhequeira', 'Munhequeiras', 'pulsos', 'Registre 100 séries no treino ao vivo.'], ['tenis', 'Tênis', 'pes', 'Some 100 km corridos.'],
    ['estrela', 'Estrela', 'flutua', 'Cumpra o previsto por 4 semanas seguidas.'], ['nota', 'Nota musical', 'flutua', 'Faça 10 corridas.']
  ];
  const SLOT = Object.fromEntries(LIST.map((a) => [a[0], a[2]]));
  const f = (n) => (+n).toFixed(1);
  const edge = (id, y) => { const T = EDGE[id], i = Math.max(0, Math.min(T.e.length - 1, Math.round(y / 2))); let k = i; while (k < T.e.length && !T.e[k]) k++; return T.e[k] || [40, 80]; };
  const headPeak = (id, c) => { const T = EDGE[id], w0 = edge(id, c.eyes[0][1]); const need = (w0[1] - w0[0]) * 0.62; for (let y = T.t; y < c.eyes[0][1]; y += 2) { const e = edge(id, y); if (e[1] - e[0] >= need) return y; } return T.t; };
  // um por espaço: o último escolhido vence (a tela de escolha já impede o conflito)
  const pick = (ids) => { const by = {}; ids.forEach((a) => { if (SLOT[a]) by[SLOT[a]] = a; }); return Object.values(by); };
  const star = (cx, cy, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; d += (i ? 'L' : 'M') + f(cx + Math.cos(a) * rr) + ' ' + f(cy + Math.sin(a) * rr); } return d + 'Z'; };
  function layers(ids, id, c, clip) {
    const L = { front: '', top: '', legs: '', hands: '', float: '' }, ey = c.eyes[0][1], k = c.k, T = EDGE[id];
    const cl = (x) => `<g clip-path="url(#${clip})">${x}</g>`;
    pick(ids).forEach((a) => {
      if (a === 'faixa') { const y0 = ey - 18 * k, h = 7.5, e = edge(id, y0 + h / 2);
        L.front += cl(`<rect x="0" y="${f(y0)}" width="120" height="${h}" fill="${YEL}"/><rect x="0" y="${f(y0 + h - 1.6)}" width="120" height="1.6" fill="${COB}"/>`)
          + `<path d="M${f(e[1] - 1.5)} ${f(y0 + 2)} q9 1.5 13.5 9.5 l-4.2 2.2 q-3.6 -6.4 -9.3 -6.6z M${f(e[1] - 1.5)} ${f(y0 + 4.5)} q6.5 3.5 7.5 12 l-4.4 .8 q-.8 -6 -3.6 -8.2z" fill="${YEL}"/>`; }
      if (a === 'touca') { const yc = ey - 13 * k, mid = (edge(id, T.t + 3)[0] + edge(id, T.t + 3)[1]) / 2;
        L.front += cl(`<rect x="0" y="0" width="120" height="${f(yc - 6)}" fill="${COB}"/><rect x="0" y="${f(yc - 13)}" width="120" height="3" fill="${YEL}"/><rect x="0" y="${f(yc - 6.5)}" width="120" height="7" fill="${DEEP}"/>${Array.from({ length: 24 }, (_, i) => `<rect x="${i * 5 + 1}" y="${f(yc - 6.5)}" width="1.6" height="7" fill="${COB}" opacity=".7"/>`).join('')}`)
          + (['orelhas', 'quadrado', 'sino'].includes(id) ? `<circle cx="${f(mid)}" cy="${f(T.t - 2)}" r="6.2" fill="${YEL}"/>` : ''); }
      if (a === 'fone') { const e = edge(id, ey), py = headPeak(id, c) - 5;
        L.front += `<path d="M${f(e[0] + 1)} ${f(ey - 5)} C${f(e[0] - 1)} ${f(py - 6)} ${f(e[1] + 1)} ${f(py - 6)} ${f(e[1] - 1)} ${f(ey - 5)}" fill="none" stroke="${COB}" stroke-width="4.4" stroke-linecap="round"/>`
          + [e[0], e[1]].map((x, i) => `<rect x="${f(x - (i ? 4 : 5))}" y="${f(ey - 9.5)}" width="9" height="19" rx="4.5" fill="${YEL}"/><rect x="${f(x - (i ? 1.6 : 2.6))}" y="${f(ey - 6)}" width="4.2" height="12" rx="2.1" fill="${COB}"/>`).join(''); }
      if (a === 'oculos') { const w = 10.6 * k, h = 11.4 * k;
        const [[x1, y1], [x2, y2]] = c.eyes, e = edge(id, y1 - 2);
        L.top += [[x1, y1], [x2, y2]].map(([x, y]) => `<rect x="${f(x - w)}" y="${f(y - h)}" width="${f(2 * w)}" height="${f(2 * h)}" rx="${f(7 * k)}" fill="${SKY}" fill-opacity=".2" stroke="${COB}" stroke-width="2.6"/>`).join('')
          + `<path d="M${f(x1 + w)} ${f(y1 - 2)} Q${f((x1 + x2) / 2)} ${f(y1 - 6)} ${f(x2 - w)} ${f(y2 - 2)} M${f(x1 - w)} ${f(y1 - 3)} L${f(e[0] + 0.5)} ${f(y1 - 4)} M${f(x2 + w)} ${f(y2 - 3)} L${f(e[1] - 0.5)} ${f(y2 - 4)}" fill="none" stroke="${COB}" stroke-width="2.4" stroke-linecap="round"/>`; }
      if (a === 'medalha') { const ys = Math.max(ey + 13 * k, c.sh[0][1] - 6), e = edge(id, ys), x0 = (e[0] + e[1]) / 2, my = Math.min(ys + 22, 114);
        L.front += cl(`<path d="M${f(e[0] + 4)} ${f(ys - 3)} L${f(x0 - 1.5)} ${f(my - 5)} M${f(e[1] - 4)} ${f(ys - 3)} L${f(x0 + 1.5)} ${f(my - 5)}" stroke="${COB}" stroke-width="4.6" stroke-linecap="round"/>`)
          + `<circle cx="${f(x0)}" cy="${f(my)}" r="7" fill="${YEL}"/><path d="${star(x0, my + 0.3, 3.6)}" fill="${DEEP}" opacity=".8"/>`; }
      if (a === 'cachecol') { const y0 = Math.max(ey + 15 * k, c.sh[0][1] - 12), h = 9, e = edge(id, y0 + h), tx = (e[0] + e[1]) / 2 + 9;
        const stripes = (x, y, w, hh, n) => Array.from({ length: n }, (_, i) => `<rect x="${f(x)}" y="${f(y + i * hh / n)}" width="${f(w)}" height="${f(hh / n + .2)}" fill="${i % 2 ? COB : YEL}"/>`).join('');
        L.front += cl(`<rect x="0" y="${f(y0)}" width="120" height="${h}" fill="${YEL}"/><rect x="0" y="${f(y0 + 3)}" width="120" height="3" fill="${COB}"/>`)
          + `<g transform="rotate(7 ${f(tx)} ${f(y0 + h - 1)})">${stripes(tx - 4.5, y0 + h - 2, 9, 20, 4)}${Array.from({ length: 4 }, (_, i) => `<rect x="${f(tx - 4 + i * 2.6)}" y="${f(y0 + h + 18)}" width="1.4" height="4" fill="${YEL}"/>`).join('')}</g>`; }
      if (a === 'munhequeira') L.hands += ['L', 'R'].map((s) => `<circle class="zw${s}" r="5" fill="none" stroke="${YEL}" stroke-width="4.2"/>`).join('');
      if (a === 'tenis') L.legs += c.legs.map((x) => `<path d="M${x - 7} 123.6 H${x + 5.4} Q${x + 10.6} 124.4 ${x + 10.6} 129.4 V130 H${x - 7} Z" fill="${COB}"/><path d="M${x - 7} 130 H${x + 10.6} V131 Q${x + 10.6} 133.2 ${x + 8.4} 133.2 H${x - 5} Q${x - 7} 133.2 ${x - 7} 131 Z" fill="${CREAM}"/><circle cx="${x + 2.6}" cy="126.6" r="1.4" fill="${YEL}"/><path d="M${x - 5} 128.2 Q${x} 125.6 ${x + 6} 128.4" fill="none" stroke="${SKY}" stroke-width="1.3"/>`).join('');
      if (a === 'estrela') L.float += `<path class="mzF" d="${star(99, Math.max(T.t - 4, 13), 8.6)}" fill="${YEL}"/>`;
      if (a === 'nota') { const x = 17, y = Math.max(T.t + 4, 18);
        L.float += `<g class="mzF" style="animation-delay:-1.3s"><ellipse cx="${x}" cy="${y + 13}" rx="4.6" ry="3.6" transform="rotate(-20 ${x} ${y + 13})" fill="${SKY}"/><rect x="${x + 3}" y="${y}" width="2" height="13" fill="${SKY}"/><path d="M${x + 5} ${y} q6 2 6.4 8.6 q-2 -3.6 -6.4 -4z" fill="${SKY}"/></g>`; }
    });
    return L;
  }
  return { LIST, SLOT, pick, layers };
})();

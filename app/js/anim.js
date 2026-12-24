// Pulse — animações de técnica e de jogo real (portadas do design)
window.PA = window.PA || {};
(function (A) {
class TecX {
  state = { tech: 'fh', view: 'side', level: 'ini', playing: true, speed: null, t: 0 };
  componentDidMount() {
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.max(0, Math.min(100, now - last)); last = now;
      if (this.state.playing) {
        const sp = this.state.speed ?? (this.state.level === 'ini' ? 0.5 : 1);
        this.setState({ t: (this.state.t + dt * sp) % 2000 });
      }
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }
  componentWillUnmount() { cancelAnimationFrame(this.raf); }
  renderVals() {
    const s = this.state;
    const P = (hx, hy, trunk, ua, fa, ua2, fa2, rk, ffx, fbx, ball) => ({ hx, hy, trunk, ua, fa, ua2, fa2, rk, ffx, fbx, ball });
    const T = {
      fh: { name: 'Topspin de forehand', short: 'FH topspin', when: 'Contra bloqueio ou bola com topspin. O golpe que mais pontua.', spin: 'top',
        K: [
          P(140,270,160, 40,100, 30,95, 150, 176,108, [420,150]),
          P(132,274,165, -15,15, 70,110, 40, 176,108, [300,248]),
          P(138,271,160, 20,70, 50,100, 90, 176,108, [254,210]),
          P(146,268,155, 60,130, 15,60, 150, 176,110, null),
          P(150,266,152, 150,205, -10,30, 175, 176,112, [330,140])
        ],
        phases: [
          ['Base', 'Fique a um braço da mesa, pés um pouco mais abertos que os ombros, pé esquerdo levemente à frente e joelhos flexionados.', 'Cotovelo entre 90° e 110°', 'Postura'],
          ['Recuo', 'Gire cintura e ombros para a direita e jogue o peso na perna direita. A raquete desce só um pouco, fechada, ao lado do corpo.', 'Peso ~70% na perna direita', 'Perna direita · tronco'],
          ['Aceleração', 'Empurre o chão com a perna direita: primeiro o quadril gira, depois o tronco, e por último o antebraço acelera.', 'Pernas → quadril → tronco → antebraço', 'Cadeia completa'],
          ['Contato', 'Toque a bola à frente do corpo, no topo do quique ou logo depois, escovando a parte de trás dela para cima e para a frente.', 'Raquete fechada, ~45°', 'Antebraço · punho'],
          ['Finalização', 'Deixe o braço seguir até perto da testa, com o peso já na perna esquerda, e volte na hora para a base.', 'Termina perto da testa', 'Perna esquerda · braço']
        ],
        errors: [
          { e: '…sai longa', fix: 'Feche mais a raquete e escove mais para a frente do que para cima.' },
          { e: '…bate na rede', fix: 'Você está batendo cedo demais ou de cima para baixo. Espere o topo do quique e suba mais o braço.' },
          { e: '…sai sem força', fix: 'Você está usando só o braço. Comece pelo giro do quadril; o braço só termina o movimento.' }
        ] },
      fhc: { name: 'Forehand contra corte', short: 'FH × corte', when: 'Quando a bola vem com efeito por baixo (corte ou saque cortado).', spin: 'top',
        K: [
          P(138,278,158, 35,95, 30,95, 140, 178,104, [420,190]),
          P(130,282,165, -20,-5, 70,110, 20, 178,104, [296,248]),
          P(136,279,160, 0,50, 50,100, 70, 178,104, [256,214]),
          P(146,272,155, 55,120, 15,60, 140, 178,108, null),
          P(150,268,150, 165,210, -10,30, 180, 178,112, [330,150])
        ],
        phases: [
          ['Base', 'Fique um pouco mais longe e mais baixo, com os joelhos bem flexionados: a bola cortada chega baixa.', 'Base mais baixa', 'Postura'],
          ['Recuo', 'Deixe a raquete cair abaixo da altura da mesa, ao lado da coxa direita, com o peso na perna direita.', 'Raquete abaixo da mesa', 'Perna direita · tronco'],
          ['Aceleração', 'Suba mais do que avança: suas pernas estendem para cima e o antebraço acelera de baixo para cima.', 'Trajetória bem para cima', 'Cadeia completa'],
          ['Contato', 'Espere o topo do quique e escove a bola com a raquete mais aberta do que no topspin normal.', 'Raquete mais aberta, ~70°', 'Antebraço · punho'],
          ['Finalização', 'Termine alto, acima da testa, e recupere a base para a próxima bola.', 'Termina acima da testa', 'Perna esquerda · braço']
        ],
        errors: [
          { e: '…bate na rede', fix: 'O corte venceu sua raquete. Abra um pouco a face e leve o braço mais para cima.' },
          { e: '…sobe alta e fácil', fix: 'Você bateu antes do topo do quique. Espere a bola e acelere mais no contato.' }
        ] },
      bh: { name: 'Backhand reverso', short: 'BH reverso', when: 'O backhand da classineta: você bate com a face de trás da raquete.', spin: 'top',
        K: [
          P(142,270,162, 50,260, 30,95, 60, 178,108, [420,170]),
          P(140,271,164, 45,255, 30,95, 40, 178,108, [292,248]),
          P(143,270,160, 60,200, 30,95, 80, 178,108, [250,212]),
          P(146,268,158, 75,150, 30,95, 100, 178,110, null),
          P(148,267,156, 95,120, 30,95, 120, 178,110, [330,150])
        ],
        phases: [
          ['Base', 'Raquete à frente da barriga, com o cotovelo um pouco à frente e afastado do tronco.', 'Cotovelo à frente do corpo', 'Postura'],
          ['Recuo', 'Recolha a raquete em direção à barriga armando o punho. O recuo é curto.', 'Recuo curto, punho armado', 'Ombro · punho'],
          ['Aceleração', 'Estenda o antebraço para a frente e para cima. Use pouco o punho: a força vem do antebraço.', 'Antebraço mais que punho', 'Antebraço'],
          ['Contato', 'Toque cedo, à frente do corpo: na subida contra topspin, no topo contra corte. Empurre com o polegar para abrir um pouco a face.', 'Contato à frente do corpo', 'Antebraço · punho'],
          ['Finalização', 'Termine com a raquete apontando para onde você mandou a bola e volte ao centro.', 'A raquete aponta o alvo', 'Braço']
        ],
        errors: [
          { e: '…bate no seu dedo', fix: 'Deixe os dedos de trás naturais, sem abrir demais sobre a borracha.' },
          { e: '…vai para o lado', fix: 'Seu cotovelo está colado no corpo. Afaste-o e leve-o um pouco à frente.' },
          { e: '…sai sem efeito', fix: 'Você está batendo, não escovando. Faça um contato mais fino e acelere o antebraço.' }
        ] },
      push: { name: 'Corte (push)', short: 'Corte', when: 'Devolução curta e segura contra saque ou bola cortada.', spin: 'back',
        K: [
          P(144,270,160, 20,110, 30,95, 110, 182,112, [420,232]),
          P(144,270,160, 10,120, 30,95, 110, 182,112, [282,248]),
          P(147,269,156, 35,100, 30,95, 100, 184,112, [246,236]),
          P(150,268,154, 50,95, 30,95, 95, 186,112, null),
          P(150,268,154, 70,90, 30,95, 90, 186,112, [310,240])
        ],
        phases: [
          ['Base', 'Se a bola for curta, entre com o pé direito por baixo da mesa e aproxime o corpo.', 'Passo para dentro da mesa', 'Pernas'],
          ['Recuo', 'Faça um recuo pequeno, com a raquete aberta, a face apontando para cima.', 'Raquete aberta, ~45°', 'Antebraço'],
          ['Aceleração', 'Leve a raquete para a frente e um pouco para baixo, sem pressa.', 'Movimento curto', 'Antebraço'],
          ['Contato', 'Deixe a bola cair na raquete e raspe a parte de baixo e de trás dela.', 'Contato embaixo da bola', 'Antebraço · punho'],
          ['Finalização', 'Não pare no contato: estenda o cotovelo quase todo para a frente e volte para a base.', 'Cotovelo quase estendido', 'Braço']
        ],
        errors: [
          { e: '…sobe alta', fix: 'Feche um pouco a raquete e toque mais cedo, logo depois do quique.' },
          { e: '…volta sem efeito', fix: 'Raspe mais fino e acelere o antebraço no instante do contato.' }
        ] },
      sb: { name: 'Saque com corte', short: 'Saque corte', when: 'Saque curto com efeito por baixo, para o adversário não atacar.', spin: 'back',
        K: [
          P(140,270,162, 20,100, 60,95, 100, 176,108, 'H'),
          P(136,272,166, -20,120, 75,150, 120, 176,108, [222,140]),
          P(140,270,162, 20,100, 40,80, 105, 176,108, [224,195]),
          P(143,269,160, 45,95, 20,60, 95, 176,108, null),
          P(145,268,158, 65,80, 10,40, 85, 176,110, [290,250])
        ],
        phases: [
          ['Base', 'Bola parada na palma aberta, sua mão livre acima da mesa e atrás da linha de fundo.', 'Regra: palma aberta e parada', 'Postura'],
          ['Lançamento', 'Jogue a bola quase na vertical, a pelo menos 16 cm, e gire o tronco para a direita com a raquete aberta.', 'Regra: lançamento de 16 cm ou mais', 'Braço livre · tronco'],
          ['Aceleração', 'Quando a bola começar a cair, gire de volta e leve a raquete até ela.', 'Você bate na descida', 'Tronco · braço'],
          ['Contato', 'Toque a parte de baixo da bola com a raquete aberta, raspando bem fino.', 'Contato fino, embaixo', 'Antebraço · punho'],
          ['Finalização', 'A raquete passa por baixo da bola e sobe um pouco. Faça o primeiro quique perto da rede para o saque sair curto.', 'Primeiro quique perto da rede', 'Antebraço']
        ],
        errors: [
          { e: '…sai longa', fix: 'Raspe mais fino e faça o primeiro quique mais perto da rede.' },
          { e: '…é marcada como falta', fix: 'Não esconda a bola com o corpo ou com o braço livre, e nunca saque direto da mão: o lançamento é obrigatório.' }
        ] },
      ss: { name: 'Saque lateral', short: 'Saque lateral', when: 'Pêndulo: a bola faz curva e foge do adversário.', spin: 'side',
        K: [
          P(140,270,162, 40,150, 60,95, 175, 176,108, 'H'),
          P(136,272,166, 10,170, 75,150, 180, 176,108, [222,140]),
          P(140,270,162, 40,140, 40,80, 170, 176,108, [224,195]),
          P(143,269,160, 55,120, 20,60, 160, 176,108, null),
          P(145,268,158, 30,60, 10,40, 140, 176,110, [290,250])
        ],
        phases: [
          ['Base', 'Bola na palma aberta, corpo de lado para a mesa e raquete alta.', 'Regra: palma aberta', 'Postura'],
          ['Lançamento', 'Jogue a bola a pelo menos 16 cm, quase na vertical, e leve a raquete para trás e para cima.', 'Regra: 16 cm ou mais', 'Braço livre · ombro'],
          ['Aceleração', 'Puxe o antebraço da direita para a esquerda, como um pêndulo.', 'Movimento de pêndulo', 'Antebraço'],
          ['Contato', 'Raspe a lateral da bola com a raquete quase na vertical.', 'Raquete quase vertical', 'Antebraço · punho'],
          ['Finalização', 'Continue o pêndulo cruzando à frente do corpo e volte rápido para a base.', 'Volte já para a base', 'Pernas']
        ],
        errors: [
          { e: '…não faz curva', fix: 'Você está tocando no meio da bola. Raspe mais a lateral.' },
          { e: '…sai alta', fix: 'Toque a bola mais baixo, perto da altura da rede.' }
        ] }
    };
    const X = {
      fh: { top: [[0,40,.75,.5],[40,125,.8,.7],[20,80,.85,.6],[-5,30,.95,.4],[-35,-50,.7,.3]], btop: [[230,-20],[235,70],[240,150],null,[150,-20]],
        c: { ang: 215, dir: -50, out: [440,95], ctrl: [330,40], from: 'right', where: 'atrás e em cima da bola', angle: 'fechada, ~45° para a frente', ratio: 'mais escovar que bater (~70/30)', timing: 'no topo do quique ou logo depois', angS: 'inclinada para a frente', moveS: 'de baixo para cima e para a frente' },
        ini: ['Fique de lado para a bola, joelhos dobrados, e leve a raquete para trás, ao lado do quadril.', 'Gire a cintura e suba o braço, tocando a bola na frente do corpo.', 'Termine com a raquete perto da testa e volte para o meio.'] },
      fhc: { top: [[0,40,.75,.5],[45,140,.75,.75],[25,95,.85,.65],[0,35,.95,.45],[-30,-40,.7,.35]], btop: [[230,-20],[235,70],[240,150],null,[150,-20]],
        c: { ang: 195, dir: -68, out: [440,90], ctrl: [320,10], from: 'right', where: 'bem atrás da bola, um pouco acima do meio', angle: 'mais aberta, ~70°', ratio: 'escovar forte para cima (~80/20)', timing: 'no topo do quique', angS: 'quase em pé', moveS: 'bem para cima' },
        ini: ['Abaixe bem o corpo e deixe a raquete cair abaixo da altura da mesa.', 'Espere a bola subir e escove de baixo para cima, com força nas pernas.', 'Termine com a raquete alta e volte para a base.'] },
      bh: { top: [[0,-10,.55,.5],[-10,-30,.42,.5],[-5,-15,.62,.5],[0,0,.85,.45],[5,15,.95,.45]], btop: [[200,-20],[195,70],[195,150],null,[260,-20]],
        c: { ang: 210, dir: -40, out: [440,110], ctrl: [330,60], from: 'right', where: 'atrás e em cima, com a face de trás', angle: 'fechada, ~50°', ratio: 'escovar e empurrar (~60/40)', timing: 'cedo: na subida ou no topo', angS: 'inclinada para a frente', moveS: 'para a frente e para cima' },
        ini: ['Raquete na frente da barriga e cotovelo um pouco à frente do corpo.', 'Estique o antebraço para a frente e para cima, tocando cedo na bola.', 'Aponte a raquete para onde a bola vai e volte ao centro.'] },
      push: { top: [[0,-10,.55,.5],[-5,-20,.48,.5],[0,-10,.7,.45],[5,-5,.85,.4],[5,0,.95,.4]], btop: [[205,-20],[200,80],[198,160],null,[170,-20]],
        c: { ang: 150, dir: 12, out: [440,205], ctrl: [330,175], from: 'right', where: 'embaixo e atrás da bola', angle: 'aberta, ~45° para cima', ratio: 'raspar fino (~80/20)', timing: 'logo depois do quique', angS: 'virada para cima', moveS: 'para a frente e um pouco para baixo' },
        ini: ['Chegue perto da mesa com a raquete aberta, virada para cima.', 'Deixe a bola cair na raquete e raspe embaixo dela, para a frente.', 'Estique o braço e volte para a posição.'] },
      sb: { top: [[-30,60,.6,.6],[-10,110,.7,.7],[-20,70,.75,.6],[-30,40,.85,.5],[-35,10,.8,.45]], btop: [[150,235],[150,200],[200,190],null,[230,60]],
        c: { ang: 120, dir: 18, out: [440,225], ctrl: [330,200], from: 'top', where: 'embaixo da bola', angle: 'bem aberta, quase deitada', ratio: 'raspar muito fino (~90/10)', timing: 'na descida, perto da altura da rede', angS: 'quase deitada', moveS: 'por baixo da bola, para a frente' },
        ini: ['Bola parada na mão aberta, atrás da linha da mesa.', 'Jogue a bola para cima (16 cm ou mais) e, na descida, raspe embaixo dela com a raquete aberta.', 'Volte rápido: a próxima bola vem logo.'] },
      ss: { top: [[-40,90,.6,.6],[-20,120,.7,.7],[-30,80,.75,.6],[-40,40,.85,.5],[-45,-20,.7,.45]], btop: [[150,235],[150,200],[200,190],null,[230,60]],
        c: { ang: 185, dir: 85, out: [440,150], ctrl: [320,250], from: 'top', where: 'na lateral da bola', angle: 'quase vertical', ratio: 'raspar de lado (~90/10)', timing: 'na descida, perto da altura da rede', angS: 'em pé', moveS: 'de um lado para o outro, como pêndulo' },
        ini: ['Bola na mão aberta, corpo de lado para a mesa.', 'Jogue para cima e, na descida, raspe a lateral da bola como um pêndulo.', 'Volte rápido para a base.'] }
    };
    const SPIN = { top: ['#0A84FF', 'url(#mBlue)'], back: ['#FF3B30', 'url(#mRed)'], side: ['#FF9F0A', 'url(#mOrange)'] };
    const ath = s.level === 'atl';
    const cur0 = T[s.tech], ex = X[s.tech];
    const cur = { ...cur0, spinColor: SPIN[cur0.spin][0], marker: SPIN[cur0.spin][1] };
    const DUR = [520, 380, 160, 260, 680];
    const rad = Math.PI / 180;
    const f = (n) => n.toFixed(1);
    const dir = (th, l) => [Math.sin(th * rad) * l, Math.cos(th * rad) * l];
    const add = (p, v) => [p[0] + v[0], p[1] + v[1]];
    const ik = (hip, ank) => {
      const dx = ank[0] - hip[0], dy = ank[1] - hip[1], dd = Math.hypot(dx, dy);
      const d = Math.min(dd, 99.5), a2 = d / 2, h = Math.sqrt(Math.max(0, 2500 - a2 * a2));
      const ux = dx / dd, uy = dy / dd;
      let px = uy, py = -ux; if (px < 0) { px = -px; py = -py; }
      return [hip[0] + ux * a2 + px * h, hip[1] + uy * a2 + py * h];
    };
    const fk = (k) => {
      const hip = [k.hx, k.hy];
      const neck = add(hip, dir(k.trunk, 72)), sh = add(hip, dir(k.trunk, 64));
      const head = add(neck, dir(k.trunk - 12, 17));
      const el = add(sh, dir(k.ua, 34)), wr = add(el, dir(k.fa, 30));
      const rc = add(wr, dir(k.rk, 17));
      const sh2 = [sh[0] - 3, sh[1] + 2], el2 = add(sh2, dir(k.ua2, 34)), wr2 = add(el2, dir(k.fa2, 28));
      const afF = [k.ffx, 344], afB = [k.fbx, 344];
      return { hip, neck, sh, head, el, wr, rc, sh2, el2, wr2, afF, afB, knF: ik(hip, afF), knB: ik(hip, afB) };
    };
    // top-view geometry
    const SC = [195, 252];
    const tdir = (a, l) => [Math.sin(a * rad) * l, -Math.cos(a * rad) * l];
    const topGeo = (tp) => {
      const [r, a, reach] = tp;
      const v = [Math.cos(r * rad) * 32, Math.sin(r * rad) * 32];
      const L = [SC[0] - v[0], SC[1] - v[1]], R = [SC[0] + v[0], SC[1] + v[1]];
      const len = 64 * reach, d = tdir(a, 1), pp = [-d[1], d[0]];
      const el = [R[0] + d[0] * len * 0.5 + pp[0] * 7, R[1] + d[1] * len * 0.5 + pp[1] * 7];
      const wr = [R[0] + d[0] * len, R[1] + d[1] * len];
      const rk = [wr[0] + d[0] * 12, wr[1] + d[1] * 12];
      const d2 = tdir(r - 25, 1), el2 = [L[0] + d2[0] * 20 - 6, L[1] + d2[1] * 20], wr2 = [L[0] + d2[0] * 36, L[1] + d2[1] * 36];
      return { L, R, el, wr, rk, el2, wr2, a, r };
    };
    const OFF = { fh: [10, -4], fhc: [10, -2], bh: [10, 0], push: [6, -9], sb: [4, -9], ss: [9, 0] }[s.tech];
    const KR = cur.K.map((k, i) => {
      const j = fk(k), tg = topGeo(ex.top[i]);
      const ball = k.ball === null ? add(j.rc, OFF) : k.ball === 'H' ? [j.wr2[0] + 2, j.wr2[1] - 8] : k.ball;
      const bt = ex.btop[i] || tg.rk;
      return { ...k, bx: ball[0], by: ball[1], tr: ex.top[i][0], ta: ex.top[i][1], treach: ex.top[i][2], tw: ex.top[i][3], tbx: bt[0], tby: bt[1], rcx: j.rc[0], rcy: j.rc[1], trx: tg.rk[0], try_: tg.rk[1] };
    });
    const KK = [...KR, KR[0]];
    let acc = 0, seg = 0;
    while (seg < 4 && s.t >= acc + DUR[seg]) { acc += DUR[seg]; seg++; }
    let u = Math.min(1, (s.t - acc) / DUR[seg]);
    u = 0.5 - 0.5 * Math.cos(Math.PI * u);
    const A = KK[seg], B = KK[seg + 1];
    const k = {};
    Object.keys(A).forEach((key) => { if (typeof A[key] === 'number') k[key] = A[key] + (B[key] - A[key]) * u; });
    const J = fk(k);
    const shown = seg === 4 && u > 0.6 ? 0 : (u > 0.5 ? seg + 1 : seg) % 5;
    const L = (...pts) => 'M' + pts.map((q) => f(q[0]) + ' ' + f(q[1])).join(' L');
    const tv1 = dir(k.trunk, 1), pp = [tv1[1], -tv1[0]];
    const torso = 'M' + [add(J.neck, [pp[0] * 12, pp[1] * 12]), add(J.neck, [-pp[0] * 12, -pp[1] * 12]), add(J.hip, [-pp[0] * 10, -pp[1] * 10]), add(J.hip, [pp[0] * 10, pp[1] * 10])].map((q) => f(q[0]) + ' ' + f(q[1])).join(' L') + ' Z';
    const SEG = { legB: L(J.hip, J.knB, J.afB), footB: L([J.afB[0] - 4, 350], [J.afB[0] + 13, 350]), free: L(J.sh2, J.el2, J.wr2), legF: L(J.hip, J.knF, J.afF), footF: L([J.afF[0] - 4, 350], [J.afF[0] + 13, 350]), upper: L(J.sh, J.el), fore: L(J.el, J.wr), trunk: L(J.neck, J.hip) };
    const serve = s.tech === 'sb' || s.tech === 'ss';
    const HOT = serve ? [[], ['free', 'trunk'], ['trunk', 'upper'], ['fore'], ['fore']] : [[], ['legB', 'trunk'], ['legB', 'trunk', 'upper'], ['fore'], ['legF', 'upper', 'fore']];
    const HW = { legB: 14, legF: 14, free: 9, upper: 11, fore: 9, trunk: 24 };
    const hotKeys = HOT[shown] || [];
    const hotSegs = hotKeys.map((key) => ({ d: SEG[key], hw: HW[key] + 8 }));
    const fig = { torso, back: SEG.legB, footB: SEG.footB, free: SEG.free, front: SEG.legF, footF: SEG.footF, upper: SEG.upper, fore: SEG.fore, hx: f(J.head[0]), hy: f(J.head[1]), hipx: f(J.hip[0]), hipy: f(J.hip[1]), wx: f(J.wr[0]), wy: f(J.wr[1]), ex: f(J.el[0]), ey: f(J.el[1]), kfx: f(J.knF[0]), kfy: f(J.knF[1]), kbx: f(J.knB[0]), kby: f(J.knB[1]) };
    const faceColor = s.tech === 'bh' ? '#1D1D1F' : '#D92C20';
    const rk = { cx: f(J.rc[0]), cy: f(J.rc[1]), face: faceColor, tr: 'rotate(' + f(-k.rk) + ' ' + f(J.rc[0]) + ' ' + f(J.rc[1]) + ')' };
    const ball = { x: f(k.bx), y: f(k.by) };
    const trail = 'M' + KR.map((q) => f(q.bx) + ' ' + f(q.by)).join(' L');
    const rkTrail = 'M' + KR.map((q) => f(q.rcx) + ' ' + f(q.rcy)).join(' L');
    const r13 = 13, sp = cur0.spin;
    const spinArcAt = (x, y, rr) => sp === 'back' ? `M${f(x + rr)} ${f(y + 4)} A${rr} ${rr} 0 0 1 ${f(x - rr)} ${f(y + 4)}` : sp === 'side' ? `M${f(x - rr)} ${f(y)} A${rr} ${rr * 0.38} 0 0 0 ${f(x + rr)} ${f(y)}` : `M${f(x - rr)} ${f(y - 4)} A${rr} ${rr} 0 0 1 ${f(x + rr)} ${f(y - 4)}`;
    // top view current
    const tg = topGeo([k.tr, k.ta, k.treach]);
    const hipTr = 'rotate(' + f(k.tr * 0.5) + ' 195 262)';
    const wR = k.tw, wL = 1 - wR;
    const footC = (w) => 'rgba(47,84,235,' + (0.18 + 0.7 * w).toFixed(2) + ')';
    const rotEnd = add([195, 252], [Math.sin(k.tr * rad) * 52, -Math.cos(k.tr * rad) * 52]);
    const topHot = [];
    if (hotKeys.includes('trunk')) topHot.push({ d: L(tg.L, tg.R) });
    if (hotKeys.includes('upper') || hotKeys.includes('fore')) topHot.push({ d: L(tg.R, tg.el, tg.wr) });
    const tv = {
      shoulders: L(tg.L, tg.R), arm: L(tg.R, tg.el, tg.wr), free: L(tg.L, tg.el2, tg.wr2), hipTr,
      head: { x: f(SC[0] + Math.sin(k.tr * rad) * 4), y: f(SC[1] - Math.cos(k.tr * rad) * 4) },
      rk: { x: f(tg.rk[0]), y: f(tg.rk[1]), tr: 'rotate(' + f(k.ta) + ' ' + f(tg.rk[0]) + ' ' + f(tg.rk[1]) + ')' },
      ball: { x: f(k.tbx), y: f(k.tby) },
      ballTrail: 'M' + KR.map((q) => f(q.tbx) + ' ' + f(q.tby)).join(' L'),
      rkTrail: 'M' + KR.map((q) => f(q.trx) + ' ' + f(q.try_)).join(' L'),
      fl: { x: 165, y: 296, c: footC(wL) }, fr: { x: 226, y: 304, c: footC(wR) },
      wl: f(270 * wL), wr: f(270 * wR), wrx: f(60 + 270 * wL), wlPct: Math.round(wL * 100) + '%', wrPct: Math.round(wR * 100) + '%',
      rotArc: Math.abs(k.tr) < 4 ? '' : `M195 200 A52 52 0 0 ${k.tr > 0 ? 1 : 0} ${f(rotEnd[0])} ${f(rotEnd[1])}`,
      hot: topHot
    };
    // contact view
    const c = ex.c, B0 = [195, 172], RB = 56;
    const n = [Math.cos(c.ang * rad), Math.sin(c.ang * rad)];
    const Cp = [B0[0] + n[0] * (RB + 2), B0[1] + n[1] * (RB + 2)];
    const D = [Math.cos(c.dir * rad), Math.sin(c.dir * rad)];
    const S = [Cp[0] - D[0] * 170 + n[0] * 10, Cp[1] - D[1] * 170 + n[1] * 10], E = [Cp[0] + D[0] * 130 + n[0] * 10, Cp[1] + D[1] * 130 + n[1] * 10];
    const uc = 0.18 + 0.55 * (170 / 300);
    const cu = s.t / 2000;
    const p = Math.max(0, Math.min(1, (cu - 0.18) / 0.55));
    const R = [S[0] + (E[0] - S[0]) * p, S[1] + (E[1] - S[1]) * p];
    const sinA = Math.sin(c.ang * rad);
    const phi = sinA < 0 ? c.ang + 180 : c.ang;
    const IN = c.from === 'top' ? [195, -60] : [440, 120];
    let bx, by;
    if (cu < uc) { const v = cu / uc, e = v * v; bx = IN[0] + (B0[0] - IN[0]) * e; by = IN[1] + (B0[1] - IN[1]) * e; }
    else { const v = (cu - uc) / (1 - uc); bx = (1 - v) * (1 - v) * B0[0] + 2 * (1 - v) * v * c.ctrl[0] + v * v * c.out[0]; by = (1 - v) * (1 - v) * B0[1] + 2 * (1 - v) * v * c.ctrl[1] + v * v * c.out[1]; }
    const dx = bx - B0[0], dy = by - B0[1];
    const after = cu > uc;
    const spinDir = sp === 'back' ? -1 : 1;
    const z1 = [bx + Math.cos((c.ang - 24) * rad) * (RB + 1), by + Math.sin((c.ang - 24) * rad) * (RB + 1)], z2 = [bx + Math.cos((c.ang + 24) * rad) * (RB + 1), by + Math.sin((c.ang + 24) * rad) * (RB + 1)];
    const near = Math.abs(cu - uc) < 0.07;
    const clock = Math.round((((c.ang - 270) % 360) + 360) % 360 / 30) || 12;
    const lab1 = [bx + n[0] * (RB + 8), by + n[1] * (RB + 8)], lab2 = [bx + n[0] * (RB + 46), by + n[1] * (RB + 46)];
    const cv = {
      bx: f(bx), by: f(by), origin: f(bx) + 'px ' + f(by) + 'px', rot: after ? f((cu - uc) * 900 * spinDir) : '0',
      seamRx: sp === 'side' ? 18 : 56, seamRy: sp === 'side' ? 56 : 18,
      zone: `M${f(z1[0])} ${f(z1[1])} A${RB + 1} ${RB + 1} 0 0 1 ${f(z2[0])} ${f(z2[1])}`, zoneW: near ? 10 : 6, zoneOp: near ? 1 : 0.55,
      inPath: L(IN, B0), outPath: `M${B0[0]} ${B0[1]} Q${c.ctrl[0]} ${c.ctrl[1]} ${c.out[0]} ${c.out[1]}`, racketPath: L(S, E),
      faceX: sinA < 0 ? -3 : -9,
      rkTr: 'translate(' + f(R[0]) + ' ' + f(R[1]) + ') rotate(' + f(phi) + ')',
      flash: Math.abs(cu - uc) < 0.035, fx: f(Cp[0]), fy: f(Cp[1]), after,
      spinArc: spinArcAt(bx, by, RB + 14),
      lx1: f(lab1[0]), ly1: f(lab1[1]), lx2: f(lab2[0]), ly2: f(lab2[1]), lty: f(lab2[1] + (n[1] < 0 ? -6 : 14)), anchor: n[0] < 0 ? 'end' : 'start',
      label: ath ? 'Contato ~' + clock + ' h' : 'Bata aqui',
      c12x: f(bx), c12y: f(by - RB + 16), c3x: f(bx + RB - 12), c3y: f(by + 4), c6x: f(bx), c6y: f(by + RB - 8), c9x: f(bx - RB + 12), c9y: f(by + 4),
      viewTag: s.tech === 'ss' ? 'VISTA DE CIMA · VOCÊ À ESQUERDA' : 'VISTA LATERAL · VOCÊ À ESQUERDA'
    };
    // phases & texts
    const PH = cur.phases.map((q, i) => ({ n: '0' + (i + 1), name: q[0], cue: q[1], metric: q[2], chain: q[3] }));
    const starts = [0, 520, 900, 1060, 1320];
    const iniIdx = shown <= 1 ? 0 : shown <= 3 ? 1 : 2;
    const INI = [['Prepare', 0], ['Bata', 900], ['Volte', 1320]];
    const phases = ath
      ? PH.map((q, i) => ({ n: q.n, name: q.name, on: i === shown ? 'true' : 'false', bar: i === shown ? '#2F54EB' : i < shown ? '#8FA6FF' : 'rgba(0,0,0,0.08)', color: i === shown ? '#1D1D1F' : '#6E6E73', pick: () => this.setState({ playing: false, t: starts[i] }) }))
      : INI.map(([name, st], i) => ({ n: (i + 1) + '.', name, on: i === iniIdx ? 'true' : 'false', bar: i === iniIdx ? '#2F54EB' : i < iniIdx ? '#8FA6FF' : 'rgba(0,0,0,0.08)', color: i === iniIdx ? '#1D1D1F' : '#6E6E73', pick: () => this.setState({ playing: false, t: st }) }));
    const ph = ath ? { head: 'Fase ' + PH[shown].n + ' · ' + PH[shown].name, cue: PH[shown].cue, metric: PH[shown].metric, chain: PH[shown].chain } : { head: 'Passo ' + (iniIdx + 1) + ' · ' + INI[iniIdx][0], cue: ex.ini[iniIdx], metric: '', chain: '' };
    const hitInfo = ath
      ? [{ k: 'Ponto de contato', v: '~' + clock + ' h · ' + c.where }, { k: 'Ângulo', v: c.angle }, { k: 'Escovar × bater', v: c.ratio }, { k: 'Momento', v: c.timing }]
      : [{ k: 'Onde', v: c.where }, { k: 'Raquete', v: c.angS }, { k: 'Movimento', v: c.moveS }];
    const compact = s.tech === 'bh' || s.tech === 'push';
    const CH = serve ? [['Braço livre', 0, 25, '#5FE3D8'], ['Tronco', 15, 30, '#2F54EB'], ['Braço', 35, 30, '#7A3CFF'], ['Antebraço', 55, 30, '#FF4FA3'], ['Punho', 70, 22, '#FF3B30']]
      : compact ? [['Pernas', 0, 20, '#5FE3D8'], ['Tronco', 10, 25, '#2F54EB'], ['Braço', 28, 30, '#7A3CFF'], ['Antebraço', 45, 35, '#FF4FA3'], ['Punho', 62, 25, '#FF3B30']]
      : [['Pernas', 0, 30, '#5FE3D8'], ['Quadril', 12, 30, '#2F54EB'], ['Tronco', 24, 30, '#7A3CFF'], ['Braço', 40, 30, '#B4236B'], ['Antebraço', 55, 28, '#FF4FA3'], ['Punho', 68, 20, '#FF3B30']];
    const segBtn = (on) => ({ on: on ? 'true' : 'false', bg: on ? '#fff' : 'transparent', shadow: on ? '0 2px 8px rgba(0,0,0,0.10)' : 'none' });
    const spd = s.speed ?? (ath ? 1 : 0.5);
    return {
      cur, fig, rk, ball, hotSegs, trail, rkTrail, tv, cv,
      showSpin: seg >= 3, spinArc: spinArcAt(k.bx, k.by, r13),
      side: s.view === 'side', top: s.view === 'top', contact: s.view === 'contact',
      athlete: ath, ghost: !ath,
      aria: cur.name + '. ' + ph.head + ': ' + ph.cue,
      ph, phases, phCount: ath ? 5 : 3, cueSize: ath ? '17px' : '20px', hitInfo,
      chainBars: CH.map(([kk, l, w, col]) => ({ k: kk, l: l + '%', w: w + '%', c: col })),
      levels: [['ini', 'Iniciante'], ['atl', 'Atleta']].map(([id, label]) => ({ label, ...segBtn(s.level === id), pick: () => this.setState({ level: id, speed: null }) })),
      views: [['side', 'De lado'], ['top', 'De cima'], ['contact', 'Na bola']].map(([id, label]) => ({ label, ...segBtn(s.view === id), pick: () => this.setState({ view: id }) })),
      techs: Object.entries(T).map(([id, t]) => ({ short: t.short, spinColor: SPIN[t.spin][0], on: s.tech === id ? 'true' : 'false', bg: s.tech === id ? '#1D1D1F' : '#fff', color: s.tech === id ? '#fff' : '#1D1D1F', border: s.tech === id ? '#1D1D1F' : 'rgba(0,0,0,0.12)', pick: () => this.setState({ tech: id, t: 0, playing: true }) })),
      speeds: [[0.25, '0,25×'], [0.5, '0,5×'], [1, '1×']].map(([v, label]) => ({ label, on: spd === v ? 'true' : 'false', bg: spd === v ? '#1D1D1F' : '#fff', color: spd === v ? '#fff' : '#1D1D1F', border: spd === v ? '#1D1D1F' : 'rgba(0,0,0,0.12)', pick: () => this.setState({ speed: v }) })),
      speedNote: ath ? 'modo atleta' : 'modo iniciante',
      togglePlay: () => this.setState({ playing: !s.playing }),
      playLabel: s.playing ? 'Pausar' : 'Reproduzir',
      playIcon: s.playing ? 'M7 5h3v14H7zM14 5h3v14h-3z' : 'M7 4v16l13-8z'
    };
  }
}

class JogoX {
  state = { sc: 'a', t: 0, playing: true, speed: 0.6 };
  componentDidMount() {
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.max(0, Math.min(100, now - last)); last = now;
      if (this.state.playing) this.setState({ t: this.state.t + dt * this.state.speed });
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }
  componentWillUnmount() { cancelAnimationFrame(this.raf); }
  renderVals() {
    const s = this.state;
    const SP = { top: '#0A84FF', back: '#FF3B30', side: '#FF9F0A' };
    const sh = (by, stroke, place, why, cue, spin, pts, you, opp) => ({ by, stroke, place, why, cue, spin, pts, you, opp });
    const SC = {
      a: { label: 'Saque + 3ª bola', title: 'Saque curto e ataque na 3ª bola', intro: 'O padrão mais comum no alto nível: você saca curto, ele recebe, e você ataca a terceira bola.', you0: [150, 466], opp0: [190, 30], shots: [
        sh('you', 'Saque curto com efeito lateral', 'curto, no meio', 'Bola curta no meio tira o ângulo dele e dificulta o ataque.', 'Faça o segundo quique cair perto da rede, no meio da mesa.', 'side', [[158, 438], [180, 385], [192, 172], [192, 128]], [150, 470], [190, 52]),
        sh('opp', 'Corte longo', 'no seu backhand', 'Ele não conseguiu atacar seu saque e devolveu longo com corte.', 'Leia o efeito: bola longa e cortada é a que você quer atacar.', 'back', [[192, 128], [130, 395], [124, 445]], [124, 474], [200, 30]),
        sh('you', 'Topspin de backhand reverso', 'diagonal, no backhand dele', 'Atacar a 3ª bola antes que ele se prepare é a jogada que mais rende para quem saca.', 'Entre com o pé direito e toque no topo do quique, com a raquete fechada.', 'top', [[124, 445], [255, 120], [262, 52]], [140, 476], [262, 24]),
        sh('opp', 'Bloqueio', 'no seu cotovelo (meio)', 'O meio é o ponto mais difícil: você precisa decidir entre forehand e backhand.', 'Dê um passo para a esquerda e abra espaço para o forehand.', 'top', [[262, 52], [200, 330], [212, 446]], [196, 476], [255, 26]),
        sh('you', 'Forehand na paralela', 'aberto no forehand dele', 'Ele ficou preso do lado do backhand: a paralela fecha o ponto.', 'Gire o quadril e mire a lateral da mesa. Ponto seu.', 'top', [[218, 446], [110, 118], [72, 40]], [210, 476], [240, 28])
      ] },
      b: { label: 'Banana flick', title: 'Recepção atacando com flick', intro: 'Contra saque curto no seu backhand, o banana flick transforma a recepção em ataque.', you0: [150, 470], opp0: [230, 22], shots: [
        sh('opp', 'Saque curto com corte', 'no seu backhand', 'Ele saca curto para impedir que você ataque com topspin.', 'Leia a raquete dele: movimento por baixo da bola = corte.', 'back', [[230, 52], [214, 105], [148, 300], [148, 330]], [150, 392], [228, 30]),
        sh('you', 'Banana flick de backhand', 'diagonal, no backhand dele', 'Você ataca uma bola curta por cima da mesa e toma a iniciativa.', 'Pé direito embaixo da mesa, punho armado, escove a lateral de trás da bola.', 'top', [[148, 330], [255, 118], [266, 48]], [146, 440], [262, 22]),
        sh('opp', 'Contra-ataque de backhand', 'no seu backhand', 'Ele responde rápido na mesma diagonal.', 'Recue meio passo e mantenha o cotovelo à frente do corpo.', 'top', [[266, 48], [140, 345], [130, 442]], [128, 470], [258, 24]),
        sh('you', 'Backhand reverso na paralela', 'no forehand dele', 'Mudar de direção quando ele está preso na diagonal abre o ponto.', 'Toque cedo e aponte a raquete para a paralela. Ponto seu.', 'top', [[130, 442], [102, 140], [80, 36]], [140, 472], [250, 26])
      ] },
      c: { label: 'Recepção curta', title: 'Recepção curta e contra-ataque', intro: 'Uma recepção curta e baixa impede o ataque forte do adversário e te dá a primeira bola de ataque.', you0: [200, 470], opp0: [150, 24], shots: [
        sh('opp', 'Saque curto com corte', 'no seu forehand', 'Ele quer uma devolução longa para atacar.', 'Leve o pé direito para baixo da mesa.', 'back', [[150, 52], [165, 104], [242, 300], [242, 330]], [236, 392], [150, 30]),
        sh('you', 'Deixadinha (corte curto)', 'curta, no forehand dele', 'Bola curta e baixa não deixa ele fazer um topspin completo.', 'Toque logo depois do quique, com a raquete aberta e bem suave.', 'back', [[242, 330], [112, 205], [112, 172]], [230, 440], [112, 120]),
        sh('opp', 'Flick fraco', 'no meio da sua mesa', 'Sem espaço para atacar, ele só consegue colocar a bola.', 'Volte rápido para a base: essa bola é sua para atacar.', 'top', [[112, 172], [196, 352], [200, 440]], [196, 472], [150, 40]),
        sh('you', 'Topspin de forehand', 'aberto no backhand dele', 'Bola sem força é a oportunidade de finalizar.', 'Gire o quadril e acelere o antebraço no contato. Ponto seu.', 'top', [[205, 440], [276, 104], [300, 30]], [214, 474], [150, 34])
      ] },
      d: { label: 'Saque longo + bloqueio', title: 'Saque longo e bloqueio aberto', intro: 'Variar com um saque longo e rápido tira o adversário da zona de conforto; o bloqueio aberto usa a força dele contra ele.', you0: [150, 466], opp0: [200, 26], shots: [
        sh('you', 'Saque longo e rápido', 'fundo, no backhand dele', 'Quem espera bola curta chega atrasado no saque longo no canto.', 'Faça o primeiro quique perto da sua linha de fundo e passe a bola rente à rede.', 'top', [[150, 438], [160, 415], [270, 90], [282, 40]], [160, 470], [276, 24]),
        sh('opp', 'Topspin de backhand', 'no seu backhand', 'Ele ataca, mas de longe e sem ângulo.', 'Fique perto da mesa, raquete fechada, pronto para bloquear.', 'top', [[276, 46], [140, 370], [132, 446]], [134, 470], [262, 28]),
        sh('you', 'Bloqueio aberto', 'aberto no forehand dele', 'Mudar de lado aproveitando a força dele o tira de posição.', 'Não empurre: só feche a raquete e aponte para fora da mesa.', 'top', [[132, 446], [108, 112], [70, 48]], [150, 470], [78, 32]),
        sh('opp', 'Forehand esticado', 'no meio da sua mesa', 'Correndo, ele só consegue devolver alto e no meio.', 'Essa é a bola de finalizar: prepare o forehand.', 'top', [[78, 52], [200, 320], [214, 444]], [206, 474], [130, 30]),
        sh('you', 'Forehand de finalização', 'aberto no backhand dele', 'Ele ficou do lado do forehand: o lado do backhand está vazio.', 'Gire o quadril e bata para a frente e para baixo. Ponto seu.', 'top', [[214, 444], [278, 108], [310, 30]], [214, 474], [150, 30])
      ] },
      e: { label: 'Pivô de forehand', title: 'Troca de backhand e pivô de forehand', intro: 'Na troca de backhand na diagonal, quem sai primeiro do backhand para o forehand costuma ganhar o ponto.', you0: [140, 470], opp0: [255, 26], shots: [
        sh('opp', 'Backhand na diagonal', 'no seu backhand', 'A troca de backhand é a disputa mais comum do tênis de mesa moderno.', 'Mantenha o cotovelo à frente e bloqueie ativo.', 'top', [[255, 48], [140, 360], [132, 446]], [134, 470], [256, 26]),
        sh('you', 'Backhand na diagonal', 'no backhand dele', 'Você segura a diagonal esperando uma bola mais fraca.', 'Toque cedo e curto: o objetivo é ganhar tempo.', 'top', [[132, 446], [250, 140], [258, 48]], [136, 470], [258, 26]),
        sh('opp', 'Backhand mais lento', 'no seu backhand', 'A bola dele saiu mais lenta e mais alta.', 'Esse é o sinal do pivô: dê um passo largo para a esquerda.', 'top', [[258, 48], [150, 380], [120, 448]], [96, 470], [256, 28]),
        sh('you', 'Pivô: forehand no lado do backhand', 'na paralela, no forehand dele', 'Com o forehand você bate mais forte, e a paralela fica longe dele.', 'Pé direito para trás, gire o tronco inteiro e mire a lateral. Ponto seu.', 'top', [[118, 448], [110, 120], [84, 34]], [150, 474], [236, 28])
      ] },
      f: { label: 'Contra defensor', title: 'Topspin contra o corte do defensor', intro: 'Contra quem defende longe da mesa com corte, alterne topspins com muito efeito até aparecer a bola alta.', you0: [190, 470], opp0: [200, 24], shots: [
        sh('opp', 'Corte de defesa', 'fundo, no seu forehand', 'O defensor devolve tudo de longe e com muito corte.', 'Abra a raquete e escove de baixo para cima usando as pernas.', 'back', [[200, 28], [236, 380], [248, 452]], [244, 476], [200, 24]),
        sh('you', 'Topspin lento com muito efeito', 'no meio da mesa dele', 'Efeito sem pressa força o defensor a cortar de novo, cada vez mais alto.', 'Carregue nas pernas e suba a raquete: mais efeito, menos velocidade.', 'top', [[248, 452], [196, 130], [196, 28]], [236, 476], [190, 24]),
        sh('opp', 'Corte alto', 'no seu backhand', 'O corte saiu alto: o defensor perdeu o controle.', 'Corra para a bola e prepare o forehand.', 'back', [[196, 28], [150, 350], [150, 452]], [134, 476], [210, 24]),
        sh('you', 'Forehand de finalização', 'diagonal curta, longe dele', 'Longe da mesa, ele não alcança a bola rápida e angulada.', 'Bata no topo do quique, para a frente e para baixo. Ponto seu.', 'top', [[150, 452], [278, 200], [320, 150]], [160, 476], [214, 24])
      ] },
      g: { label: 'Contra-topspin', title: 'Troca de topspin longe da mesa', intro: 'Quando os dois recuam, ganha quem mantém o efeito e muda de direção na hora certa.', you0: [200, 474], opp0: [190, 24], shots: [
        sh('opp', 'Topspin de forehand forte', 'no seu forehand', 'Ele ataca de longe, com muita rotação.', 'Recue meio passo e espere a bola começar a cair.', 'top', [[190, 28], [240, 370], [256, 474]], [252, 474], [190, 24]),
        sh('you', 'Contra-topspin', 'diagonal, no forehand dele', 'Devolver com topspin aproveita a força da bola dele.', 'Movimento longo, de baixo para a frente, com o corpo inteiro.', 'top', [[256, 474], [118, 140], [100, 28]], [236, 474], [104, 24]),
        sh('opp', 'Contra-topspin', 'no seu forehand', 'A troca continua de longe.', 'Base larga e volte ao centro depois de cada bola.', 'top', [[100, 28], [244, 360], [254, 474]], [250, 474], [120, 24]),
        sh('you', 'Mudança para o backhand dele', 'no backhand dele', 'Ele está do lado do forehand: mudar de direção faz ele correr.', 'Bata mais cedo e aponte para o canto oposto. Ponto seu.', 'top', [[254, 474], [280, 118], [318, 28]], [230, 474], [150, 24])
      ] },
      h: { label: 'Bola no cotovelo', title: 'Ataque no cotovelo do adversário', intro: 'O ponto entre o forehand e o backhand do adversário é onde ele mais demora para decidir.', you0: [190, 470], opp0: [200, 26], shots: [
        sh('opp', 'Topspin médio', 'no meio da sua mesa', 'Ele abre o ponto sem ângulo.', 'Escolha o forehand e mire o corpo dele.', 'top', [[200, 48], [200, 350], [208, 446]], [204, 472], [196, 26]),
        sh('you', 'Topspin no cotovelo', 'no corpo dele', 'Com a bola no corpo, ele perde tempo escolhendo entre forehand e backhand.', 'Mire o quadril do braço da raquete dele, não os cantos.', 'top', [[208, 446], [184, 112], [178, 40]], [204, 472], [214, 26]),
        sh('opp', 'Devolução apertada', 'alta, no seu forehand', 'Espremido, ele só bloqueia do jeito que dá.', 'Bola alta e lenta: prepare para finalizar.', 'top', [[184, 46], [244, 330], [250, 444]], [244, 472], [200, 26]),
        sh('you', 'Forehand aberto', 'aberto no forehand dele', 'Ele ainda está travado no meio: o canto está livre.', 'Bata cruzado, para fora da mesa. Ponto seu.', 'top', [[250, 444], [104, 120], [64, 40]], [236, 474], [190, 28])
      ] },
      i: { label: 'Saque longo dele', title: 'Atacar o saque longo na recepção', intro: 'Se o saque passa da linha de fundo, ele é seu: abra o ponto com topspin já na recepção.', you0: [210, 470], opp0: [150, 26], shots: [
        sh('opp', 'Saque longo e rápido', 'fundo, no seu forehand', 'Ele arrisca um saque rápido para te surpreender.', 'Leia cedo: primeiro quique perto da linha dele = bola longa.', 'top', [[150, 52], [140, 90], [262, 410], [270, 462]], [270, 480], [160, 26]),
        sh('you', 'Topspin de forehand na recepção', 'diagonal, no forehand dele', 'Atacar logo tira a vantagem de quem sacou.', 'Passo para trás com o pé direito e escove a bola de baixo para cima.', 'top', [[270, 462], [112, 128], [92, 40]], [230, 476], [100, 28]),
        sh('opp', 'Bloqueio', 'no seu backhand', 'Ele só consegue bloquear para o outro lado.', 'Volte rápido para o centro.', 'top', [[92, 48], [150, 360], [140, 446]], [146, 472], [130, 26]),
        sh('you', 'Backhand na paralela', 'no backhand dele', 'O lado do backhand dele está vazio.', 'Toque cedo, raquete fechada, aponte para a lateral. Ponto seu.', 'top', [[140, 446], [276, 110], [300, 30]], [170, 472], [150, 26])
      ] },
      j: { label: 'Bola alta', title: 'Bola alta: hora do smash', intro: 'Quando o adversário devolve alto, use o smash e não deixe ele voltar para o ponto.', you0: [196, 470], opp0: [196, 24], shots: [
        sh('you', 'Topspin forte', 'fundo, no backhand dele', 'Pressão no canto empurra ele para longe da mesa.', 'Bata forte, mas com efeito para a bola cair.', 'top', [[196, 446], [270, 110], [290, 28]], [196, 472], [282, 24]),
        sh('opp', 'Balão (bola alta defensiva)', 'alta, no seu forehand', 'Sem posição, ele só consegue jogar alto e devagar.', 'Espere a bola descer até a altura do ombro.', 'top', [[282, 28], [236, 340], [240, 446]], [236, 470], [240, 24]),
        sh('you', 'Smash', 'no meio, longe dele', 'Bola alta + raquete fechada + corpo inteiro = ponto.', 'Raquete acima da bola, bata para a frente e para baixo. Ponto seu.', 'top', [[240, 446], [150, 170], [130, 120]], [230, 470], [250, 24])
      ] }
    };
    const sc = SC[s.sc];
    const durs = sc.shots.map((x, i) => (i === 0 ? 1400 : 1050));
    const total = durs.reduce((a, b) => a + b, 0) + 1100;
    const tt = s.t % total;
    let acc = 0, idx = 0;
    while (idx < durs.length - 1 && tt >= acc + durs[idx]) { acc += durs[idx]; idx++; }
    const hold = tt >= durs.reduce((a, b) => a + b, 0);
    const u = hold ? 1 : Math.min(1, (tt - acc) / durs[idx]);
    const shot = sc.shots[idx];
    const pts = shot.pts;
    const segL = []; let totL = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); segL.push(l); totL += l; }
    const heights = pts.map((_, i) => (i === 0 || i === pts.length - 1) ? 22 : 0);
    let dpos = u * totL, si = 0;
    while (si < segL.length - 1 && dpos > segL[si]) { dpos -= segL[si]; si++; }
    const v = Math.min(1, dpos / segL[si]);
    const crosses = (pts[si][1] - 250) * (pts[si + 1][1] - 250) < 0;
    const peak = crosses ? 46 : 18;
    const gx = pts[si][0] + (pts[si + 1][0] - pts[si][0]) * v, gy = pts[si][1] + (pts[si + 1][1] - pts[si][1]) * v;
    const h = heights[si] * (1 - v) + heights[si + 1] * v + peak * 4 * v * (1 - v);
    const f = (n) => n.toFixed(1);
    const ball = { sx: f(gx), sy: f(gy), x: f(gx), y: f(gy - h * 0.7), r: f(5.5 + h * 0.05) };
    let passed = 0; const bounces = [];
    for (let i = 1; i < pts.length - 1; i++) {
      passed += segL[i - 1];
      const at = passed / totL;
      if (u >= at) { const age = (u - at) * durs[idx]; bounces.push({ x: pts[i][0], y: pts[i][1], r: f(4 + Math.min(age, 400) / 18), o: f(Math.max(0, 1 - age / 400)) }); }
    }
    const path = (p) => 'M' + p.map((q) => q[0] + ' ' + q[1]).join(' L');
    const ease = (x) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, x));
    const prevYou = idx === 0 ? sc.you0 : sc.shots[idx - 1].you, prevOpp = idx === 0 ? sc.opp0 : sc.shots[idx - 1].opp;
    const e = ease(u * 1.4);
    const youP = [prevYou[0] + (shot.you[0] - prevYou[0]) * e, prevYou[1] + (shot.you[1] - prevYou[1]) * e];
    const oppP = [prevOpp[0] + (shot.opp[0] - prevOpp[0]) * e, prevOpp[1] + (shot.opp[1] - prevOpp[1]) * e];
    const hitting = u < 0.22;
    const mk = (who, P, faceUp) => {
      const isHitter = hitting && shot.by === who;
      const hand = isHitter ? pts[0] : [P[0] + 22, P[1] + (faceUp ? -10 : 10)];
      const c = who === 'you' ? 'url(#youGrad)' : '#FF8A7A';
      return { x: f(P[0]), y: f(P[1]), hy: f(P[1] + (faceUp ? -3 : 3)), sh: `M${f(P[0] - 17)} ${f(P[1] + (faceUp ? 4 : -4))} L${f(P[0] + 17)} ${f(P[1] + (faceUp ? 4 : -4))}`, arm: `M${f(P[0] + 15)} ${f(P[1])} L${f(hand[0])} ${f(hand[1])}`, rx: f(hand[0]), ry: f(hand[1]), c, face: who === 'you' ? '#D92C20' : '#1D1D1F', name: who === 'you' ? 'VOCÊ' : 'ELE', ly: f(P[1] + (faceUp ? 30 : -22)), lc: who === 'you' ? '#2F54EB' : '#C4291C' };
    };
    const segBtn = (on) => ({ on: on ? 'true' : 'false', bg: on ? '#1D1D1F' : '#fff', color: on ? '#fff' : '#1D1D1F', border: on ? '#1D1D1F' : 'rgba(0,0,0,0.12)' });
    const starts = durs.map((_, i) => durs.slice(0, i).reduce((a, b) => a + b, 0));
    const base = s.t - tt;
    return {
      sc, aria: sc.title + '. Jogada ' + (idx + 1) + ': ' + shot.stroke + ', ' + shot.place,
      pastPaths: sc.shots.slice(0, idx).map((x) => ({ d: path(x.pts), c: SP[x.spin] })),
      curPath: path(pts), curColor: SP[shot.spin], bounces, ball,
      players: [mk('opp', oppP, false), mk('you', youP, true)],
      shots: sc.shots.map((x, i) => ({ n: '0' + (i + 1), stroke: x.stroke, who: x.by === 'you' ? 'Você' : 'Adversário', place: x.place, spin: SP[x.spin], on: i === idx ? 'true' : 'false', bg: i === idx ? 'rgba(47,84,235,0.07)' : 'transparent', numC: x.by === 'you' ? '#2F54EB' : '#C4291C', pick: () => this.setState({ t: base + starts[i] + 1, playing: false }) })),
      det: { n: '0' + (idx + 1), who: shot.by === 'you' ? 'você' : 'adversário', whoC: shot.by === 'you' ? '#2F54EB' : '#C4291C', stroke: shot.stroke, why: shot.why, cue: shot.cue },
      scenarios: Object.entries(SC).map(([id, x]) => ({ label: x.label, ...segBtn(s.sc === id), pick: () => this.setState({ sc: id, t: 0, playing: true }) })),
      speeds: [[0.3, 'Lento'], [0.6, 'Normal'], [1, 'Real']].map(([val, label]) => ({ label, ...segBtn(s.speed === val), pick: () => this.setState({ speed: val, playing: true }) })),
      togglePlay: () => this.setState({ playing: !s.playing }),
      playLabel: s.playing ? 'Pausar' : 'Reproduzir',
      playIcon: s.playing ? 'M7 5h3v14H7zM14 5h3v14h-3z' : 'M7 4v16l13-8z'
    };
  }
}

  A.Tec = TecX; A.Jogo = JogoX;
  A.tecSVG = (v) => `<svg width="390" height="380" class="stagesvg" viewBox="0 0 390 380" role="img" aria-label="${v.aria}" style="position: absolute; inset: 0">
      <defs>
        <linearGradient id="bodyGrad" x1="0" y1="130" x2="0" y2="360" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#3D5BFF"></stop><stop offset="0.45" stop-color="#6A2CFF"></stop><stop offset="1" stop-color="#2F54EB"></stop></linearGradient>
        <filter id="hot" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="6"></feGaussianBlur></filter>
        <radialGradient id="ballGrad" cx="0.36" cy="0.38" r="0.7"><stop offset="0" stop-color="#6FE6DC"></stop><stop offset="0.38" stop-color="#3FB8C9"></stop><stop offset="0.7" stop-color="#FF3B2F"></stop><stop offset="1" stop-color="#E3241B"></stop></radialGradient>
        <filter id="ballGrain" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="9" result="n"></feTurbulence>
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.4 0 0 0 -0.55" result="m"></feColorMatrix>
          <feComposite in="SourceGraphic" in2="m" operator="in" result="speck"></feComposite>
          <feComponentTransfer in="SourceGraphic" result="soft"><feFuncA type="linear" slope="0.55"></feFuncA></feComponentTransfer>
          <feMerge><feMergeNode in="soft"></feMergeNode><feMergeNode in="speck"></feMergeNode></feMerge>
        </filter>
        <filter id="blurTable" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="6"></feGaussianBlur></filter>
        <marker id="mBlue" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="#0A84FF"></path></marker>
        <marker id="mRed" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="#FF3B30"></path></marker>
        <marker id="mOrange" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="#FF9F0A"></path></marker>
        <marker id="mInk" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="#1D1D1F"></path></marker>
      </defs>

      ${v.side ? `
        <g>
          <line x1="20" y1="356" x2="370" y2="356" stroke="#EDEDF0" stroke-width="2"></line>
          <rect x="252" y="252" width="160" height="8" fill="#E8E8EB"></rect>
          <rect x="252" y="260" width="160" height="5" fill="#DADADF"></rect>
          <rect x="300" y="265" width="6" height="91" fill="#E3E3E7"></rect>
          <path d="${v.trail}" fill="none" stroke="#FF6B5E" stroke-width="1.5" stroke-dasharray="2 6" stroke-linecap="round" opacity="0.5"></path>
          ${v.ghost ? `<path d="${v.rkTrail}" fill="none" stroke="#2F54EB" stroke-width="2" stroke-dasharray="1 5" stroke-linecap="round" opacity="0.45"></path>` : ''}
          <g fill="none" stroke="#8FA6FF" stroke-linecap="round" stroke-linejoin="round" opacity="0.35" filter="url(#hot)">
            <path d="${v.fig.back}" stroke-width="22"></path><path d="${v.fig.front}" stroke-width="22"></path><path d="${v.fig.torso}" fill="#8FA6FF" stroke-width="14"></path><path d="${v.fig.upper}" stroke-width="18"></path><path d="${v.fig.fore}" stroke-width="16"></path>
          </g>
          <g fill="none" stroke="#B9C7FF" stroke-linecap="round" stroke-linejoin="round">
            <path d="${v.fig.back}" stroke-width="14"></path><path d="${v.fig.footB}" stroke-width="8"></path>
            <circle cx="${v.fig.kbx}" cy="${v.fig.kby}" r="7" fill="#B9C7FF" stroke="none"></circle>
            <path d="${v.fig.free}" stroke-width="9"></path>
          </g>
          <g fill="none" stroke="url(#bodyGrad)" stroke-linecap="round" stroke-linejoin="round">
            <path d="${v.fig.torso}" fill="url(#bodyGrad)" stroke-width="6"></path>
            <circle cx="${v.fig.hipx}" cy="${v.fig.hipy}" r="12" fill="url(#bodyGrad)" stroke="none"></circle>
            <circle cx="${v.fig.hx}" cy="${v.fig.hy}" r="13" fill="url(#bodyGrad)" stroke="none"></circle>
            <path d="${v.fig.front}" stroke-width="15"></path><path d="${v.fig.footF}" stroke-width="8"></path>
            <circle cx="${v.fig.kfx}" cy="${v.fig.kfy}" r="7.5" fill="#4B45F0" stroke="none"></circle>
            <path d="${v.fig.upper}" stroke-width="11"></path><path d="${v.fig.fore}" stroke-width="9"></path>
            <circle cx="${v.fig.ex}" cy="${v.fig.ey}" r="5.5" fill="#4B45F0" stroke="none"></circle>
            <circle cx="${v.fig.wx}" cy="${v.fig.wy}" r="5" fill="#4B45F0" stroke="none"></circle>
          </g>
          <g fill="none" stroke-linecap="round" stroke-linejoin="round">
            ${v.hotSegs.map(h => `<path d="${h.d}" stroke="#FF4FA3" stroke-width="${h.hw}" opacity="0.35" filter="url(#hot)"></path><path d="${h.d}" stroke="#FF4FA3" stroke-width="5" opacity="0.9" style="animation: pulse 0.8s ease-in-out infinite"></path>`).join('')}
          </g>
          <line x1="${v.fig.wx}" y1="${v.fig.wy}" x2="${v.rk.cx}" y2="${v.rk.cy}" stroke="#B88A5A" stroke-width="4" stroke-linecap="round"></line>
          <ellipse cx="${v.rk.cx}" cy="${v.rk.cy}" rx="7" ry="14" fill="${v.rk.face}" stroke="#1D1D1F" stroke-width="1.5" transform="${v.rk.tr}"></ellipse>
          <circle cx="${v.ball.x}" cy="${v.ball.y}" r="8" fill="url(#ballGrad)" filter="url(#ballGrain)"></circle>
          ${v.showSpin ? `<path d="${v.spinArc}" fill="none" stroke="${v.cur.spinColor}" stroke-width="2.5" stroke-linecap="round" marker-end="${v.cur.marker}"></path>` : ''}
        </g>
      ` : ''}

      ${v.top ? `
        <g>
          <rect x="60" y="14" width="270" height="96" fill="#ECEDF1"></rect>
          <line x1="60" y1="110" x2="330" y2="110" stroke="#FFFFFF" stroke-width="3"></line>
          <line x1="195" y1="14" x2="195" y2="110" stroke="#FFFFFF" stroke-width="1.5"></line>
          <text x="195" y="130" text-anchor="middle" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="10" font-weight="700" letter-spacing="1" fill="#AEAEB2">FUNDO DA MESA</text>
          <path d="${v.tv.ballTrail}" fill="none" stroke="#FF6B5E" stroke-width="1.5" stroke-dasharray="2 6" opacity="0.5"></path>
          ${v.ghost ? `<path d="${v.tv.rkTrail}" fill="none" stroke="#2F54EB" stroke-width="2" stroke-dasharray="1 5" stroke-linecap="round" opacity="0.5"></path>` : ''}
          <ellipse cx="${v.tv.fl.x}" cy="${v.tv.fl.y}" rx="11" ry="17" fill="${v.tv.fl.c}"></ellipse>
          <ellipse cx="${v.tv.fr.x}" cy="${v.tv.fr.y}" rx="11" ry="17" fill="${v.tv.fr.c}"></ellipse>
          <ellipse cx="195" cy="262" rx="30" ry="15" fill="#B9C7FF" transform="${v.tv.hipTr}"></ellipse>
          <path d="${v.tv.free}" fill="none" stroke="#B9C7FF" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"></path>
          <path d="${v.tv.shoulders}" fill="none" stroke="url(#bodyGrad)" stroke-width="20" stroke-linecap="round"></path>
          ${v.tv.hot.map(h => `<path d="${h.d}" fill="none" stroke="#FF4FA3" stroke-width="5" stroke-linecap="round" opacity="0.9" style="animation: pulse 0.8s ease-in-out infinite"></path>`).join('')}
          <path d="${v.tv.arm}" fill="none" stroke="#4B45F0" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"></path>
          <circle cx="${v.tv.head.x}" cy="${v.tv.head.y}" r="14" fill="url(#bodyGrad)"></circle>
          <ellipse cx="${v.tv.rk.x}" cy="${v.tv.rk.y}" rx="6" ry="13" fill="${v.rk.face}" stroke="#1D1D1F" stroke-width="1.5" transform="${v.tv.rk.tr}"></ellipse>
          <circle cx="${v.tv.ball.x}" cy="${v.tv.ball.y}" r="7" fill="url(#ballGrad)" filter="url(#ballGrain)"></circle>
          <path d="${v.tv.rotArc}" fill="none" stroke="#FF4FA3" stroke-width="2.5" marker-end="url(#mInk)" opacity="0.8"></path>
          <g font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="10" font-weight="700" letter-spacing="1" fill="#6E6E73">
            <text x="20" y="344">PESO</text>
          </g>
          <rect x="60" y="336" width="270" height="8" rx="4" fill="#ECEDF1"></rect>
          <rect x="60" y="336" width="${v.tv.wl}" height="8" rx="4" fill="#8FA6FF"></rect>
          <rect x="${v.tv.wrx}" y="336" width="${v.tv.wr}" height="8" rx="4" fill="#2F54EB"></rect>
          <text x="60" y="362" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="11" font-weight="600" fill="#3A3A3C">pé esquerdo ${v.tv.wlPct}</text>
          <text x="330" y="362" text-anchor="end" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="11" font-weight="600" fill="#3A3A3C">pé direito ${v.tv.wrPct}</text>
        </g>
      ` : ''}

      ${v.contact ? `
        <g>
          <g filter="url(#blurTable)">
            <rect x="195" y="300" width="240" height="20" fill="#E6E6EA"></rect>
            <rect x="195" y="320" width="240" height="12" fill="#D9D9DE"></rect>
          </g>
          <text x="20" y="28" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="10" font-weight="700" letter-spacing="1" fill="#6E6E73">${v.cv.viewTag}</text>
          <path d="${v.cv.inPath}" fill="none" stroke="#AEAEB2" stroke-width="1.5" stroke-dasharray="2 6"></path>
          <path d="${v.cv.outPath}" fill="none" stroke="${v.cur.spinColor}" stroke-width="2" stroke-dasharray="4 6" opacity="0.6"></path>
          <path d="${v.cv.racketPath}" fill="none" stroke="#2F54EB" stroke-width="2" stroke-dasharray="1 6" stroke-linecap="round" marker-end="url(#mInk)" opacity="0.6"></path>
          <circle cx="${v.cv.bx}" cy="${v.cv.by}" r="56" fill="url(#ballGrad)" filter="url(#ballGrain)"></circle>
          <g style="transform-box: view-box; transform-origin: ${v.cv.origin}; transform: rotate(${v.cv.rot}deg)">
            <ellipse cx="${v.cv.bx}" cy="${v.cv.by}" rx="${v.cv.seamRx}" ry="${v.cv.seamRy}" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="3 5" opacity="0.6"></ellipse>
          </g>
          <path d="${v.cv.zone}" fill="none" stroke="#FF4FA3" stroke-width="${v.cv.zoneW}" stroke-linecap="round" opacity="${v.cv.zoneOp}"></path>
          ${v.athlete ? `
            <g font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="10" font-weight="700" fill="#FFFFFF" opacity="0.8" text-anchor="middle">
              <text x="${v.cv.c12x}" y="${v.cv.c12y}">12</text><text x="${v.cv.c3x}" y="${v.cv.c3y}">3</text><text x="${v.cv.c6x}" y="${v.cv.c6y}">6</text><text x="${v.cv.c9x}" y="${v.cv.c9y}">9</text>
            </g>
          ` : ''}
          <line x1="${v.cv.lx1}" y1="${v.cv.ly1}" x2="${v.cv.lx2}" y2="${v.cv.ly2}" stroke="#FF4FA3" stroke-width="1.5"></line>
          <text x="${v.cv.lx2}" y="${v.cv.lty}" text-anchor="${v.cv.anchor}" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="12" font-weight="700" fill="#B4236B">${v.cv.label}</text>
          <g transform="${v.cv.rkTr}">
            <rect x="-6" y="16" width="12" height="44" rx="5" fill="#C79A64"></rect>
            <rect x="-9" y="-52" width="18" height="70" rx="9" fill="#1D1D1F"></rect>
            <rect x="${v.cv.faceX}" y="-52" width="12" height="70" rx="6" fill="${v.rk.face}"></rect>
          </g>
          ${v.cv.flash ? `<circle cx="${v.cv.fx}" cy="${v.cv.fy}" r="16" fill="#FFFFFF" opacity="0.7" filter="url(#hot)"></circle>` : ''}
          ${v.cv.after ? `<path d="${v.cv.spinArc}" fill="none" stroke="${v.cur.spinColor}" stroke-width="5" stroke-linecap="round" marker-end="${v.cur.marker}"></path>` : ''}
        </g>
      ` : ''}
    </svg>`;
  A.jogoSVG = (v) => `<svg width="390" height="520" class="stagesvg" viewBox="0 0 390 520" role="img" aria-label="${v.aria}" style="position: absolute; inset: 0">
      <defs>
        <linearGradient id="youGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3D5BFF"></stop><stop offset="1" stop-color="#6A2CFF"></stop></linearGradient>
        <radialGradient id="ballG" cx="0.36" cy="0.38" r="0.7"><stop offset="0" stop-color="#6FE6DC"></stop><stop offset="0.38" stop-color="#3FB8C9"></stop><stop offset="0.7" stop-color="#FF3B2F"></stop><stop offset="1" stop-color="#E3241B"></stop></radialGradient>
        <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"></feGaussianBlur></filter>
      </defs>
      <rect x="95" y="70" width="200" height="360" fill="#E9EAEF"></rect>
      <rect x="95" y="70" width="200" height="360" fill="none" stroke="#FFFFFF" stroke-width="3"></rect>
      <line x1="195" y1="70" x2="195" y2="430" stroke="#FFFFFF" stroke-width="1.5"></line>
      <line x1="85" y1="250" x2="305" y2="250" stroke="#1D1D1F" stroke-width="3"></line>
      <circle cx="85" cy="250" r="3" fill="#1D1D1F"></circle><circle cx="305" cy="250" r="3" fill="#1D1D1F"></circle>
      <g font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="9.5" font-weight="700" letter-spacing="1" fill="#AEAEB2">
        <text x="300" y="420" text-anchor="start">SEU FH</text><text x="90" y="420" text-anchor="end">SEU BH</text>
        <text x="90" y="86" text-anchor="end">FH DELE</text><text x="300" y="86" text-anchor="start">BH DELE</text>
      </g>
      ${v.pastPaths.map(p => `<path d="${p.d}" fill="none" stroke="${p.c}" stroke-width="1.5" opacity="0.35"></path>`).join('')}
      <path d="${v.curPath}" fill="none" stroke="${v.curColor}" stroke-width="2" stroke-dasharray="3 5"></path>
      ${v.bounces.map(b => `<circle cx="${b.x}" cy="${b.y}" r="${b.r}" fill="none" stroke="${v.curColor}" stroke-width="2" opacity="${b.o}"></circle><circle cx="${b.x}" cy="${b.y}" r="2.5" fill="${v.curColor}"></circle>`).join('')}

      ${v.players.map(pl => `
        <g>
          <ellipse cx="${pl.x}" cy="${pl.y}" rx="26" ry="14" fill="${pl.c}" opacity="0.25" filter="url(#soft)"></ellipse>
          <path d="${pl.arm}" fill="none" stroke="${pl.c}" stroke-width="7" stroke-linecap="round"></path>
          <path d="${pl.sh}" fill="none" stroke="${pl.c}" stroke-width="14" stroke-linecap="round"></path>
          <circle cx="${pl.x}" cy="${pl.hy}" r="9" fill="${pl.c}"></circle>
          <ellipse cx="${pl.rx}" cy="${pl.ry}" rx="6" ry="9" fill="${pl.face}" stroke="#1D1D1F" stroke-width="1.2"></ellipse>
          <text x="${pl.x}" y="${pl.ly}" text-anchor="middle" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="10" font-weight="700" letter-spacing="1" fill="${pl.lc}">${pl.name}</text>
        </g>
      `).join('')}
      <ellipse cx="${v.ball.sx}" cy="${v.ball.sy}" rx="5" ry="3" fill="#1D1D1F" opacity="0.18"></ellipse>
      <circle cx="${v.ball.x}" cy="${v.ball.y}" r="${v.ball.r}" fill="url(#ballG)"></circle>
    </svg>`;
})(window.PA);

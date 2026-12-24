// Pulse — técnica de vôlei e tênis (vista lateral) e situações de jogo em quadra (vista de cima)
(function (A) {
  const rad = Math.PI / 180, f = (n) => (+n).toFixed(1);
  const dir = (th, l) => [Math.sin(th * rad) * l, Math.cos(th * rad) * l];
  const add = (p, v) => [p[0] + v[0], p[1] + v[1]];
  const L = (...pts) => 'M' + pts.map((q) => f(q[0]) + ' ' + f(q[1])).join(' L');
  const segBtn = (on) => ({ on: on ? 'true' : 'false' });
  const GROUND = 344;

  // pose: quadril, tronco, braço que bate (ua/fa), braço livre (ua2/fa2), implemento, pés, altura dos pés, bola
  const P = (hx, hy, trunk, ua, fa, ua2, fa2, imp, ffx, fbx, fy, ball) => ({ hx, hy, trunk, ua, fa, ua2, fa2, imp, ffx, fbx, fy, ball });
  const g = GROUND;

  const TECH = {
    volei: {
      man: { name: 'Manchete', short: 'Manchete', when: 'Recepção do saque e defesa de bolas baixas.', hit: 'fore', net: 340,
        K: [P(150, 266, 166, 28, 58, 24, 54, 0, 180, 118, g, [400, 110]), P(152, 274, 160, 55, 60, 52, 58, 0, 182, 116, g, [276, 196]), P(152, 270, 162, 62, 64, 60, 62, 0, 182, 116, g, [236, 226]), P(152, 264, 165, 68, 70, 66, 68, 0, 182, 116, g, null), P(154, 256, 170, 74, 76, 72, 74, 0, 184, 120, g, [292, 40])],
        phases: [['Base', 'Pés mais abertos que os ombros, joelhos flexionados e peso na ponta dos pés.', 'Base baixa e larga', 'Pernas'], ['Leitura', 'Vá até a bola com passos curtos e junte os braços antes dela chegar: mãos uma sobre a outra, polegares juntos.', 'Plataforma pronta antes da bola', 'Pernas · ombros'], ['Ajuste', 'Deixe a plataforma apontando para onde a bola deve ir, com os cotovelos travados.', 'Cotovelos estendidos', 'Ombros'], ['Contato', 'Receba a bola nos antebraços, entre o punho e o cotovelo, longe do corpo.', 'Contato nos antebraços', 'Antebraços'], ['Direção', 'Estenda as pernas suavemente na direção do alvo. Os braços quase não sobem.', 'Quem empurra são as pernas', 'Pernas']],
        ini: ['Abaixe, abra os pés e junte os braços esticados.', 'Deixe a bola bater nos antebraços, longe do corpo.', 'Empurre com as pernas, não balance os braços.'],
        info: { where: 'Antebraços, entre punho e cotovelo', surf: 'Plataforma reta, cotovelos travados', dir: 'Ângulo dos ombros aponta o alvo', time: 'Na altura da cintura, à frente do corpo' },
        errors: [{ e: '…sobe para trás', fix: 'Você balançou os braços. Deixe a plataforma parada e use as pernas.' }, { e: '…vai para o lado', fix: 'Seus ombros não estavam virados para o alvo. Ajuste os pés antes do contato.' }, { e: '…bate nas mãos', fix: 'Você chegou atrasado. Mova os pés mais cedo para a bola cair nos antebraços.' }],
        chain: [['Pernas', 0, 45, '#5FE3D8'], ['Ombros', 20, 35, '#2F54EB'], ['Antebraços', 40, 30, '#FF4FA3']] },
      toq: { name: 'Toque', short: 'Toque', when: 'Levantamento: a bola mais precisa do vôlei.', hit: 'hands', net: 340,
        K: [P(150, 258, 176, 150, 212, 146, 208, 0, 178, 124, g, [360, 20]), P(150, 270, 172, 150, 214, 146, 210, 0, 178, 124, g, [222, 96]), P(150, 262, 175, 158, 204, 154, 200, 0, 178, 124, g, [212, 112]), P(150, 252, 178, 165, 188, 161, 184, 0, 178, 124, g, null), P(150, 246, 180, 172, 176, 168, 172, 0, 178, 124, 340, [244, -20])],
        phases: [['Base', 'Fique embaixo da bola, pé direito um pouco à frente e mãos já acima da testa.', 'Chegue antes da bola', 'Pernas'], ['Mãos', 'Faça um triângulo com polegares e indicadores, dedos bem abertos e relaxados.', 'Triângulo acima da testa', 'Mãos'], ['Carga', 'Flexione joelhos e cotovelos junto com a chegada da bola.', 'Amortece com tudo', 'Pernas · braços'], ['Contato', 'Toque a bola com as pontas dos dedos, acima da testa, sem segurar.', 'Contato curto, nos dedos', 'Dedos · punhos'], ['Extensão', 'Estenda pernas e braços juntos na direção do alvo e termine com os braços esticados.', 'Termina com braços estendidos', 'Pernas · braços']],
        ini: ['Corra para baixo da bola com as mãos acima da testa.', 'Toque com as pontas dos dedos.', 'Estique braços e pernas juntos para o alvo.'],
        info: { where: 'Pontas dos dedos, acima da testa', surf: 'Mãos em triângulo, dedos abertos', dir: 'Estenda na direção do alvo', time: 'Bola acima da testa, nunca na frente do rosto' },
        errors: [{ e: '…é marcada como dois toques', fix: 'Suas mãos chegaram em tempos diferentes. Forme o triângulo antes e toque com as duas juntas.' }, { e: '…sai baixa', fix: 'Você tocou na frente do rosto. Fique mais embaixo da bola.' }, { e: '…não chega no atacante', fix: 'Use as pernas: o braço sozinho não dá distância.' }],
        chain: [['Pernas', 0, 45, '#5FE3D8'], ['Braços', 25, 40, '#2F54EB'], ['Punhos e dedos', 50, 30, '#FF4FA3']] },
      saq: { name: 'Saque por cima', short: 'Saque', when: 'Saque flutuante: a bola não gira e balança no ar.', hit: 'wr', net: 340,
        K: [P(140, 248, 180, 20, 60, 60, 100, 0, 168, 120, g, 'H'), P(140, 250, 188, 200, 300, 170, 176, 0, 168, 120, g, [180, 62]), P(142, 250, 184, 178, 212, 120, 110, 0, 170, 124, g, [182, 70]), P(146, 248, 176, 166, 166, 40, 40, 0, 172, 132, g, null), P(154, 250, 168, 122, 112, 30, 30, 0, 178, 152, g, [400, 110])],
        phases: [['Base', 'Pé esquerdo à frente, bola na mão esquerda na altura do peito.', 'Pé contrário ao braço à frente', 'Postura'], ['Lançamento', 'Jogue a bola baixo, à frente do ombro direito, e arme o braço com o cotovelo alto, como um arco.', 'Cotovelo acima do ombro', 'Braço livre · ombro'], ['Aceleração', 'Leve o cotovelo à frente primeiro e depois a mão.', 'Cotovelo puxa a mão', 'Tronco · ombro'], ['Contato', 'Bata no centro da bola com a palma firme e o punho travado.', 'Mão dura, punho travado', 'Mão · punho'], ['Freio', 'No flutuante, pare o braço logo após o contato: é isso que tira o giro da bola.', 'Braço para logo depois', 'Braço']],
        ini: ['Pé esquerdo à frente, jogue a bola baixa à frente do ombro.', 'Bata no centro da bola com a mão firme.', 'Pare o braço logo depois do contato.'],
        info: { where: 'Centro da bola, palma da mão', surf: 'Mão aberta e dura', dir: 'Braço sai na direção do alvo', time: 'No ponto mais alto que o braço alcança, à frente' },
        errors: [{ e: '…vai na rede', fix: 'Você bateu com a bola baixa. Jogue um pouco mais alto e bata com o braço esticado.' }, { e: '…gira e cai fácil', fix: 'Seu punho dobrou. Trave o punho e freie o braço.' }, { e: '…sai longa', fix: 'Você bateu embaixo da bola. Acerte o centro dela.' }],
        chain: [['Pernas', 0, 20, '#5FE3D8'], ['Tronco', 10, 30, '#2F54EB'], ['Ombro', 30, 30, '#7A3CFF'], ['Mão', 55, 25, '#FF4FA3']] },
      atq: { name: 'Ataque (cortada)', short: 'Ataque', when: 'A cortada: passada, salto e golpe no ponto mais alto.', hit: 'wr', net: 230,
        K: [P(70, 262, 160, 320, 322, 318, 320, 0, 92, 46, g, [340, 30]), P(122, 282, 148, 296, 300, 294, 298, 0, 150, 124, g, [272, 20]), P(150, 196, 182, 205, 292, 162, 166, 0, 166, 134, 296, [214, 42]), P(156, 190, 172, 168, 162, 40, 40, 0, 170, 140, 292, null), P(164, 268, 160, 60, 40, 20, 30, 0, 190, 150, g, [380, 330])],
        phases: [['Passada', 'Comece a 3–4 m da rede. Destro: esquerda, direita, esquerda — o último passo é o mais rápido.', 'Ritmo E-D-E', 'Pernas'], ['Freio', 'Plante os dois pés e jogue os dois braços para trás.', 'Braços atrás, joelhos dobrados', 'Pernas · braços'], ['Salto', 'Suba levando os dois braços. O direito arma como um arco, com o cotovelo alto; o esquerdo aponta a bola.', 'Arco: cotovelo alto', 'Pernas · tronco · ombro'], ['Contato', 'Bata no ponto mais alto, à frente do ombro, com o punho fechando por cima da bola.', 'Punho por cima da bola', 'Ombro · braço · punho'], ['Queda', 'Caia com os dois pés, joelhos dobrados, sem tocar a rede.', 'Queda com os dois pés', 'Pernas']],
        ini: ['Faça a passada esquerda-direita-esquerda e jogue os braços para trás.', 'Salte e bata no ponto mais alto, à frente.', 'Caia com os dois pés, sem tocar a rede.'],
        info: { where: 'Parte de cima e de trás da bola', surf: 'Mão aberta envolvendo a bola', dir: 'Punho fecha para mandar para baixo', time: 'No topo do salto, à frente do ombro' },
        errors: [{ e: '…vai para fora', fix: 'Você bateu embaixo da bola. Bata mais à frente e feche o punho por cima.' }, { e: '…vai na rede', fix: 'A bola passou da sua frente. Comece a passada mais tarde.' }, { e: '…sai sem força', fix: 'Faltou o arco: cotovelo alto e tronco girando antes do braço.' }],
        chain: [['Pernas', 0, 35, '#5FE3D8'], ['Tronco', 25, 30, '#2F54EB'], ['Ombro', 45, 25, '#7A3CFF'], ['Braço', 58, 25, '#B4236B'], ['Punho', 72, 18, '#FF4FA3']] },
      blq: { name: 'Bloqueio', short: 'Bloqueio', when: 'A primeira defesa: fechar o caminho do atacante.', hit: 'wr', net: 212,
        K: [P(170, 262, 178, 160, 176, 156, 174, 0, 192, 150, g, [380, 60]), P(170, 276, 172, 150, 170, 146, 168, 0, 192, 150, g, [330, 40]), P(172, 200, 180, 170, 174, 166, 172, 0, 194, 152, 296, [290, 50]), P(174, 194, 176, 158, 150, 154, 148, 0, 196, 154, 292, null), P(172, 262, 178, 160, 176, 156, 174, 0, 194, 152, g, [300, 340])],
        phases: [['Base', 'Fique perto da rede, mãos na altura dos ombros e olhos no atacante, não na bola.', 'Mãos prontas na altura do ombro', 'Postura'], ['Carga', 'Flexione os joelhos esperando o atacante saltar. Você salta depois dele.', 'Salte depois do atacante', 'Pernas'], ['Salto', 'Suba com os braços esticados, rente à rede.', 'Braços rentes à rede', 'Pernas · ombros'], ['Invasão', 'Passe as mãos por cima da rede, dedos bem abertos, polegares para cima.', 'Mãos do outro lado da rede', 'Ombros · mãos'], ['Queda', 'Recolha os braços e caia com os dois pés, pronto para a próxima bola.', 'Volta pronto para defender', 'Pernas']],
        ini: ['Mãos na altura dos ombros, olhando o atacante.', 'Salte depois dele e passe as mãos por cima da rede.', 'Caia com os dois pés e se prepare de novo.'],
        info: { where: 'Mãos abertas acima da rede', surf: 'Dedos abertos, punhos firmes', dir: 'Mãos inclinadas para a quadra deles', time: 'Logo depois do salto do atacante' },
        errors: [{ e: '…a bola passa entre as mãos', fix: 'Aproxime as mãos: a distância entre elas deve ser menor que a bola.' }, { e: '…você toca a rede', fix: 'Salte na vertical: o salto para a frente leva o corpo para a rede.' }, { e: '…a bola sai pelo seu bloqueio', fix: 'Vire as mãos para dentro da quadra deles.' }],
        chain: [['Pernas', 0, 45, '#5FE3D8'], ['Ombros', 30, 35, '#2F54EB'], ['Mãos', 55, 30, '#FF4FA3']] }
    },
    tenis: {
      fh: { name: 'Forehand', short: 'Forehand', when: 'O golpe mais usado do tênis: de fundo, com topspin.', hit: 'rk', net: 372,
        K: [P(150, 256, 172, 30, 110, 35, 110, 140, 178, 118, g, [400, 160]), P(146, 260, 176, 310, 280, 100, 95, 200, 176, 116, g, [320, 230]), P(148, 262, 172, 330, 352, 80, 70, 300, 178, 118, g, [262, 262]), P(152, 258, 168, 60, 92, 50, 40, 98, 180, 124, g, null), P(156, 256, 165, 172, 242, 20, 20, 225, 182, 146, g, [400, 180])],
        phases: [['Base', 'Pés afastados, joelhos flexionados, raquete à frente segurada com a mão livre no aro.', 'Split step quando o rival bate', 'Postura'], ['Preparação', 'Gire os ombros de lado e leve a raquete para trás. A mão livre aponta a bola.', 'Ombros de lado cedo', 'Tronco'], ['Aceleração', 'A raquete cai abaixo da bola e o quadril gira primeiro.', 'Raquete abaixo da bola', 'Pernas · quadril · tronco'], ['Contato', 'Bata à frente do pé da frente, na altura da cintura, com a face perpendicular ao chão.', 'Contato à frente do corpo', 'Braço · punho'], ['Finalização', 'Termine por cima do ombro esquerdo, com o peso no pé da frente.', 'Termina sobre o ombro oposto', 'Tronco · braço']],
        ini: ['Vire os ombros de lado e leve a raquete para trás.', 'Bata a bola à frente do corpo, de baixo para cima.', 'Termine a raquete por cima do ombro esquerdo.'],
        info: { where: 'Parte de trás da bola, um pouco abaixo do centro', surf: 'Face perpendicular ao chão', dir: 'De baixo para cima e para a frente', time: 'À frente do pé da frente, na cintura' },
        errors: [{ e: '…vai na rede', fix: 'Comece a raquete mais baixa que a bola e termine alto.' }, { e: '…vai longa', fix: 'Falta topspin: escove mais de baixo para cima.' }, { e: '…sai sem força', fix: 'Você bateu só de braço. Gire o quadril antes.' }],
        chain: [['Pernas', 0, 30, '#5FE3D8'], ['Quadril', 12, 28, '#2F54EB'], ['Tronco', 25, 28, '#7A3CFF'], ['Braço', 40, 28, '#B4236B'], ['Punho', 58, 22, '#FF4FA3']] },
      bh2: { name: 'Backhand de duas mãos', short: 'Backhand', when: 'Mais estável para quem está começando.', hit: 'rk', net: 372, both: true,
        K: [P(150, 256, 172, 30, 110, 35, 110, 140, 178, 118, g, [400, 170]), P(146, 260, 178, 318, 292, 314, 290, 190, 176, 116, g, [320, 230]), P(148, 262, 174, 338, 8, 334, 4, 290, 178, 118, g, [262, 262]), P(152, 258, 168, 52, 86, 48, 82, 96, 180, 124, g, null), P(156, 256, 166, 160, 205, 156, 200, 172, 182, 146, g, [400, 190])],
        phases: [['Base', 'Mão direita embaixo, esquerda em cima no cabo.', 'Duas mãos no cabo', 'Postura'], ['Preparação', 'Gire os ombros para a esquerda levando a raquete atrás junto com o corpo.', 'Ombros de costas para a rede', 'Tronco'], ['Aceleração', 'A raquete cai abaixo da bola e as pernas empurram.', 'Raquete abaixo da bola', 'Pernas · tronco'], ['Contato', 'Bata à frente do pé direito. A mão esquerda é quem empurra, como um forehand de canhoto.', 'Mão esquerda comanda', 'Braços · punhos'], ['Finalização', 'Termine com as duas mãos acima do ombro direito.', 'Termina acima do ombro', 'Tronco · braços']],
        ini: ['Gire os ombros e leve a raquete atrás com as duas mãos.', 'Bata à frente do corpo, empurrando com a mão esquerda.', 'Termine acima do ombro direito.'],
        info: { where: 'Parte de trás da bola', surf: 'Face perpendicular ao chão', dir: 'De baixo para cima', time: 'À frente do pé direito' },
        errors: [{ e: '…sai curta', fix: 'Transfira o peso para o pé da frente no contato.' }, { e: '…vai para o lado', fix: 'Você bateu atrasado. Prepare antes de a bola quicar.' }],
        chain: [['Pernas', 0, 30, '#5FE3D8'], ['Tronco', 15, 35, '#2F54EB'], ['Braços', 40, 30, '#B4236B'], ['Punhos', 58, 22, '#FF4FA3']] },
      sv: { name: 'Saque', short: 'Saque', when: 'O único golpe que você controla do começo ao fim.', hit: 'rk', net: 372,
        K: [P(140, 248, 178, 30, 80, 40, 90, 120, 165, 120, g, 'H'), P(138, 262, 194, 262, 176, 174, 178, 190, 165, 124, g, [176, 56]), P(140, 258, 190, 212, 338, 140, 120, 8, 166, 128, g, [178, 46]), P(152, 236, 175, 168, 172, 30, 20, 172, 170, 140, 330, null), P(176, 256, 155, 32, 322, 20, 20, 300, 200, 166, g, [400, 250])],
        phases: [['Base', 'De lado para a rede, pé esquerdo à frente, bola e raquete juntas.', 'De lado para a rede', 'Postura'], ['Lançamento', 'Solte a bola com o braço esticado, um pouco à frente e à direita. Os joelhos dobram e a raquete sobe: posição de troféu.', 'Posição de troféu', 'Braço livre · pernas'], ['Laço', 'A raquete cai atrás das costas enquanto as pernas começam a empurrar.', 'Raquete cai atrás das costas', 'Pernas · tronco'], ['Contato', 'Estique o corpo todo e bata no ponto mais alto, à frente.', 'Braço totalmente esticado', 'Ombro · braço · punho'], ['Finalização', 'A raquete cruza o corpo até o lado esquerdo e você cai dentro da quadra.', 'Cai para dentro da quadra', 'Tronco · braço']],
        ini: ['Jogue a bola um pouco à frente e dobre os joelhos.', 'Estique o corpo e bata no ponto mais alto.', 'Deixe a raquete cruzar o corpo.'],
        info: { where: 'Parte de trás e de cima da bola', surf: 'Face aberta para a quadra', dir: 'Para cima e para a frente', time: 'No ponto mais alto, à frente do corpo' },
        errors: [{ e: '…vai na rede', fix: 'Seu lançamento está à frente demais ou você bateu com o braço dobrado.' }, { e: '…vai longa', fix: 'Lance a bola um pouco mais à frente e feche o punho no contato.' }, { e: '…sai sem força', fix: 'Use as pernas: dobre os joelhos no troféu e empurre para cima.' }],
        chain: [['Pernas', 0, 30, '#5FE3D8'], ['Tronco', 15, 30, '#2F54EB'], ['Ombro', 32, 28, '#7A3CFF'], ['Braço', 48, 25, '#B4236B'], ['Punho', 62, 20, '#FF4FA3']] },
      vol: { name: 'Voleio', short: 'Voleio', when: 'Na rede: bola rebatida antes de quicar.', hit: 'rk', net: 300,
        K: [P(160, 262, 168, 40, 120, 40, 115, 150, 186, 132, g, [400, 190]), P(160, 262, 168, 72, 150, 60, 110, 165, 186, 132, g, [330, 200]), P(168, 262, 166, 72, 140, 55, 90, 140, 204, 140, g, [270, 206]), P(170, 262, 165, 76, 106, 50, 60, 120, 206, 142, g, null), P(172, 262, 166, 72, 96, 45, 50, 112, 206, 146, g, [400, 300])],
        phases: [['Base', 'Perto da rede, raquete à frente na altura do peito.', 'Raquete sempre à frente', 'Postura'], ['Preparação', 'Prepare curto: a raquete vai só até o lado da cabeça, sem passar do ombro.', 'Preparação curta', 'Ombro'], ['Passo', 'Dê um passo na direção da bola com o pé contrário ao braço.', 'Pé esquerdo à frente', 'Pernas'], ['Contato', 'Bloqueie a bola à frente do corpo com o punho firme.', 'Punho firme, à frente', 'Antebraço · punho'], ['Fim', 'O movimento para logo após o contato. Volte à base.', 'Sem finalização longa', 'Braço']],
        ini: ['Raquete à frente, preparação curta.', 'Dê um passo e bloqueie a bola à frente do corpo.', 'Pare o movimento logo depois.'],
        info: { where: 'Parte de trás da bola, um pouco embaixo', surf: 'Face levemente aberta', dir: 'Curto, para a frente e para baixo', time: 'Antes de a bola quicar, à frente do corpo' },
        errors: [{ e: '…vai para fora', fix: 'Você fez movimento de fundo. Encurte e só bloqueie.' }, { e: '…vai na rede', fix: 'Abra um pouco a face e bata mais à frente.' }],
        chain: [['Pernas', 0, 35, '#5FE3D8'], ['Ombro', 25, 30, '#2F54EB'], ['Antebraço', 45, 30, '#FF4FA3']] }
    }
  };
  A.MOVES = TECH;
  const DUR = [650, 450, 280, 320, 650];
  const BALL = { volei: { r: 11, c: ['#FFF3B0', '#FFD23F', '#2F54EB', '#1A2FB8'] }, tenis: { r: 6.5, c: ['#F8FFC8', '#E2F53F', '#C6DB1E', '#8FA315'] } };

  class MoveX {
    state = { sport: 'volei', tech: 'man', level: 'ini', playing: true, speed: null, t: 0 };
    componentDidMount() {
      let last = performance.now();
      const tick = (now) => { const dt = Math.max(0, Math.min(100, now - last)); last = now; if (this.state.playing) { const sp = this.state.speed ?? (this.state.level === 'ini' ? 0.5 : 1); this.setState({ t: (this.state.t + dt * sp) % 2350 }); } this.raf = requestAnimationFrame(tick); };
      this.raf = requestAnimationFrame(tick);
    }
    componentWillUnmount() { cancelAnimationFrame(this.raf); }
    renderVals() {
      const s = this.state, T = TECH[s.sport], cur = T[s.tech] || T[Object.keys(T)[0]], ath = s.level === 'atl';
      const fk = (k) => {
        const hip = [k.hx, k.hy], neck = add(hip, dir(k.trunk, 72)), sh = add(hip, dir(k.trunk, 64)), head = add(neck, dir(k.trunk - 8, 17));
        const el = add(sh, dir(k.ua, 34)), wr = add(el, dir(k.fa, 30)), rc = add(wr, dir(k.imp, 36));
        const sh2 = [sh[0] - 3, sh[1] + 2], el2 = add(sh2, dir(k.ua2, 34)), wr2 = add(el2, dir(k.fa2, 28));
        const ik = (h, a) => { const dx = a[0] - h[0], dy = a[1] - h[1], dd = Math.hypot(dx, dy), d = Math.min(dd, 99.5), a2 = d / 2, hh = Math.sqrt(Math.max(0, 2500 - a2 * a2)); const ux = dx / dd, uy = dy / dd; let px = uy, py = -ux; if (px < 0) { px = -px; py = -py; } return [h[0] + ux * a2 + px * hh, h[1] + uy * a2 + py * hh]; };
        const afF = [k.ffx, k.fy], afB = [k.fbx, k.fy];
        return { hip, neck, sh, head, el, wr, rc, sh2, el2, wr2, afF, afB, knF: ik(hip, afF), knB: ik(hip, afB) };
      };
      const contact = (j) => cur.hit === 'rk' ? j.rc : cur.hit === 'fore' ? add([(j.el[0] + j.wr[0]) / 2, (j.el[1] + j.wr[1]) / 2], [4, -12]) : cur.hit === 'hands' ? add(j.wr, [4, -14]) : add(j.wr, [7, -9]);
      const KR = cur.K.map((k) => { const j = fk(k); const b = k.ball === null ? contact(j) : k.ball === 'H' ? add(j.wr2, [3, -9]) : k.ball; return { ...k, bx: b[0], by: b[1], cx: contact(j)[0], cy: contact(j)[1] }; });
      const KK = [...KR, KR[0]];
      let acc = 0, seg = 0; while (seg < 4 && s.t >= acc + DUR[seg]) { acc += DUR[seg]; seg++; }
      let u = Math.min(1, (s.t - acc) / DUR[seg]); u = 0.5 - 0.5 * Math.cos(Math.PI * u);
      const Aa = KK[seg], Bb = KK[seg + 1], k = {};
      Object.keys(Aa).forEach((key) => { if (typeof Aa[key] === 'number') k[key] = Aa[key] + (Bb[key] - Aa[key]) * u; });
      // a bola que sai do contato segue a bola, não volta para a base
      if (seg === 4) { k.bx = Aa.bx; k.by = Aa.by; }
      const J = fk(k);
      const shown = seg === 4 && u > 0.6 ? 0 : (u > 0.5 ? seg + 1 : seg) % 5;
      const tv1 = dir(k.trunk, 1), pp = [tv1[1], -tv1[0]];
      const torso = 'M' + [add(J.neck, [pp[0] * 12, pp[1] * 12]), add(J.neck, [-pp[0] * 12, -pp[1] * 12]), add(J.hip, [-pp[0] * 10, -pp[1] * 10]), add(J.hip, [pp[0] * 10, pp[1] * 10])].map((q) => f(q[0]) + ' ' + f(q[1])).join(' L') + ' Z';
      const SEG = { legB: L(J.hip, J.knB, J.afB), footB: L([J.afB[0] - 4, J.afB[1] + 6], [J.afB[0] + 13, J.afB[1] + 6]), free: L(J.sh2, J.el2, J.wr2), legF: L(J.hip, J.knF, J.afF), footF: L([J.afF[0] - 4, J.afF[1] + 6], [J.afF[0] + 13, J.afF[1] + 6]), upper: L(J.sh, J.el), fore: L(J.el, J.wr), trunk: L(J.hip, J.neck) };
      const HOT = [[], ['legB', 'trunk'], ['legB', 'legF', 'trunk', 'upper'], ['upper', 'fore'], ['legF', 'fore']];
      const HW = { legB: 14, legF: 14, free: 9, upper: 11, fore: 9, trunk: 24 };
      const hotSegs = (HOT[shown] || []).map((key) => ({ d: SEG[key], hw: HW[key] + 8 }));
      const fig = { torso, back: SEG.legB, footB: SEG.footB, free: SEG.free, front: SEG.legF, footF: SEG.footF, upper: SEG.upper, fore: SEG.fore, hx: f(J.head[0]), hy: f(J.head[1]), hipx: f(J.hip[0]), hipy: f(J.hip[1]), wx: f(J.wr[0]), wy: f(J.wr[1]), ex: f(J.el[0]), ey: f(J.el[1]), kfx: f(J.knF[0]), kfy: f(J.knF[1]), kbx: f(J.knB[0]), kby: f(J.knB[1]) };
      const racket = s.sport === 'tenis' ? { x1: f(J.wr[0]), y1: f(J.wr[1]), hx: f(add(J.wr, dir(k.imp, 20))[0]), hy: f(add(J.wr, dir(k.imp, 20))[1]), cx: f(J.rc[0]), cy: f(J.rc[1]), tr: 'rotate(' + f(-k.imp) + ' ' + f(J.rc[0]) + ' ' + f(J.rc[1]) + ')', both: !!cur.both, x2: f(J.wr2[0]), y2: f(J.wr2[1]) } : null;
      const trail = 'M' + KR.map((q) => f(q.bx) + ' ' + f(q.by)).join(' L');
      const handTrail = 'M' + KR.map((q) => f(q.cx) + ' ' + f(q.cy)).join(' L');
      const PH = cur.phases.map((q, i) => ({ n: '0' + (i + 1), name: q[0], cue: q[1], metric: q[2], chain: q[3] }));
      const starts = [0, 650, 1100, 1380, 1700];
      const iniIdx = shown <= 1 ? 0 : shown <= 3 ? 1 : 2, INI = [['Prepare', 0], [s.sport === 'tenis' ? 'Bata' : 'Toque', 1100], ['Termine', 1700]];
      const phases = ath ? PH.map((q, i) => ({ n: q.n, name: q.name, on: i === shown ? 'true' : 'false', pick: () => this.setState({ playing: false, t: starts[i] + 1 }) }))
        : INI.map(([name, st], i) => ({ n: (i + 1) + '.', name, on: i === iniIdx ? 'true' : 'false', pick: () => this.setState({ playing: false, t: st + 1 }) }));
      const ph = ath ? { head: 'Fase ' + PH[shown].n + ' · ' + PH[shown].name, cue: PH[shown].cue, metric: PH[shown].metric, chain: PH[shown].chain } : { head: 'Passo ' + (iniIdx + 1) + ' · ' + INI[iniIdx][0], cue: cur.ini[iniIdx], metric: '', chain: '' };
      const hitInfo = ath ? [{ k: 'Ponto de contato', v: cur.info.where }, { k: 'Superfície', v: cur.info.surf }, { k: 'Direção', v: cur.info.dir }, { k: 'Momento', v: cur.info.time }] : [{ k: 'Onde', v: cur.info.where }, { k: 'Como', v: cur.info.surf }, { k: 'Quando', v: cur.info.time }];
      const spd = s.speed ?? (ath ? 1 : 0.5), B = BALL[s.sport];
      return {
        sport: s.sport, cur, fig, racket, hotSegs, trail, handTrail, ghost: !ath, athlete: ath,
        ball: { x: f(k.bx), y: f(k.by), r: B.r }, ballC: B.c, net: cur.net, flash: seg === 3 && u < 0.35,
        aria: cur.name + '. ' + ph.head + ': ' + ph.cue,
        ph, phases, phCount: ath ? 5 : 3, cueSize: ath ? '17px' : '20px', hitInfo,
        chainBars: cur.chain.map(([kk, l, w, col]) => ({ k: kk, l: l + '%', w: w + '%', c: col })),
        levels: [['ini', 'Iniciante'], ['atl', 'Atleta']].map(([id, label]) => ({ label, ...segBtn(s.level === id), pick: () => this.setState({ level: id, speed: null }) })),
        views: [],
        techs: Object.entries(T).map(([id, t]) => ({ short: t.short, spinColor: '#2F54EB', on: s.tech === id ? 'true' : 'false', pick: () => this.setState({ tech: id, t: 0, playing: true }) })),
        speeds: [[0.25, '0,25×'], [0.5, '0,5×'], [1, '1×']].map(([v, label]) => ({ label, on: spd === v ? 'true' : 'false', pick: () => this.setState({ speed: v }) })),
        speedNote: ath ? 'modo atleta' : 'modo iniciante',
        togglePlay: () => this.setState({ playing: !s.playing }), playLabel: s.playing ? 'Pausar' : 'Reproduzir', playIcon: s.playing ? 'M7 5h3v14H7zM14 5h3v14h-3z' : 'M7 4v16l13-8z',
        gameRoute: 'quadra'
      };
    }
  }
  A.Move = MoveX;

  A.moveSVG = (v) => {
    const font = "font-family=\"'Helvetica Neue', Helvetica, Arial, sans-serif\"";
    const volei = v.sport === 'volei', nx = v.net, top = volei ? 86 : 247;
    const net = `<line x1="${nx}" y1="${top - 6}" x2="${nx}" y2="${GROUND + 12}" stroke="#D2D2D7" stroke-width="4"/>` +
      (volei ? `<rect x="${nx - 3}" y="${top}" width="6" height="80" fill="url(#mesh)" opacity=".9"/><rect x="${nx - 4}" y="${top}" width="8" height="6" fill="#F5F5F7" stroke="#C7C7CC"/>` : `<rect x="${nx - 3}" y="${top}" width="6" height="${GROUND - top + 10}" fill="url(#mesh)" opacity=".9"/><rect x="${nx - 4}" y="${top - 2}" width="8" height="6" fill="#fff" stroke="#C7C7CC"/>`);
    const r = v.racket;
    return `<svg width="390" height="380" viewBox="0 0 390 380" role="img" aria-label="${v.aria}">
      <defs>
        <linearGradient id="mBody" x1="0" y1="130" x2="0" y2="360" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#3D5BFF"/><stop offset=".45" stop-color="#6A2CFF"/><stop offset="1" stop-color="#2F54EB"/></linearGradient>
        <filter id="mHot" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="6"/></filter>
        <radialGradient id="mBall" cx=".36" cy=".38" r=".7"><stop offset="0" stop-color="${v.ballC[0]}"/><stop offset=".38" stop-color="${v.ballC[1]}"/><stop offset=".72" stop-color="${v.ballC[2]}"/><stop offset="1" stop-color="${v.ballC[3]}"/></radialGradient>
        <pattern id="mesh" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0H6M0 0V6" stroke="#B9B9C0" stroke-width=".8"/></pattern>
        <filter id="mGrain" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="5" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.4 0 0 0 -0.55" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in" result="s"/><feComponentTransfer in="SourceGraphic" result="o"><feFuncA type="linear" slope=".6"/></feComponentTransfer><feMerge><feMergeNode in="o"/><feMergeNode in="s"/></feMerge></filter>
      </defs>
      <rect x="0" y="${GROUND + 6}" width="390" height="40" fill="${volei ? '#F4EFE8' : '#EAF0FF'}"/>
      <line x1="10" y1="${GROUND + 6}" x2="380" y2="${GROUND + 6}" stroke="#E2E2E6" stroke-width="2"/>
      ${net}
      <text x="${nx > 330 ? nx - 8 : nx + 8}" y="${top + 14}" text-anchor="${nx > 330 ? 'end' : 'start'}" ${font} font-size="9" font-weight="700" letter-spacing="1" fill="#AEAEB2">REDE</text>
      <path d="${v.trail}" fill="none" stroke="#FF6B5E" stroke-width="1.5" stroke-dasharray="2 6" stroke-linecap="round" opacity=".5"/>
      ${v.ghost ? `<path d="${v.handTrail}" fill="none" stroke="#2F54EB" stroke-width="2" stroke-dasharray="1 5" stroke-linecap="round" opacity=".45"/>` : ''}
      <g fill="none" stroke="#8FA6FF" stroke-linecap="round" stroke-linejoin="round" opacity=".35" filter="url(#mHot)"><path d="${v.fig.back}" stroke-width="22"/><path d="${v.fig.front}" stroke-width="22"/><path d="${v.fig.torso}" fill="#8FA6FF" stroke-width="14"/><path d="${v.fig.upper}" stroke-width="18"/><path d="${v.fig.fore}" stroke-width="16"/></g>
      <g fill="none" stroke="#B9C7FF" stroke-linecap="round" stroke-linejoin="round"><path d="${v.fig.back}" stroke-width="14"/><path d="${v.fig.footB}" stroke-width="8"/><circle cx="${v.fig.kbx}" cy="${v.fig.kby}" r="7" fill="#B9C7FF" stroke="none"/><path d="${v.fig.free}" stroke-width="9"/></g>
      <g fill="none" stroke="url(#mBody)" stroke-linecap="round" stroke-linejoin="round">
        <path d="${v.fig.torso}" fill="url(#mBody)" stroke-width="6"/><circle cx="${v.fig.hipx}" cy="${v.fig.hipy}" r="12" fill="url(#mBody)" stroke="none"/><circle cx="${v.fig.hx}" cy="${v.fig.hy}" r="13" fill="url(#mBody)" stroke="none"/>
        <path d="${v.fig.front}" stroke-width="15"/><path d="${v.fig.footF}" stroke-width="8"/><circle cx="${v.fig.kfx}" cy="${v.fig.kfy}" r="7.5" fill="#4B45F0" stroke="none"/>
        <path d="${v.fig.upper}" stroke-width="11"/><path d="${v.fig.fore}" stroke-width="9"/><circle cx="${v.fig.ex}" cy="${v.fig.ey}" r="5.5" fill="#4B45F0" stroke="none"/><circle cx="${v.fig.wx}" cy="${v.fig.wy}" r="5" fill="#4B45F0" stroke="none"/>
      </g>
      <g fill="none" stroke-linecap="round" stroke-linejoin="round">${v.hotSegs.map((h) => `<path d="${h.d}" stroke="#FF4FA3" stroke-width="${h.hw}" opacity=".35" filter="url(#mHot)"/><path d="${h.d}" stroke="#FF4FA3" stroke-width="5" opacity=".9"/>`).join('')}</g>
      ${r ? `${r.both ? `<line x1="${r.x2}" y1="${r.y2}" x2="${r.x1}" y2="${r.y1}" stroke="#B9C7FF" stroke-width="5" stroke-linecap="round"/>` : ''}<line x1="${r.x1}" y1="${r.y1}" x2="${r.hx}" y2="${r.hy}" stroke="#1D1D1F" stroke-width="4" stroke-linecap="round"/><ellipse cx="${r.cx}" cy="${r.cy}" rx="9" ry="17" fill="rgba(255,255,255,.55)" stroke="#2F54EB" stroke-width="3" transform="${r.tr}"/>` : ''}
      ${v.flash ? `<circle cx="${v.ball.x}" cy="${v.ball.y}" r="${v.ball.r + 10}" fill="none" stroke="#FF4FA3" stroke-width="3" opacity=".7"/>` : ''}
      <circle cx="${v.ball.x}" cy="${v.ball.y}" r="${v.ball.r}" fill="url(#mBall)" filter="url(#mGrain)"/>
      <text x="16" y="370" ${font} font-size="9" font-weight="700" letter-spacing="1" fill="#AEAEB2">VISTA LATERAL · DESTRO · REDE FORA DE ESCALA</text>
    </svg>`;
  };

  // ---------- situações de jogo em quadra (vista de cima) ----------
  // quadra: você embaixo, adversário em cima
  const CT = { tenis: { x0: 121, x1: 269, y0: 46, y1: 474, net: 260 }, volei: { x0: 87, x1: 303, y0: 44, y1: 476, net: 260 } };
  const V6 = { you: [[270, 440], [195, 450], [120, 440], [120, 300], [195, 296], [270, 300]], opp: [[120, 80], [195, 70], [270, 80], [270, 220], [195, 224], [120, 220]] }; // zonas 1..6
  const SH = (by, who, stroke, place, why, cue, to, arc, spin, move) => ({ by, who, stroke, place, why, cue, to, arc, spin, move: move || {} });
  const SCEN = {
    tenis: {
      a: { label: 'Saque aberto + 1-2', title: 'Saque aberto e bola no espaço', intro: 'O padrão mais usado no circuito: abrir a quadra com o saque e atacar o lado vazio na bola seguinte.',
        base: { you: [[205, 482]], opp: [[160, 30]] },
        shots: [
          SH('you', 0, 'Saque aberto com efeito', 'no canto da caixa', 'O saque com efeito lateral puxa o rival para fora da quadra.', 'Lance a bola um pouco mais à direita para gerar o efeito.', [132, 150], 40, 'side', { opp: { 0: [98, 160] }, you: { 0: [200, 440] } }),
          SH('opp', 0, 'Devolução cruzada', 'no meio da quadra', 'Esticado, ele só consegue devolver para o meio.', '', [190, 380], 30, 'top', { opp: { 0: [118, 120] } }),
          SH('you', 0, 'Forehand na paralela', 'no lado vazio', 'A quadra do lado dele está toda aberta: você só precisa colocar a bola.', 'Não force a potência: o espaço vazio já é o ponto.', [250, 120], 40, 'top', { opp: { 0: [200, 100] }, you: { 0: [195, 420] } })
        ] },
      b: { label: 'Devolução no pé', title: 'Devolução bloqueada no pé do sacador', intro: 'Contra um saque forte, encurte o movimento e devolva baixo e no centro.',
        base: { you: [[180, 488]], opp: [[230, 30]] },
        shots: [
          SH('opp', 0, 'Saque forte no T', 'no meio', 'O saque reto e rápido tira o seu tempo.', '', [194, 378], 26, 'flat', { you: { 0: [196, 476] }, opp: { 0: [200, 70] } }),
          SH('you', 0, 'Devolução bloqueada', 'no pé dele', 'Movimento curto, como um voleio: a força do saque faz o resto.', 'Raquete à frente, só bloqueie. Mire o centro da quadra dele.', [200, 110], 26, 'top', { opp: { 0: [200, 96] } }),
          SH('opp', 0, 'Bola defensiva curta', 'no meio', 'Com a bola no pé, ele não consegue atacar.', '', [190, 330], 34, 'top', { you: { 0: [190, 400] } }),
          SH('you', 0, 'Forehand de ataque', 'no canto', 'Agora você ataca a bola curta.', 'Entre na quadra e bata cedo.', [124, 90], 40, 'top', { opp: { 0: [150, 92] } })
        ] },
      c: { label: 'Aproximação + voleio', title: 'Bola curta, aproximação e voleio', intro: 'Quando a bola fica curta, aproveite para ir à rede e fechar o ponto.',
        base: { you: [[200, 470]], opp: [[195, 34]] },
        shots: [
          SH('opp', 0, 'Bola curta', 'perto da linha de saque', 'A bola dele não teve profundidade.', '', [190, 360], 34, 'top', { you: { 0: [196, 380] } }),
          SH('you', 0, 'Aproximação na paralela', 'fundo, no backhand dele', 'Bata e continue andando para a rede.', 'Faça o slice ou o drive na paralela e siga a bola.', [128, 70], 36, 'back', { you: { 0: [170, 300] }, opp: { 0: [132, 52] } }),
          SH('opp', 0, 'Passada cruzada', 'à sua esquerda', 'Ele tenta passar você.', '', [230, 300], 18, 'top', { you: { 0: [212, 292] } }),
          SH('you', 0, 'Voleio cruzado curto', 'longe dele', 'Na rede, você só precisa de ângulo.', 'Bloqueie à frente do corpo, sem movimento de fundo.', [262, 190], 14, 'back', {})
        ] }
    },
    volei: {
      a: { label: 'Recepção → ataque', title: 'Side-out: recepção, levantamento e ataque', intro: 'O ciclo mais importante do vôlei: virar a bola depois do saque do adversário.',
        base: { you: V6.you.map((p) => p.slice()), opp: V6.opp.map((p) => p.slice()) },
        shots: [
          SH('opp', 0, 'Saque flutuante', 'na zona 5', 'O sacador mira entre dois passadores.', '', [126, 420], 50, 'flat', { you: { 2: [130, 420] } }),
          SH('you', 2, 'Recepção (manchete)', 'na zona 2/3', 'O passe precisa chegar a ~1 m da rede, entre as zonas 2 e 3.', 'Plataforma pronta antes da bola, ombros virados para o levantador.', [238, 276], 60, 'flat', { you: { 1: [240, 282] } }),
          SH('you', 1, 'Levantamento (toque)', 'para a ponta (zona 4)', 'Bola alta na ponta dá tempo para o atacante.', 'Fique embaixo da bola antes dela chegar.', [116, 276], 70, 'flat', { you: { 3: [118, 288] } }),
          SH('you', 3, 'Ataque na diagonal', 'na zona 1 deles', 'A diagonal é o caminho mais longo: mais espaço para a bola cair.', 'Olhe o bloqueio na última passada e bata por cima ou ao lado dele.', [262, 92], 22, 'top', { opp: { 3: [250, 240], 4: [214, 240] } })
        ] },
      b: { label: 'Bloqueio + contra-ataque', title: 'Bloqueio duplo, defesa e contra-ataque', intro: 'Quando o adversário ataca, bloqueio e defesa trabalham juntos para virar o ponto.',
        base: { you: V6.you.map((p) => p.slice()), opp: V6.opp.map((p) => p.slice()) },
        shots: [
          SH('opp', 5, 'Ataque da ponta deles', 'na sua diagonal', 'O atacante bate forte na diagonal.', '', [212, 270], 18, 'top', { you: { 5: [246, 266], 4: [216, 266], 0: [262, 420] } }),
          SH('you', 4, 'Bloqueio amortece', 'a bola sobe na sua quadra', 'O bloqueio não precisa fazer o ponto: amortecer já ajuda a defesa.', 'Mãos rentes à rede, dedos abertos.', [230, 400], 50, 'flat', { you: { 0: [236, 408] } }),
          SH('you', 0, 'Defesa', 'para o levantador', 'A defesa manda alto para o meio da quadra.', 'Base baixa e plataforma parada.', [210, 300], 70, 'flat', { you: { 1: [214, 306] } }),
          SH('you', 1, 'Levantamento', 'para a saída (zona 2)', 'O contra-ataque vai para quem não bloqueou.', '', [268, 280], 60, 'flat', { you: { 5: [266, 292] } }),
          SH('you', 5, 'Contra-ataque na paralela', 'zona 5 deles', 'O bloqueio deles ainda está se recompondo.', 'Bata na paralela, longe do meio.', [116, 96], 22, 'top', {})
        ] },
      c: { label: 'Saque tático', title: 'Saque tático na zona 1 + bola de graça', intro: 'Saque difícil = passe ruim = ataque fácil para você.',
        base: { you: V6.you.map((p) => p.slice()), opp: V6.opp.map((p) => p.slice()) },
        shots: [
          SH('you', 0, 'Saque viagem na zona 1', 'entre passadores', 'Mire a costura entre dois passadores: nenhum dos dois assume.', 'Lance a bola à frente e ataque o saque com o salto.', [250, 96], 46, 'top', { opp: { 0: [104, 104], 2: [236, 92] } }),
          SH('opp', 2, 'Passe ruim', 'para fora da rede', 'O passe sai longe do levantador deles.', '', [234, 190], 60, 'flat', { opp: { 1: [230, 200] } }),
          SH('opp', 1, 'Bola de graça', 'para o seu fundo', 'Sem levantamento bom, eles só devolvem.', '', [196, 410], 70, 'flat', { you: { 1: [196, 400] } }),
          SH('you', 1, 'Passe perfeito', 'na zona 2/3', 'Bola de graça é obrigação de passe perfeito.', '', [232, 280], 60, 'flat', { you: { 4: [230, 286] } }),
          SH('you', 4, 'Ataque de meio (bola rápida)', 'no buraco do bloqueio', 'O meio de rede ataca antes do bloqueio se formar.', 'Salte quando o levantador tocar na bola.', [180, 150], 14, 'top', {})
        ] }
    }
  };
  A.SCEN = SCEN;
  const SPIN = { top: '#0A84FF', back: '#FF3B30', side: '#FF9F0A', flat: '#8E8E93' };
  const STEP = 1500;

  class QuadraX {
    state = { sport: 'tenis', sc: 'a', t: 0, playing: true, speed: 0.6 };
    componentDidMount() { let last = performance.now(); const tick = (now) => { const dt = Math.max(0, Math.min(100, now - last)); last = now; if (this.state.playing) this.setState({ t: this.state.t + dt * this.state.speed }); this.raf = requestAnimationFrame(tick); }; this.raf = requestAnimationFrame(tick); }
    componentWillUnmount() { cancelAnimationFrame(this.raf); }
    renderVals() {
      const s = this.state, S = SCEN[s.sport], sc = S[s.sc] || S.a, n = sc.shots.length;
      const total = (n + 1) * STEP, tt = s.t % total, idx = Math.min(n - 1, Math.floor(tt / STEP)), u = tt >= n * STEP ? 1 : (tt - idx * STEP) / STEP;
      const pos = (side, uptoIdx) => { const P = sc.base[side].map((p) => p.slice()); for (let i = 0; i < uptoIdx; i++) Object.entries(sc.shots[i].move[side] || {}).forEach(([j, p]) => { P[j] = p.slice(); }); return P; };
      const ease = (x) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, x));
      const sides = {};
      ['you', 'opp'].forEach((side) => { const A0 = pos(side, idx), B0 = pos(side, idx + 1), e = ease(u); sides[side] = A0.map((p, i) => [p[0] + (B0[i][0] - p[0]) * e, p[1] + (B0[i][1] - p[1]) * e]); });
      const shot = sc.shots[idx];
      const fromP = (i) => { const sh = sc.shots[i]; return pos(sh.by, i)[sh.who]; };
      const curve = (a, b, arc) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; return [mx - arc * 0.35, my - arc * 0.15]; };
      const pathOf = (i) => { const a = fromP(i), b = sc.shots[i].to, c = curve(a, b, sc.shots[i].arc); return `M${f(a[0])} ${f(a[1])} Q${f(c[0])} ${f(c[1])} ${f(b[0])} ${f(b[1])}`; };
      const a = fromP(idx), b = shot.to, c = curve(a, b, shot.arc), v = Math.min(1, u * 1.15);
      const bx = (1 - v) * (1 - v) * a[0] + 2 * (1 - v) * v * c[0] + v * v * b[0], by = (1 - v) * (1 - v) * a[1] + 2 * (1 - v) * v * c[1] + v * v * b[1];
      const h = Math.sin(Math.PI * v) * shot.arc;
      const mk = (side) => sides[side].map((p, i) => ({ x: f(p[0]), y: f(p[1]), n: s.sport === 'volei' ? String(i + 1) : '', hot: shot.by === side && shot.who === i && u < 0.3, c: side === 'you' ? 'url(#qYou)' : '#FF8A7A' }));
      const ct = CT[s.sport];
      return {
        sport: s.sport, sc, ct, aria: sc.title + '. Jogada ' + (idx + 1) + ': ' + shot.stroke,
        you: mk('you'), opp: mk('opp'),
        past: sc.shots.slice(0, idx).map((x, i) => ({ d: pathOf(i), c: SPIN[x.spin] })),
        cur: { d: pathOf(idx), c: SPIN[shot.spin] }, ball: { x: f(bx), y: f(by - h * 0.25), sx: f(bx), sy: f(by + 4), r: f((s.sport === 'volei' ? 7 : 5) + h * 0.03), so: (0.25 - h * 0.002).toFixed(2) },
        bounce: s.sport === 'tenis' && v >= 1 ? { x: f(b[0]), y: f(b[1]) } : null,
        shots: sc.shots.map((x, i) => ({ n: '0' + (i + 1), stroke: x.stroke, who: x.by === 'you' ? 'Você' + (s.sport === 'volei' ? ' · ' + (x.who + 1) : '') : 'Adversário', place: x.place, spin: SPIN[x.spin], on: i === idx ? 'true' : 'false', numC: x.by === 'you' ? '#2F54EB' : '#C4291C', pick: () => this.setState({ t: i * STEP + 1, playing: false }) })),
        det: { n: '0' + (idx + 1), who: shot.by === 'you' ? 'você' : 'adversário', whoC: shot.by === 'you' ? '#2F54EB' : '#C4291C', stroke: shot.stroke, why: shot.why, cue: shot.cue },
        scenarios: Object.entries(S).map(([id, x]) => ({ label: x.label, ...segBtn(s.sc === id), pick: () => this.setState({ sc: id, t: 0, playing: true }) })),
        speeds: [[0.3, 'Lento'], [0.6, 'Normal'], [1, 'Rápido']].map(([val, label]) => ({ label, ...segBtn(s.speed === val), pick: () => this.setState({ speed: val, playing: true }) })),
        togglePlay: () => this.setState({ playing: !s.playing }), playLabel: s.playing ? 'Pausar' : 'Reproduzir', playIcon: s.playing ? 'M7 5h3v14H7zM14 5h3v14h-3z' : 'M7 4v16l13-8z'
      };
    }
  }
  A.Quadra = QuadraX;

  A.quadraSVG = (v) => {
    const c = v.ct, font = "font-family=\"'Helvetica Neue', Helvetica, Arial, sans-serif\"", ten = v.sport === 'tenis';
    const court = ten
      ? `<rect x="96" y="${c.y0}" width="197" height="${c.y1 - c.y0}" fill="#DDE6FF"/><rect x="${c.x0}" y="${c.y0}" width="${c.x1 - c.x0}" height="${c.y1 - c.y0}" fill="#C9D6FF"/>
         <g stroke="#fff" stroke-width="2" fill="none"><rect x="96" y="${c.y0}" width="197" height="${c.y1 - c.y0}"/><line x1="${c.x0}" y1="${c.y0}" x2="${c.x0}" y2="${c.y1}"/><line x1="${c.x1}" y1="${c.y0}" x2="${c.x1}" y2="${c.y1}"/><line x1="${c.x0}" y1="145" x2="${c.x1}" y2="145"/><line x1="${c.x0}" y1="375" x2="${c.x1}" y2="375"/><line x1="195" y1="145" x2="195" y2="375"/></g>`
      : `<rect x="${c.x0}" y="${c.y0}" width="${c.x1 - c.x0}" height="${c.y1 - c.y0}" fill="#F4E3CF"/><rect x="${c.x0}" y="188" width="${c.x1 - c.x0}" height="144" fill="#EDD3B4"/>
         <g stroke="#fff" stroke-width="2" fill="none"><rect x="${c.x0}" y="${c.y0}" width="${c.x1 - c.x0}" height="${c.y1 - c.y0}"/><line x1="${c.x0}" y1="188" x2="${c.x1}" y2="188"/><line x1="${c.x0}" y1="332" x2="${c.x1}" y2="332"/></g>`;
    const pl = (p) => `<g>${p.hot ? `<circle cx="${p.x}" cy="${p.y}" r="17" fill="none" stroke="#FF4FA3" stroke-width="3" opacity=".8"/>` : ''}<circle cx="${p.x}" cy="${p.y}" r="${ten ? 11 : 10}" fill="${p.c}"/>${p.n ? `<text x="${p.x}" y="${(+p.y + 3.5).toFixed(1)}" text-anchor="middle" ${font} font-size="9.5" font-weight="700" fill="#fff">${p.n}</text>` : ''}</g>`;
    return `<svg width="390" height="520" viewBox="0 0 390 520" role="img" aria-label="${v.aria}">
      <defs><linearGradient id="qYou" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3D5BFF"/><stop offset="1" stop-color="#6A2CFF"/></linearGradient></defs>
      ${court}
      <line x1="${ten ? 86 : c.x0 - 10}" y1="${c.net}" x2="${ten ? 304 : c.x1 + 10}" y2="${c.net}" stroke="#1D1D1F" stroke-width="3"/>
      <text x="${ten ? 306 : c.x1 + 12}" y="${c.net + 4}" ${font} font-size="9" font-weight="700" letter-spacing="1" fill="#8E8E93">REDE</text>
      <text x="195" y="${c.y1 + 30}" text-anchor="middle" ${font} font-size="9" font-weight="700" letter-spacing="1" fill="#2F54EB">VOCÊ${ten ? '' : ' · SUA EQUIPE'}</text>
      <text x="195" y="${c.y0 - 14}" text-anchor="middle" ${font} font-size="9" font-weight="700" letter-spacing="1" fill="#C4291C">ADVERSÁRIO</text>
      ${v.past.map((p) => `<path d="${p.d}" fill="none" stroke="${p.c}" stroke-width="1.5" stroke-dasharray="2 5" opacity=".45"/>`).join('')}
      <path d="${v.cur.d}" fill="none" stroke="${v.cur.c}" stroke-width="2.2" stroke-dasharray="4 5" opacity=".8"/>
      ${v.bounce ? `<circle cx="${v.bounce.x}" cy="${v.bounce.y}" r="7" fill="none" stroke="#FF4FA3" stroke-width="2"/>` : ''}
      ${v.opp.map(pl).join('')}${v.you.map(pl).join('')}
      <ellipse cx="${v.ball.sx}" cy="${v.ball.sy}" rx="6" ry="3" fill="#000" opacity="${v.ball.so}"/>
      <circle cx="${v.ball.x}" cy="${v.ball.y}" r="${v.ball.r}" fill="${ten ? '#E2F53F' : '#FFD23F'}" stroke="${ten ? '#8FA315' : '#2F54EB'}" stroke-width="1.5"/>
    </svg>`;
  };
})(window.PA);

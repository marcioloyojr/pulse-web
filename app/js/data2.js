// Pulse — dados ampliados: exercícios, como fazer, vôlei e tênis, carga por esporte
(function (D) {
  // ---------- mais exercícios ----------
  [
    ['supino_decl', 'Supino declinado', 'peito', ['triceps'], 'empurrar-h', 1, 0, 0],
    ['mergulho', 'Mergulho nas paralelas', 'triceps', ['peito', 'ombros'], 'empurrar-v', 1, 0, 1],
    ['arnold', 'Desenvolvimento Arnold', 'ombros', ['triceps'], 'empurrar-v', 1, 0, 0],
    ['elev_frontal', 'Elevação frontal', 'ombros', [], 'isolado-ombro', 0, 0, 0],
    ['crucifixo_inv', 'Crucifixo inverso', 'ombros', ['trapezio'], 'puxar-h', 0, 0, 0],
    ['remada_uni', 'Remada unilateral com halter', 'dorsais', ['biceps'], 'puxar-h', 1, 0, 0],
    ['remada_cav', 'Remada cavalinho', 'dorsais', ['biceps', 'trapezio'], 'puxar-h', 1, 1, 0],
    ['pullover', 'Pullover na polia', 'dorsais', [], 'puxar-v', 0, 0, 0],
    ['rosca_scott', 'Rosca Scott', 'biceps', [], 'isolado-biceps', 0, 0, 0],
    ['rosca_punho', 'Rosca de punho', 'antebraco', [], 'isolado-antebraco', 0, 0, 0],
    ['triceps_frances', 'Tríceps francês', 'triceps', [], 'isolado-triceps', 0, 0, 0],
    ['hack', 'Agachamento hack', 'quadriceps', ['gluteos'], 'agachar', 1, 0, 0],
    ['bulgaro', 'Agachamento búlgaro', 'quadriceps', ['gluteos', 'posteriores'], 'agachar-uni', 1, 0, 0],
    ['sumo', 'Agachamento sumô', 'gluteos', ['quadriceps', 'posteriores'], 'agachar', 1, 1, 0],
    ['abdutora', 'Cadeira abdutora', 'gluteos', [], 'isolado-gluteo', 0, 0, 0],
    ['flexora_pe', 'Flexora em pé', 'posteriores', [], 'isolado-post', 0, 0, 0],
    ['pant_sentado', 'Panturrilha sentado', 'panturrilha', [], 'isolado-pant', 0, 0, 0],
    ['elev_pernas', 'Elevação de pernas', 'abdomen', [], 'core', 0, 0, 1],
    ['prancha_lat', 'Prancha lateral', 'abdomen', [], 'core', 0, 0, 1],
    ['roda', 'Roda abdominal', 'abdomen', ['dorsais'], 'core', 0, 0, 1],
    ['fazendeiro', 'Caminhada do fazendeiro', 'antebraco', ['trapezio', 'abdomen'], 'carregar', 1, 1, 0],
    ['kettlebell', 'Swing com kettlebell', 'gluteos', ['posteriores', 'lombar'], 'quadril', 1, 0, 0]
  ].forEach(([id, name, prim, sec, pattern, comp, spine, bw]) => { D.EX[id] = { id, name, prim, sec, pattern, comp: !!comp, spine: !!spine, bw: !!bw }; });

  // ---------- como fazer: [posição, execução, erro comum] em 2ª pessoa ----------
  D.HOW = {
    supino: ['Deite com os olhos sob a barra, escápulas juntas e pés firmes no chão.', 'Desça a barra até a linha do mamilo com os cotovelos a ~45° do tronco e empurre de volta.', 'Abrir os cotovelos a 90° sobrecarrega o ombro.'],
    supino_incl: ['Banco a 30°, halteres na altura do peito.', 'Empurre para cima e um pouco para dentro, sem bater os halteres.', 'Inclinação alta demais vira exercício de ombro.'],
    supino_maq: ['Ajuste o banco para a pegada ficar na altura do meio do peito.', 'Empurre sem travar os cotovelos e volte devagar.', 'Tirar as costas do encosto para empurrar mais.'],
    supino_decl: ['Prenda os pés e deite com a cabeça mais baixa.', 'Desça a barra até a parte de baixo do peito e empurre.', 'Descer rápido demais e quicar no peito.'],
    crucifixo: ['Deite com os halteres acima do peito, cotovelos levemente dobrados.', 'Abra os braços em arco até sentir o peito alongar e feche no mesmo arco.', 'Descer demais e forçar o ombro.'],
    crossover: ['Fique no centro do cross com um pé à frente.', 'Traga as mãos para a frente e para baixo, como num abraço.', 'Dobrar e esticar o cotovelo, virando um supino.'],
    flexao: ['Mãos um pouco mais abertas que os ombros, corpo reto da cabeça ao calcanhar.', 'Desça até o peito quase tocar o chão e empurre.', 'Deixar o quadril cair.'],
    mergulho: ['Apoie nas paralelas com os braços estendidos.', 'Desça até o cotovelo fazer ~90° e suba. Tronco mais reto = mais tríceps.', 'Descer demais e forçar a frente do ombro.'],
    desenv: ['Sentado, halteres na altura das orelhas.', 'Empurre para cima até quase encostar um no outro.', 'Arquear a lombar para empurrar.'],
    arnold: ['Comece com as palmas viradas para você na altura do queixo.', 'Gire as palmas para a frente enquanto empurra para cima.', 'Fazer rápido e perder o controle na descida.'],
    elev_lat: ['Em pé, halteres ao lado do corpo, tronco levemente à frente.', 'Suba os braços até a altura dos ombros, conduzindo pelos cotovelos.', 'Balançar o corpo para subir o peso.'],
    elev_frontal: ['Halteres à frente das coxas.', 'Suba até a altura dos olhos e desça devagar.', 'Jogar o tronco para trás.'],
    crucifixo_inv: ['Incline o tronco à frente com as costas retas.', 'Abra os braços para os lados, apertando atrás dos ombros.', 'Usar peso demais e encolher os ombros.'],
    remada: ['Tronco inclinado ~45°, costas retas, barra pendurada.', 'Puxe a barra até o umbigo, levando os cotovelos para trás.', 'Arredondar a lombar.'],
    remada_baixa: ['Sentado, pés apoiados, tronco ereto.', 'Puxe o triângulo até o abdômen apertando as escápulas.', 'Balançar o tronco para trás.'],
    remada_uni: ['Apoie joelho e mão no banco, costas retas.', 'Puxe o halter em direção ao quadril.', 'Girar o tronco para subir o peso.'],
    remada_cav: ['Pés firmes, tronco inclinado, peito aberto.', 'Puxe a barra até o peito sem mexer o tronco.', 'Usar a lombar para levantar.'],
    puxada: ['Sentado, pegada um pouco mais aberta que os ombros.', 'Puxe a barra até a parte de cima do peito, levando os cotovelos para baixo.', 'Puxar atrás da nuca ou jogar o corpo para trás.'],
    pullover: ['Na polia alta, braços quase estendidos.', 'Leve a barra em arco até as coxas.', 'Dobrar demais os cotovelos.'],
    barra: ['Pendure com a pegada na largura dos ombros.', 'Suba até o queixo passar a barra e desça controlando.', 'Balançar as pernas para subir.'],
    face_pull: ['Corda na altura do rosto.', 'Puxe em direção à testa abrindo as mãos para os lados.', 'Puxar para o pescoço com os ombros encolhidos.'],
    rosca: ['Em pé, cotovelos colados ao corpo.', 'Suba a barra sem mover os cotovelos e desça devagar.', 'Balançar o tronco.'],
    rosca_martelo: ['Halteres com as palmas viradas para dentro.', 'Suba sem girar o punho.', 'Levar o cotovelo para a frente.'],
    rosca_scott: ['Braços apoiados no banco Scott.', 'Suba até ~90° e desça quase até estender.', 'Esticar de vez no fim e machucar o cotovelo.'],
    rosca_punho: ['Antebraços apoiados na coxa, palmas para cima.', 'Flexione só os punhos.', 'Usar peso alto e perder a amplitude.'],
    triceps_corda: ['Cotovelos colados ao corpo.', 'Estenda até embaixo abrindo a corda.', 'Mover os ombros junto.'],
    triceps_testa: ['Deitado, barra acima da testa.', 'Dobre só os cotovelos, levando a barra em direção à testa, e estenda.', 'Abrir os cotovelos.'],
    triceps_frances: ['Halter atrás da cabeça, cotovelos apontando para cima.', 'Estenda os braços para cima.', 'Abrir os cotovelos para os lados.'],
    agachamento: ['Barra apoiada no trapézio, pés na largura dos ombros.', 'Desça empurrando o quadril para trás até as coxas ficarem paralelas ao chão e suba.', 'Joelhos caindo para dentro.'],
    leg_press: ['Pés no meio da plataforma na largura do quadril.', 'Desça até ~90° de joelho e empurre.', 'Tirar o quadril do banco no fim da descida.'],
    hack: ['Costas no encosto, pés um pouco à frente.', 'Desça controlando e suba sem travar os joelhos.', 'Subir na ponta dos pés.'],
    afundo: ['Passo longo à frente, tronco ereto.', 'Desça até o joelho de trás quase tocar o chão.', 'Joelho da frente passando muito dos dedos.'],
    bulgaro: ['Pé de trás apoiado no banco.', 'Desça na vertical e suba empurrando o calcanhar da frente.', 'Pé da frente perto demais do banco.'],
    sumo: ['Pés bem afastados, pontas viradas para fora.', 'Desça com o tronco ereto, joelhos na direção dos pés.', 'Joelhos fechando na subida.'],
    extensora: ['Encosto ajustado para o joelho alinhar com o eixo.', 'Estenda as pernas e segure 1 s em cima.', 'Descer rápido demais.'],
    terra: ['Barra sobre o meio do pé, costas retas, peito aberto.', 'Empurre o chão e estenda quadril e joelhos juntos, barra rente às pernas.', 'Arredondar a lombar.'],
    stiff: ['Joelhos levemente dobrados, barra nas coxas.', 'Leve o quadril para trás descendo a barra rente às pernas até sentir alongar atrás.', 'Dobrar os joelhos e virar agachamento.'],
    flexora: ['Joelho alinhado com o eixo da máquina.', 'Flexione até o fim e volte devagar.', 'Tirar o quadril do banco.'],
    flexora_pe: ['Em pé, apoiado na máquina.', 'Flexione um joelho por vez até o fim.', 'Balançar o corpo.'],
    elev_pelvica: ['Costas no banco, barra sobre o quadril.', 'Suba o quadril até alinhar com o tronco e aperte os glúteos.', 'Arquear a lombar no topo.'],
    abdutora: ['Sentado, costas no encosto.', 'Abra as pernas e volte devagar.', 'Usar impulso.'],
    kettlebell: ['Pés afastados, kettlebell entre as pernas.', 'Leve o quadril para trás e projete com força até a altura do peito.', 'Levantar com os braços em vez do quadril.'],
    panturrilha: ['Ponta dos pés no degrau.', 'Suba o mais alto possível e desça alongando.', 'Movimento curto e rápido.'],
    pant_sentado: ['Joelhos sob o apoio.', 'Suba os calcanhares até o fim e desça devagar.', 'Quicar embaixo.'],
    prancha: ['Antebraços no chão, corpo reto.', 'Contraia abdômen e glúteos e segure.', 'Quadril alto ou caído.'],
    prancha_lat: ['Apoie um antebraço, corpo de lado e reto.', 'Segure com o quadril alto.', 'Deixar o quadril cair.'],
    abdominal: ['Deitado, joelhos dobrados.', 'Suba só as escápulas do chão enrolando o tronco.', 'Puxar o pescoço com as mãos.'],
    elev_pernas: ['Deitado ou pendurado.', 'Suba as pernas e desça sem tirar a lombar do chão.', 'Arquear a lombar.'],
    roda: ['Ajoelhado, mãos na roda.', 'Role à frente até onde mantiver a lombar neutra e volte.', 'Ir longe demais e afundar a lombar.'],
    fazendeiro: ['Um peso em cada mão, ombros para trás.', 'Caminhe com passos curtos e tronco firme.', 'Inclinar o corpo para um lado.'],
    encolhimento: ['Halteres ao lado do corpo.', 'Suba os ombros em direção às orelhas e segure 1 s.', 'Girar os ombros.']
  };

  // ---------- treinos por nível para vôlei e tênis ----------
  D.SDRILLS = {
    volei: [
      [['MAN', 'Manchete na parede', '3× 1 min · bola acima da cabeça'], ['TQ', 'Toque em dupla', '3× 50 toques sem deixar cair'], ['SQ', 'Saque por baixo', '30 saques · 20 dentro'], ['PÉS', 'Deslocamento lateral', '4× 30 s na base baixa']],
      [['REC', 'Recepção de saque', '3× 15 saques · bola no levantador'], ['SQ', 'Saque por cima', '40 saques · alvo nas zonas 1 e 5'], ['ATQ', 'Passada de ataque', '3× 10 · ritmo esquerda-direita-esquerda'], ['DEF', 'Defesa com rolamento', '3× 8 bolas']],
      [['ATQ', 'Ataque na diagonal e paralela', '3× 12 · leia o bloqueio'], ['BLQ', 'Bloqueio com deslocamento', '3× 10 · passo cruzado'], ['SQ', 'Saque flutuante', '50 saques · alvo no fundo'], ['JG', 'Coletivo 6×6', 'Rally de 3 toques obrigatórios']],
      [['SQ', 'Saque viagem', '40 saques · 70% dentro'], ['K1', 'Sistema de recepção', 'Recepção → levantamento → ataque · 20 bolas'], ['K2', 'Contra-ataque', 'Bloqueio → defesa → transição · 20 bolas'], ['JG', 'Sets começando em 20–20', '5 sets']]
    ],
    tenis: [
      [['FH', 'Forehand cruzado', '3× 20 bolas · altura acima da rede'], ['BH', 'Backhand cruzado', '3× 20 bolas'], ['SQ', 'Saque com movimento completo', '40 saques · 25 dentro'], ['PÉS', 'Split step', '3× 1 min · pule quando o rival bater']],
      [['FH', 'Forehand com topspin', '3× 25 · bola passa 1 m acima da rede'], ['VOL', 'Voleio de forehand e backhand', '3× 20 · passo à frente'], ['SQ', 'Saque nos cantos', '50 saques · alvo T e aberto'], ['DEV', 'Devolução de saque', '30 bolas · bloqueio curto']],
      [['PADR', 'Forehand inside-out', '3× 15 · saia do backhand'], ['SQ', 'Segundo saque com kick', '50 saques · 80% dentro'], ['TRANS', 'Aproximação + voleio', '3× 10 · bola curta → rede'], ['JG', 'Pontos começando na devolução', '2 sets curtos']],
      [['1-2', 'Saque + 1ª bola', '4 padrões · 10 min cada'], ['DEV', 'Devolução agressiva', 'Bola cedo, no pé do sacador · 40 bolas'], ['DEF', 'Defesa com slice', '3× 12 · recupere o centro'], ['JG', 'Tiebreaks', '6 tiebreaks de 7 pontos']]
    ]
  };

  // ---------- respostas prontas do chat quando o Claude não está disponível ----------
  D.SFALLBACK = {
    volei: [
      [/manchete|recep/, 'Na manchete, junte os braços bem estendidos e faça a plataforma antes da bola chegar. Quem dá a direção são as pernas e o ângulo dos ombros, não o balanço dos braços. Exercício: manchete na parede, 3× 1 min.'],
      [/toque|levant/, 'No toque, as mãos ficam acima da testa formando um triângulo. A bola deve tocar as pontas dos dedos, e quem empurra são pernas e braços juntos. Exercício: toque em dupla, 3× 50 sem deixar cair.'],
      [/saque/, 'Se o saque vai na rede, você está batendo na bola baixa demais ou com a mão por cima dela. Jogue a bola um pouco à frente do ombro do braço que bate e bata com a palma firme no centro dela.'],
      [/ataque|cortada|corta/, 'Para atacar melhor, acerte o ritmo da passada (destro: esquerda-direita-esquerda) e bata no ponto mais alto, à frente do ombro. Se a bola vai para fora, feche o punho por cima dela no contato.'],
      [/bloq/, 'No bloqueio, salte depois do atacante, não junto com o levantador. Passe as mãos por cima da rede e mantenha os polegares para cima, com os dedos bem abertos.']
    ],
    tenis: [
      [/rede/, 'Bola na rede costuma ser contato atrasado ou raquete fechada demais. Comece o movimento mais baixo que a bola e termine alto, acima do ombro. Mire 1 m acima da rede.'],
      [/fora|longa|passa/, 'Bola longa: falta topspin. Escove a bola de baixo para cima e termine o movimento por cima do ombro oposto.'],
      [/saque/, 'No saque, jogue a bola um pouco à frente e à direita (destro), estique o braço e bata no ponto mais alto. Se faltar potência, use a flexão das pernas antes de subir.'],
      [/backhand|revés/, 'No backhand, gire os ombros cedo, com a raquete preparada antes de a bola quicar. Bata à frente do corpo e transfira o peso para o pé da frente.'],
      [/voleio|rede/, 'No voleio o movimento é curto: bloqueie com a raquete à frente do corpo e dê um passo na direção da bola, sem fazer o movimento de fundo.']
    ]
  };

  // ---------- carga de cada esporte nos músculos (por hora de treino moderado) ----------
  D.SPORT_LOAD = {
    tt: { quadriceps: 2.5, panturrilha: 2.5, ombros: 3, antebraco: 3, abdomen: 2.5, gluteos: 1.5 },
    volei: { quadriceps: 4, panturrilha: 4, ombros: 4, gluteos: 3, abdomen: 2.5, dorsais: 1.5 },
    tenis: { quadriceps: 3, panturrilha: 3.5, ombros: 3.5, antebraco: 3.5, abdomen: 2.5, gluteos: 2 }
  };
  D.RUN_LOAD = { quadriceps: .9, posteriores: .5, panturrilha: 1, gluteos: .6 };
})(window.PD);

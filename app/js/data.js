// Pulse — bibliotecas de dados (exercícios, alimentos, borrachas, atletas, mascote)
window.PD = window.PD || {};
(function (D) {
  // ---------- Exercícios ----------
  // [id, nome, primário, [secundários], padrão, composto?, carga na coluna?, peso corporal?]
  const EX = [
    ['supino', 'Supino reto com barra', 'peito', ['triceps', 'ombros'], 'empurrar-h', 1, 0, 0],
    ['supino_incl', 'Supino inclinado halteres', 'peito', ['ombros', 'triceps'], 'empurrar-h', 1, 0, 0],
    ['supino_maq', 'Supino máquina', 'peito', ['triceps'], 'empurrar-h', 1, 0, 0],
    ['crucifixo', 'Crucifixo com halteres', 'peito', [], 'abrir', 0, 0, 0],
    ['crossover', 'Crossover', 'peito', [], 'abrir', 0, 0, 0],
    ['flexao', 'Flexão de braço', 'peito', ['triceps', 'ombros'], 'empurrar-h', 1, 0, 1],
    ['desenv', 'Desenvolvimento halteres', 'ombros', ['triceps'], 'empurrar-v', 1, 0, 0],
    ['elev_lat', 'Elevação lateral', 'ombros', [], 'isolado-ombro', 0, 0, 0],
    ['remada', 'Remada curvada', 'dorsais', ['biceps', 'lombar'], 'puxar-h', 1, 0, 0],
    ['remada_baixa', 'Remada baixa', 'dorsais', ['biceps'], 'puxar-h', 1, 0, 0],
    ['puxada', 'Puxada frente', 'dorsais', ['biceps'], 'puxar-v', 1, 0, 0],
    ['barra', 'Barra fixa', 'dorsais', ['biceps'], 'puxar-v', 1, 0, 1],
    ['face_pull', 'Face pull', 'ombros', ['trapezio'], 'puxar-h', 0, 0, 0],
    ['rosca', 'Rosca direta', 'biceps', ['antebraco'], 'isolado-biceps', 0, 0, 0],
    ['rosca_martelo', 'Rosca martelo', 'biceps', ['antebraco'], 'isolado-biceps', 0, 0, 0],
    ['triceps_corda', 'Tríceps corda', 'triceps', [], 'isolado-triceps', 0, 0, 0],
    ['triceps_testa', 'Tríceps testa', 'triceps', [], 'isolado-triceps', 0, 0, 0],
    ['agachamento', 'Agachamento livre', 'quadriceps', ['gluteos', 'lombar'], 'agachar', 1, 1, 0],
    ['leg_press', 'Leg press', 'quadriceps', ['gluteos'], 'agachar', 1, 0, 0],
    ['afundo', 'Afundo', 'quadriceps', ['gluteos'], 'agachar-uni', 1, 0, 0],
    ['extensora', 'Cadeira extensora', 'quadriceps', [], 'isolado-quad', 0, 0, 0],
    ['terra', 'Levantamento terra', 'posteriores', ['gluteos', 'lombar', 'dorsais'], 'quadril', 1, 1, 0],
    ['stiff', 'Stiff', 'posteriores', ['gluteos', 'lombar'], 'quadril', 1, 1, 0],
    ['flexora', 'Mesa flexora', 'posteriores', [], 'isolado-post', 0, 0, 0],
    ['elev_pelvica', 'Elevação pélvica', 'gluteos', ['posteriores'], 'quadril-leve', 1, 0, 0],
    ['panturrilha', 'Panturrilha em pé', 'panturrilha', [], 'isolado-pant', 0, 0, 0],
    ['prancha', 'Prancha', 'abdomen', [], 'core', 0, 0, 1],
    ['abdominal', 'Abdominal crunch', 'abdomen', [], 'core', 0, 0, 1],
    ['encolhimento', 'Encolhimento', 'trapezio', [], 'isolado-trap', 0, 0, 0]
  ];
  D.EX = {};
  EX.forEach(([id, name, prim, sec, pattern, comp, spine, bw]) => { D.EX[id] = { id, name, prim, sec, pattern, comp: !!comp, spine: !!spine, bw: !!bw }; });
  D.MUSCLES = {
    peito: 'Peito', ombros: 'Ombros', triceps: 'Tríceps', biceps: 'Bíceps', antebraco: 'Antebraço', abdomen: 'Abdômen',
    trapezio: 'Trapézio', dorsais: 'Costas (dorsais)', lombar: 'Lombar', gluteos: 'Glúteos', quadriceps: 'Quadríceps', posteriores: 'Posteriores', panturrilha: 'Panturrilhas'
  };
  D.PUSH = ['empurrar-h', 'empurrar-v'];
  D.PULL = ['puxar-h', 'puxar-v'];
  const ex = (id, sets, reps, kg) => ({ id, sets, reps, kg: kg || 0 });
  D.TEMPLATES = [
    { id: 'ini', name: 'Iniciante · corpo inteiro', note: '3 vezes por semana, alternando A e B. Ideal para os primeiros 3 meses.', perWeek: { A: 2, B: 1 },
      sessions: { A: [ex('agachamento', 3, '10', 30), ex('supino', 3, '10', 30), ex('remada', 3, '10', 30), ex('prancha', 3, '30 s')], B: [ex('leg_press', 3, '12', 80), ex('desenv', 3, '10', 10), ex('puxada', 3, '10', 35), ex('elev_pelvica', 3, '12', 40)] } },
    { id: 'abc', name: 'ABC · hipertrofia', note: 'Cada letra 2 vezes por semana. Volume dentro de 10–20 séries por músculo.', perWeek: { A: 2, B: 2, C: 2 },
      sessions: { A: [ex('supino', 4, '6–8', 60), ex('supino_incl', 3, '8–10', 22), ex('desenv', 3, '8–10', 16), ex('triceps_corda', 3, '12', 25)], B: [ex('puxada', 4, '8', 55), ex('remada', 3, '8', 50), ex('face_pull', 3, '15', 15), ex('rosca', 3, '10', 12)], C: [ex('agachamento', 4, '6–8', 80), ex('stiff', 3, '8', 60), ex('extensora', 3, '12', 40), ex('panturrilha', 4, '12', 60)] } },
    { id: 'ul', name: 'Superior / Inferior', note: '4 dias: superior, inferior, superior, inferior.', perWeek: { A: 2, B: 2 },
      sessions: { A: [ex('supino', 4, '6–8', 60), ex('remada', 4, '8', 50), ex('desenv', 3, '10', 16), ex('puxada', 3, '10', 50), ex('rosca', 2, '12', 12), ex('triceps_corda', 2, '12', 25)], B: [ex('agachamento', 4, '6', 80), ex('stiff', 3, '8', 60), ex('afundo', 3, '10', 14), ex('flexora', 3, '12', 35), ex('panturrilha', 4, '12', 60), ex('prancha', 3, '40 s')] } }
  ];
  D.MY_DEFAULT = { perWeek: { A: 2, B: 1 }, sessions: {
    A: [ex('supino', 4, '8', 70), ex('supino_maq', 4, '10', 50), ex('crucifixo', 3, '12', 14), ex('crossover', 3, '12', 15), ex('agachamento', 5, '5', 90), ex('terra', 5, '3', 110), ex('triceps_testa', 3, '10', 20), ex('triceps_corda', 3, '12', 25)],
    B: [ex('leg_press', 4, '10', 160), ex('extensora', 3, '12', 45), ex('rosca', 3, '10', 12), ex('panturrilha', 4, '12', 60)] } };

  D.FAMOUS = {
    arnold: { name: 'Arnold', sport: 'Fisiculturismo', label: 'Era de ouro · anos 70', title: 'Split duplo, 6 dias por semana', color: '#2F54EB',
      summary: 'Cada grupo muscular treinado 2× por semana com volume muito alto, muitas vezes em duas sessões por dia. Superséries entre músculos opostos.',
      days: [['Seg / Qui', 'Peito + costas em supersérie · abdômen'], ['Ter / Sex', 'Ombros + braços · antebraço'], ['Qua / Sáb', 'Pernas completas · panturrilha todo dia'], ['Dom', 'Descanso']],
      adapt: 'Você treina 4 dias em vez de 6, uma sessão por dia, com 14–16 séries por grupo na semana. As superséries peito + costas ficam: economizam tempo.',
      plan: { perWeek: { A: 1, B: 1, C: 2 }, sessions: { A: [ex('supino', 4, '8–10', 60), ex('puxada', 4, '8–10', 55), ex('supino_incl', 3, '10', 22), ex('remada', 3, '10', 50), ex('abdominal', 3, '15')], B: [ex('desenv', 4, '8–10', 16), ex('elev_lat', 3, '12', 8), ex('rosca', 3, '10', 12), ex('triceps_testa', 3, '10', 20), ex('rosca_martelo', 2, '12', 12)], C: [ex('agachamento', 4, '8', 80), ex('stiff', 3, '10', 60), ex('extensora', 3, '12', 40), ex('panturrilha', 4, '15', 60)] } } },
    bolt: { name: 'Usain Bolt', sport: 'Velocidade', label: 'Velocista · 100 e 200 m', title: 'Velocidade máxima com pouco volume', color: '#FF8A7A',
      summary: 'Aquecimento longo, tiros curtos com descanso completo e muito trabalho de core. A academia serve à pista, não o contrário.',
      days: [['Pista A', 'Saídas · tiros de 30–60 m em velocidade máxima'], ['Pista B', 'Resistência de velocidade · 150 m repetidos'], ['Força', 'Agachamento e levantamentos olímpicos, carga moderada'], ['Todo dia', 'Core, mobilidade de quadril e pliometria leve']],
      adapt: 'Uma sessão de tiros por semana encaixada na sua corrida: 6× 60 m com 3 min de descanso. Ajuda seu pace sem aumentar a quilometragem.',
      plan: { perWeek: { A: 2 }, sessions: { A: [ex('agachamento', 4, '4', 70), ex('afundo', 3, '8', 14), ex('elev_pelvica', 3, '10', 60), ex('panturrilha', 3, '12', 50), ex('prancha', 3, '40 s')] } } },
    kip: { name: 'Kipchoge', sport: 'Maratona', label: 'Maratonista', title: 'Volume alto, disciplina diária', color: '#2FBF71',
      summary: 'Corrida quase todo dia, um treino longo semanal, sessões de pista e de ritmo, com a maior parte do volume em intensidade leve.',
      days: [['Pista', 'Intervalados longos em ritmo de prova ou mais rápido'], ['Ritmo', 'Corrida contínua forte por 30–40 min'], ['Longão', 'Treino longo semanal, progressivo'], ['Resto', 'Rodagens leves e trabalho de core']],
      adapt: 'Você adota a estrutura (1 pista, 1 ritmo, 1 longão, 80% leve) e cresce no máximo 10% de volume por semana.',
      plan: { perWeek: { A: 2 }, sessions: { A: [ex('afundo', 3, '10', 10), ex('elev_pelvica', 3, '12', 40), ex('panturrilha', 3, '15', 40), ex('prancha', 3, '45 s'), ex('remada_baixa', 2, '12', 40)] } } }
  };

  // ---------- Alimentos (por 100 g) ----------
  // [nome, apelidos, kcal, prot, carb, gord, fibra, sódio mg, açúcar adic g, gord sat g, vit C mg, vit D mcg, cálcio mg, ferro mg, lactose?, glúten?, origem animal?, porções]
  const F = [
    ['Arroz branco', 'arroz', 128, 2.5, 28.1, .2, 1.6, 1, 0, .1, 0, 0, 4, .1, 0, 0, 0, { colher: 25, concha: 100, escumadeira: 90, prato: 180 }],
    ['Arroz integral', 'arroz integral', 124, 2.6, 25.8, 1, 2.7, 1, 0, .3, 0, 0, 5, .3, 0, 0, 0, { colher: 25, escumadeira: 90 }],
    ['Feijão carioca', 'feijão|feijao', 76, 4.8, 13.6, .5, 8.5, 2, 0, .1, 0, 0, 27, 1.3, 0, 0, 0, { concha: 100, colher: 20 }],
    ['Feijão preto', 'feijão preto|feijao preto', 77, 4.5, 14, .5, 8.4, 2, 0, .1, 0, 0, 29, 1.5, 0, 0, 0, { concha: 100, colher: 20 }],
    ['Frango grelhado', 'frango|peito de frango|filé de frango', 159, 32, 0, 2.5, 0, 50, 0, .7, 0, .1, 5, .3, 0, 0, 1, { 'filé': 120, unidade: 120, pedaço: 80 }],
    ['Carne bovina grelhada', 'carne|bife|patinho|alcatra', 219, 35.9, 0, 7.3, 0, 60, 0, 3, 0, .1, 4, 3, 0, 0, 1, { 'bife': 120, 'filé': 120, unidade: 120, pedaço: 80 }],
    ['Carne moída', 'carne moída|carne moida', 212, 26.7, 0, 10.9, 0, 66, 0, 4.4, 0, .1, 9, 2.5, 0, 0, 1, { colher: 30, concha: 100 }],
    ['Ovo cozido', 'ovo|ovos|ovo mexido', 146, 13.3, .6, 9.5, 0, 140, 0, 3.1, 0, 2, 49, 1.5, 0, 0, 1, { unidade: 50 }],
    ['Pão francês', 'pão|pao|pão francês|pãozinho', 300, 8, 58.6, 3.1, 2.3, 648, 0, .9, 0, 0, 16, 1, 0, 1, 0, { unidade: 50, fatia: 25 }],
    ['Pão integral', 'pão integral|pao integral', 253, 9.4, 49.9, 3.7, 6.9, 506, 3, .7, 0, 0, 132, 3, 0, 1, 0, { fatia: 25, unidade: 50 }],
    ['Tapioca', 'tapioca', 240, 0, 60, 0, 0, 1, 0, 0, 0, 0, 10, .2, 0, 0, 0, { unidade: 60, colher: 20 }],
    ['Cuscuz de milho', 'cuscuz', 113, 2.2, 25.3, .7, 2.1, 1, 0, .1, 0, 0, 4, .3, 0, 0, 0, { pedaço: 100, prato: 200, colher: 30 }],
    ['Batata-doce cozida', 'batata doce|batata-doce', 77, .6, 18.4, .1, 2.2, 3, 0, 0, 2.4, 0, 17, .2, 0, 0, 0, { unidade: 150, pedaço: 80, colher: 30 }],
    ['Batata cozida', 'batata', 52, 1.2, 11.9, 0, 1.3, 2, 0, 0, 3.8, 0, 4, .2, 0, 0, 0, { unidade: 140, colher: 30 }],
    ['Mandioca cozida', 'mandioca|aipim|macaxeira', 125, .6, 30.1, .3, 1.6, 1, 0, .1, 11, 0, 19, .1, 0, 0, 0, { pedaço: 100 }],
    ['Macarrão cozido', 'macarrão|macarrao|massa', 157, 5.8, 30.9, .9, 1.8, 1, 0, .2, 0, 0, 7, 1.3, 0, 1, 0, { prato: 220, pegador: 110, colher: 30 }],
    ['Aveia', 'aveia', 394, 13.9, 66.6, 8.5, 9.1, 5, 0, 1.5, 0, 0, 48, 4.4, 0, 1, 0, { colher: 15 }],
    ['Granola', 'granola', 420, 9, 66, 13, 7, 30, 15, 2, 0, 0, 50, 2.5, 0, 1, 0, { colher: 15, xícara: 60 }],
    ['Banana', 'banana', 98, 1.3, 26, .1, 2, 0, 0, 0, 21.6, 0, 8, .4, 0, 0, 0, { unidade: 70 }],
    ['Maçã', 'maçã|maca', 56, .3, 15.2, 0, 1.3, 0, 0, 0, 2.4, 0, 2, .1, 0, 0, 0, { unidade: 130 }],
    ['Laranja', 'laranja', 37, 1, 8.9, .1, .8, 0, 0, 0, 53.7, 0, 31, .1, 0, 0, 0, { unidade: 150 }],
    ['Mamão', 'mamão|mamao|papaia', 40, .5, 10.4, .1, 1, 3, 0, 0, 82, 0, 22, .2, 0, 0, 0, { fatia: 150, unidade: 300 }],
    ['Morango', 'morango|morangos', 30, .9, 6.8, .3, 1.7, 0, 0, 0, 63.6, 0, 11, .3, 0, 0, 0, { unidade: 12, xícara: 150 }],
    ['Abacate', 'abacate', 96, 1.2, 6, 8.4, 6.3, 0, 0, 1.2, 8.7, 0, 8, .2, 0, 0, 0, { colher: 30, unidade: 300 }],
    ['Açaí com xarope', 'açaí|acai', 140, 1, 22, 5, 2.6, 10, 15, 1.2, 1, 0, 25, .4, 0, 0, 0, { tigela: 300, copo: 300 }],
    ['Salada de folhas', 'salada|alface|rúcula|folhas', 13, 1.3, 2, .2, 1.8, 10, 0, 0, 10, 0, 35, .6, 0, 0, 0, { prato: 60, porção: 60 }],
    ['Tomate', 'tomate', 15, 1.1, 3.1, .2, 1.2, 1, 0, 0, 21.2, 0, 7, .2, 0, 0, 0, { unidade: 100, fatia: 15 }],
    ['Brócolis cozido', 'brócolis|brocolis', 25, 2.1, 4.4, .5, 3.4, 2, 0, .1, 42, 0, 51, .5, 0, 0, 0, { colher: 25, xícara: 90 }],
    ['Cenoura', 'cenoura', 34, 1.3, 7.7, .2, 3.2, 3, 0, 0, 5.1, 0, 23, .2, 0, 0, 0, { unidade: 80, colher: 15 }],
    ['Azeite', 'azeite|óleo|oleo', 884, 0, 0, 100, 0, 0, 0, 14, 0, 0, 0, .6, 0, 0, 0, { colher: 13, fio: 5 }],
    ['Manteiga', 'manteiga', 726, .4, .1, 82, 0, 579, 0, 48, 0, 1.5, 9, .2, 1, 0, 1, { colher: 10, ponta: 5 }],
    ['Leite integral', 'leite', 61, 3.2, 4.7, 3.3, 0, 51, 0, 1.9, 0, .1, 123, 0, 1, 0, 1, { copo: 240, xícara: 200 }],
    ['Leite sem lactose', 'leite sem lactose|zero lactose', 61, 3.2, 4.7, 3.3, 0, 51, 0, 1.9, 0, .1, 123, 0, 0, 0, 1, { copo: 240, xícara: 200 }],
    ['Bebida vegetal fortificada', 'leite vegetal|bebida vegetal|leite de aveia|leite de amêndoas', 40, 1, 6, 1.5, .5, 60, 2, .2, 0, .75, 120, .3, 0, 0, 0, { copo: 240 }],
    ['Iogurte natural', 'iogurte', 51, 4.1, 1.9, 3, 0, 52, 0, 1.9, 1, .1, 143, .1, 1, 0, 1, { pote: 170, colher: 20 }],
    ['Queijo muçarela', 'queijo|muçarela|mussarela', 330, 22.6, 3, 25.2, 0, 581, 0, 15, 0, .4, 875, .3, 1, 0, 1, { fatia: 20 }],
    ['Queijo minas frescal', 'queijo branco|minas|frescal', 264, 17.4, 3.2, 20.2, 0, 31, 0, 11, 0, .3, 579, .2, 1, 0, 1, { fatia: 30 }],
    ['Presunto', 'presunto', 94, 14.3, 2.1, 2.7, 0, 1021, 0, 1, 0, 0, 23, .4, 0, 0, 1, { fatia: 15 }],
    ['Whey protein', 'whey', 400, 80, 8, 6, 0, 200, 0, 3, 0, 0, 400, 1, 1, 0, 1, { scoop: 30, dose: 30 }],
    ['Sardinha em lata', 'sardinha', 208, 24.6, 0, 11.5, 0, 307, 0, 1.5, 0, 4.8, 382, 2.9, 0, 0, 1, { lata: 84, unidade: 25 }],
    ['Salmão grelhado', 'salmão|salmao', 208, 22, 0, 13, 0, 59, 0, 3.1, 0, 11, 9, .3, 0, 0, 1, { 'filé': 130, pedaço: 100 }],
    ['Atum em lata', 'atum', 116, 25.5, 0, .8, 0, 247, 0, .2, 0, 1.7, 11, 1.5, 0, 0, 1, { lata: 120, colher: 20 }],
    ['Tofu com cálcio', 'tofu', 76, 8, 1.9, 4.8, .3, 7, 0, .7, .1, 0, 350, 5.4, 0, 0, 0, { fatia: 80, pedaço: 80 }],
    ['Grão-de-bico', 'grão de bico|grao de bico|grão-de-bico', 164, 8.9, 27.4, 2.6, 7.6, 7, 0, .3, 1.3, 0, 49, 2.9, 0, 0, 0, { concha: 100, colher: 25 }],
    ['Lentilha', 'lentilha', 93, 6.3, 16.3, .5, 7.9, 2, 0, .1, 1.5, 0, 16, 1.5, 0, 0, 0, { concha: 100, colher: 25 }],
    ['Pasta de amendoim', 'amendoim|pasta de amendoim', 588, 25, 20, 50, 6, 17, 3, 10, 0, 0, 43, 1.9, 0, 0, 0, { colher: 15 }],
    ['Chocolate ao leite', 'chocolate', 540, 7, 59.6, 30, 3.4, 79, 45, 18, 0, 0, 189, 2.4, 1, 0, 1, { quadrado: 5, barra: 90, unidade: 25 }],
    ['Bolacha recheada', 'bolacha|biscoito recheado|biscoito', 472, 5, 70, 19, 2, 300, 30, 8, 0, 0, 20, 2, 1, 1, 0, { unidade: 12, pacote: 130 }],
    ['Refrigerante', 'refrigerante|coca|guaraná', 42, 0, 10.6, 0, 0, 5, 10.6, 0, 0, 0, 2, 0, 0, 0, 0, { lata: 350, copo: 250 }],
    ['Refrigerante zero', 'zero|coca zero|refrigerante zero|diet', 0, 0, 0, 0, 0, 12, 0, 0, 0, 0, 2, 0, 0, 0, 0, { lata: 350, copo: 250 }],
    ['Suco de laranja natural', 'suco de laranja|suco', 45, .7, 10.4, .2, .2, 1, 0, 0, 50, 0, 11, .2, 0, 0, 0, { copo: 250 }],
    ['Café sem açúcar', 'café|cafe', 2, .3, 0, 0, 0, 2, 0, 0, 0, 0, 2, 0, 0, 0, 0, { xícara: 100, copo: 200 }],
    ['Cerveja', 'cerveja', 43, .5, 3.6, 0, 0, 4, 0, 0, 0, 0, 4, 0, 0, 1, 0, { lata: 350, copo: 300, long: 355 }],
    ['Pizza de muçarela', 'pizza', 266, 11, 33, 10, 2.3, 640, 2, 4.5, 1, .2, 200, 2.5, 1, 1, 1, { fatia: 110, pedaço: 110 }],
    ['Hambúrguer (sanduíche)', 'hambúrguer|hamburguer|lanche|sanduíche', 254, 13, 28, 10, 1.5, 500, 4, 4, 1, .1, 90, 2.5, 1, 1, 1, { unidade: 200 }],
    ['Batata frita', 'batata frita|fritas', 312, 3.4, 41, 15, 3.8, 210, 0, 2.3, 4.7, 0, 18, .8, 0, 0, 0, { porção: 120, pacote: 100 }],
    ['Coxinha', 'coxinha|salgado', 280, 9, 33, 12, 1.5, 500, 0, 3.5, 0, 0, 30, 1, 1, 1, 1, { unidade: 110 }],
    ['Açúcar', 'açúcar|acucar', 387, 0, 100, 0, 0, 1, 100, 0, 0, 0, 1, 0, 0, 0, 0, { colher: 12, 'colher de chá': 5, sachê: 5 }]
  ];
  D.FOODS = F.map((r, i) => ({ i, name: r[0], alias: (r[0].toLowerCase() + '|' + r[1]).split('|'), kcal: r[2], p: r[3], c: r[4], f: r[5], fib: r[6], na: r[7], sug: r[8], sat: r[9], vc: r[10], vd: r[11], ca: r[12], fe: r[13], lac: !!r[14], glu: !!r[15], ani: !!r[16], por: r[17] }));
  D.NUM_WORDS = { um: 1, uma: 1, dois: 2, duas: 2, 'três': 3, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, meio: .5, meia: .5, metade: .5 };

  // ---------- Borrachas (60 populares no Brasil) ----------
  const RAW = 'Butterfly|Tenergy 05|t|4;Butterfly|Tenergy 64|t|4;Butterfly|Tenergy 80|t|4;Butterfly|Tenergy 19|t|3;Butterfly|Dignics 05|t|4;Butterfly|Dignics 09C|h|4;Butterfly|Dignics 80|t|4;Butterfly|Rozena|t|2;Butterfly|Glayzer|t|3;Butterfly|Zyre 03|t|4;Butterfly|Sriver|c|1;Butterfly|Flextra|c|1;Butterfly|Feint Long III|l|1;Tibhar|Evolution MX-P|t|4;Tibhar|Evolution MX-S|t|3;Tibhar|Evolution EL-P|t|3;Tibhar|Evolution FX-P|t|2;Tibhar|Hybrid K3|h|3;Tibhar|Quantum X Pro|t|3;Tibhar|Aurus|t|2;Tibhar|Vari Spin|c|1;Tibhar|Grass D.TecS|l|1;Tibhar|Speedy Soft|s|2;Xiom|Vega Pro|t|3;Xiom|Vega Europe|t|2;Xiom|Vega Asia|t|3;Xiom|Omega VII Pro|t|4;Xiom|Omega VII Tour|t|4;DHS|Hurricane 3|x|3;DHS|Hurricane 3 Neo|x|3;DHS|Hurricane 8|x|3;DHS|Gold Arc 8|t|3;Yasaka|Mark V|c|2;Yasaka|Rakza 7|t|3;Yasaka|Rakza 7 Soft|t|2;Yasaka|Rakza 9|t|4;Yasaka|Rakza Z|h|3;Andro|Rasanter R47|t|3;Andro|Rasanter R42|t|2;Andro|Hexer Powergrip|t|3;Donic|BlueFire M1|t|4;Donic|BlueFire M2|t|3;Donic|Bluestorm Z1|t|4;Donic|Baracuda|t|2;Joola|Dynaryz AGR|t|4;Joola|Dynaryz ACC|t|4;Joola|Rhyzer 48|t|3;Joola|Rhyzer 43|t|2;Nittaku|Fastarc G-1|t|3;Nittaku|Fastarc C-1|t|2;Stiga|DNA Pro H|t|3;Stiga|Mantra M|t|2;Yinhe|Mercury 2|x|2;Yinhe|Big Dipper|x|3;Friendship 729|Battle II|x|3;Friendship 729|802-40|s|2;Palio|CJ8000|x|2;Victas|V15 Extra|t|4;Victas|Curl P1V|l|1;Victas|Spectol S1|s|3';
  D.RUBBERS = RAW.split(';').map((r, i) => { const [brand, name, t, tier] = r.split('|'); return { i, brand, name, t, tier: +tier }; });
  D.RTYPES = { t: ['Tensor', '#2F54EB'], x: ['Chinesa', '#C4291C'], h: ['Híbrida', '#B35600'], c: ['Clássica', '#1B7F3B'], s: ['Pino curto', '#0A6FA8'], l: ['Pino longo', '#3A3A3C'] };
  D.WOODS = { all: ['ALL · controle', 3, 9], offm: ['OFF−', 5, 7], off: ['OFF · carbono', 7, 5], offp: ['OFF+', 9, 3] };
  D.RTIPS = {
    t: 'Com tensor, sua bola sai com pouco esforço. Encurte seu movimento contra bolas rápidas e feche a raquete quando for bloquear.',
    x: 'Com borracha chinesa, você precisa acelerar com o corpo: gire a cintura e use as pernas. Contra corte, abra a raquete e você gera muito efeito.',
    h: 'Sua híbrida mistura aderência chinesa com saída de tensor. Escove forte no topspin e guarde a velocidade para o contra-ataque.',
    c: 'Com uma borracha clássica você ganha controle e perde velocidade: use essa fase para firmar sua técnica e seu bloqueio.',
    s: 'Com pino curto, você bate mais reto e mais cedo, colado na mesa. Escove menos e golpeie mais de frente.',
    l: 'Com pino longo, você devolve o efeito invertido. Use para quebrar o ritmo do adversário, bloqueando e cortando perto da mesa.'
  };

  // ---------- Esportes e atletas ----------
  const A = (n, c, s) => ({ n, c, s });
  D.SPORTS = {
    tt: { name: 'Tênis de mesa', short: 'Tênis de mesa', ball: ['#6FE6DC', '#3FB8C9', '#FF3B2F', '#E3241B'], vars: [
      ['Clássica ofensiva', 'shakehand', [A('Ma Long', 'CHN', 'Forehand completo, saque curto, controle de mesa'), A('Hugo Calderano', 'BRA', 'Backhand explosivo · campeão da Copa do Mundo 2025')]],
      ['Caneta e classineta', 'backhand reverso', [A('Xu Xin', 'CHN', 'Cobertura de mesa inteira com o forehand'), A('Félix Lebrun', 'FRA', 'Melhor Lebrun no ranking · backhand reverso')]],
      ['Defensiva', 'corte', [A('Joo Sae-hyuk', 'KOR', 'Corte de longe da mesa · lenda'), A('Ruwen Filus', 'GER', 'Corte com pino longo no backhand')]],
      ['Duplas', 'rotação e posição', [A('Félix e Alexis Lebrun', 'FRA', 'Dupla francesa, já foi nº 1 do mundo'), A('Wang Chuqin e Sun Yingsha', 'CHN', 'Dupla mista campeã olímpica')]]] },
    volei: { name: 'Vôlei', short: 'Vôlei', ball: ['#FFF3B0', '#FFD23F', '#2F54EB', '#1A2FB8'], vars: [
      ['Quadra · ataque', 'ponteiro', [A('Wilfredo León', 'POL', 'Saque viagem e ataque de fundo'), A('Earvin N’Gapeth', 'FRA', 'Criatividade e recepção')]],
      ['Quadra · levantamento', 'levantador', [A('Bruninho', 'BRA', 'Leitura de bloqueio e distribuição'), A('Micah Christenson', 'USA', 'Levantamento rápido de saída')]],
      ['Quadra · feminino', 'ponteira / oposta', [A('Gabi Guimarães', 'BRA', 'Recepção e ataque de ponta'), A('Paola Egonu', 'ITA', 'Potência de ataque')]],
      ['Praia', 'duplas', [A('Duda e Ana Patrícia', 'BRA', 'Campeãs olímpicas em 2024'), A('Mol e Sørum', 'NOR', 'Bloqueio alto + defesa rápida')]]] },
    tenis: { name: 'Tênis', short: 'Tênis', ball: ['#F4FFB0', '#D8F23F', '#FF8A7A', '#2F54EB'], vars: [
      ['Quadra dura', 'simples', [A('Jannik Sinner', 'ITA', 'Bola cedo e reta, fundo de quadra'), A('Carlos Alcaraz', 'ESP', 'Variação, curtinha e transição à rede')]],
      ['Saibro', 'simples', [A('Rafael Nadal', 'ESP', 'Topspin pesado de forehand · lenda'), A('Gustavo Kuerten', 'BRA', 'Backhand de uma mão · lenda')]],
      ['Grama', 'simples', [A('Novak Djokovic', 'SRB', 'Devolução e elasticidade'), A('Roger Federer', 'SUI', 'Saque-voleio e slice · lenda')]],
      ['Duplas', 'rede e posicionamento', [A('Marcelo Melo', 'BRA', 'Voleio e jogo de rede'), A('Luisa Stefani', 'BRA', 'Duplas femininas e mistas')]]] }
  };
  D.LEVELS = ['Iniciante', 'Intermediário', 'Avançado', 'Competidor'];
  D.DRILLS = [
    [['BH', 'Backhand de controle', 'Multibola · 3× 30 bolas na diagonal'], ['FH', 'Forehand de controle', '3× 2 min sem errar'], ['SQ', 'Saque com corte', '40 saques · bola baixa'], ['PÉS', 'Passo lateral', '3× 1 min · base baixa']],
    [['BH', 'Topspin de backhand contra corte', 'Multibola · 3× 20 bolas · foco no ângulo'], ['PÉS', 'Deslocamento Falkenberg', '3× 2 min · BH, FH do meio, FH aberto'], ['SQ', 'Saque curto com corte', '50 saques · 2º quique dentro da mesa'], ['3ª', 'Saque + 3ª bola', 'Saque curto, ataque da bola longa · 15 min']],
    [['FH', 'Topspin contra bloqueio', '3× 3 min · mudando direção a cada 4 bolas'], ['REC', 'Recepção com flick', '30 saques curtos · flick na diagonal'], ['PÉS', 'Falkenberg rápido', '4× 90 s'], ['JG', 'Jogo de 5 bolas', 'Ponto só vale até a 5ª bola']],
    [['3ª', 'Padrões de 3ª bola', '4 padrões de saque · 10 min cada'], ['REC', 'Recepção curta e flick', 'Alternar 50/50 · leitura de efeito'], ['TT', 'Contra-topspin', '3× 3 min longe da mesa'], ['JG', 'Sets com placar', '3 sets começando em 8–8']]
  ];

  // ---------- Mascote ----------
  D.STAGES = [[1, 'Gotinha', 1, 4, 'Começa pequeno e cresce a cada treino que você registra.'], [2, 'Gota', 5, 14, 'Chega ao tamanho normal e passa a te acompanhar em tudo.'], [3, 'Pulso', 15, 29, 'Fica maior: sinal de que a constância já virou hábito.'], [4, 'Onda', 30, 49, 'Cresce de novo. Você treina toda semana sem precisar lembrar.'], [5, 'Lenda', 50, 999, 'O tamanho máximo, para quem chegou ao nível 50.']];
  D.COLORS = [['cobalto', 'Cobalto', '#2F54EB', '#FFD9CC', null], ['pessego', 'Pêssego', '#FF8A7A', '#BFD0FF', null], ['verde', 'Verde', '#2FBF71', '#FFE066', 'lvl10'], ['amarelo', 'Amarelo', '#FFC53D', '#FF8A7A', 'lvl15'], ['noite', 'Noite', '#1D1D1F', '#8FB0FF', 'km10'], ['violeta', 'Violeta', '#6E4BE8', '#E6D9FF', null]];
  D.ACCS = [['faixa', 'Faixa', 'Treine 12 dias seguidos.'], ['touca', 'Touca', 'Treine 10 vezes antes das 7h.'], ['fone', 'Fone', 'Faça 20 corridas.'], ['oculos', 'Óculos', 'Monte 5 partidas com todos os critérios.'], ['medalha', 'Medalha', 'Bata um recorde pessoal na corrida.'], ['munhequeira', 'Munhequeiras', 'Registre 100 séries no treino ao vivo.'], ['tenis', 'Tênis', 'Some 100 km corridos.'], ['cachecol', 'Cachecol', 'Fique 30 dias na meta de proteína.'], ['estrela', 'Estrela', 'Cumpra o previsto por 4 semanas seguidas.'], ['nota', 'Nota musical', 'Faça 10 corridas.']];
  D.UNLOCK_LABEL = { lvl10: 'Nível 10', lvl15: 'Nível 15', km10: 'Corrida de 10 km' };
})(window.PD);

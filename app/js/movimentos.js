// Pulse — motor de movimentos: um boneco 2D articulado (mesmo traço chapado dos personagens) que executa
// cada exercício em fases (Sobe / Segura / Desce devagar / De novo), com equipamento e músculo destacado.
(function () {
  const G = 222; // chão
  const LEN = { T: 60, NH: 17, HR: 15, UA: 33, FA: 30, TH: 44, SH: 42, FT: 15 };
  const COL = { skin: '#9FB2FF', skinF: '#7E93EC', shirt: '#2F54EB', shirtF: '#2441C4', shorts: '#10226B', shortsF: '#0B1850', hand: '#FF8A7A', handF: '#E56A5B', shoe: '#FF8A7A', iron: '#14131A', steel: '#5B6170', pad: '#F0BD43', bench: '#2A2D38', mat: '#C9D3FF', cable: '#14131A' };
  const rad = (a) => a * Math.PI / 180;
  const dirL = (a, L) => [Math.sin(rad(a)) * L, Math.cos(rad(a)) * L]; // 0 = para baixo, 90 = para a frente, 180 = para cima
  const add = (p, v) => [p[0] + v[0], p[1] + v[1]];
  const lerp = (a, b, t) => a + (b - a) * t;

  // braço no plano frontal visto de lado: encurta ao passar pela lateral
  const G3 = (T, P) => { const st = Math.sin(rad(T)); return [-Math.cos(rad(T)), st * Math.sin(rad(P)), st * Math.cos(rad(P))]; }; // [cima, frente, lado]
  const armProj = (ref, ab) => { const c = Math.cos(rad(ab)); return { a: c >= 0 ? ref : ref + 180, s: Math.max(0.1, Math.abs(c)) }; };

  const DEF = { t: 0, hd: 0, ua: 5, fa: 5, th: 0, sh: 0, ft: 90, ha: 0, sUA: 1, sFA: 1, shrug: 0 };
  // ---------------- padrões ----------------
  // a = início, b = fim do movimento; go = rótulo de a→b, back = b→a; slow = fase lenta (excêntrica)
  const P = {
    curl: { a: { ua: 4, fa: 6 }, b: { ua: 14, fa: 150 }, anchor: ['ankle', 118, G - 6], go: 'Sobe', back: 'Desce devagar', slow: 'back' },
    scott: { a: { t: 12, th: 86, sh: 2, ua: 40, fa: 50 }, b: { t: 12, th: 86, sh: 2, ua: 40, fa: 166 }, anchor: ['hip', 100, 160], go: 'Sobe', back: 'Desce devagar', slow: 'back', props: ['seat', 'scottpad'] },
    punho: { a: { t: 8, th: 88, sh: 0, ua: 12, fa: 88, ha: -35 }, b: { t: 8, th: 88, sh: 0, ua: 12, fa: 88, ha: 40 }, anchor: ['hip', 100, 160], go: 'Sobe', back: 'Desce devagar', slow: 'back', props: ['seat'] },
    press: { a: { th: 86, sh: 0, ft: 90, uaT: 80, uaP: 30, fa: 180 }, b: { th: 86, sh: 0, ft: 90, uaT: 168, uaP: 30, fa: 180 }, anchor: ['hip', 112, 162], go: 'Empurra', back: 'Desce devagar', slow: 'back', props: ['seat', 'backrest'] },
    frontal: { a: { ua: 4, fa: 6 }, b: { ua: 92, fa: 96 }, anchor: ['ankle', 112, G - 6], go: 'Sobe', back: 'Desce devagar', slow: 'back' },
    bench: { a: { t: -90, th: 68, sh: -6, uaT: 63, uaP: -28, fa: 180 }, b: { t: -90, th: 68, sh: -6, uaT: 90, uaP: 86, fa: 180 }, anchor: ['hip', 150, 150], go: 'Empurra', back: 'Desce devagar', slow: 'back', props: ['bench'] },
    incline: { a: { t: -58, th: 70, sh: -4, uaT: 66, uaP: -24, fa: 180 }, b: { t: -58, th: 70, sh: -4, uaT: 118, uaP: 86, fa: 180 }, anchor: ['hip', 150, 160], go: 'Empurra', back: 'Desce devagar', slow: 'back', props: ['inclinebench'] },
    decline: { a: { t: -104, th: 112, sh: 30, uaT: 58, uaP: -26, fa: 180 }, b: { t: -104, th: 112, sh: 30, uaT: 78, uaP: 86, fa: 180 }, anchor: ['hip', 150, 140], go: 'Empurra', back: 'Desce devagar', slow: 'back', props: ['declinebench'] },
    machpress: { a: { th: 86, sh: 0, ft: 90, uaT: 80, uaP: -22, fa: 90 }, b: { th: 86, sh: 0, ft: 90, uaT: 84, uaP: 84, fa: 90 }, anchor: ['hip', 92, 162], go: 'Empurra', back: 'Volta devagar', slow: 'back', props: ['seat', 'backrest', 'handles'] },
    fly: { a: { t: -90, th: 68, sh: -6, uaT: 90, uaP: 88, faT: 90, faP: 68 }, b: { t: -90, th: 68, sh: -6, uaT: 84, uaP: -4, faT: 78, faP: 16 }, anchor: ['hip', 150, 150], go: 'Abre devagar', back: 'Fecha', slow: 'go', props: ['bench'], start: 'b' },
    pushup: { a: { t: 74, th: -76, sh: -78, ft: 12, ua: 2, fa: 2 }, b: { t: 83, th: -84, sh: -85, ft: 5, ua: -58, fa: 26 }, anchor: ['wrist', 176, G - 4], go: 'Desce devagar', back: 'Empurra', slow: 'go', props: ['mat'] },
    row: { a: { t: 62, th: 18, sh: -8, ua: -2, fa: -2 }, b: { t: 62, th: 18, sh: -8, ua: -64, fa: -6 }, anchor: ['ankle', 118, G - 6], go: 'Puxa', back: 'Desce devagar', slow: 'back' },
    rowuni: { a: { t: 80, th: 12, sh: -6, ua: -2, fa: -2, uaF: 6, faF: 6 }, b: { t: 80, th: 12, sh: -6, ua: -72, fa: -6, uaF: 6, faF: 6 }, anchor: ['ankle', 98, G - 6], go: 'Puxa', back: 'Desce devagar', slow: 'back', props: ['supportbench'] },
    seatrow: { a: { t: 2, th: 82, sh: 74, ft: 164, ua: 80, fa: 84 }, b: { t: -12, th: 82, sh: 74, ft: 164, ua: -36, fa: 86 }, anchor: ['hip', 74, 196], go: 'Puxa', back: 'Volta devagar', slow: 'back', props: ['floorseat', 'footplate'], cable: [252, 182] },
    pulldown: { a: { t: -8, th: 88, sh: 0, ft: 90, uaT: 164, uaP: 14, faT: 172, faP: 14 }, b: { t: -14, th: 88, sh: 0, ft: 90, uaT: 40, uaP: 14, faT: 166, faP: 14 }, anchor: ['hip', 118, 168], go: 'Puxa', back: 'Sobe devagar', slow: 'back', props: ['seat', 'kneepad'], cable: [130, 14], bar: true },
    pullup: { a: { t: -4, th: 6, sh: -58, ft: 0, uaT: 166, uaP: 14, faT: 172, faP: 14 }, b: { t: -8, th: 14, sh: -62, ft: 0, uaT: 38, uaP: 14, faT: 166, faP: 14 }, anchor: ['wrist', 130, 40], go: 'Sobe', back: 'Desce devagar', slow: 'back', props: ['pullbar'] },
    facepull: { a: { t: -4, uaT: 88, uaP: 84, faT: 88, faP: 84 }, b: { t: -4, uaT: 88, uaP: -14, faT: 160, faP: 70 }, anchor: ['ankle', 100, G - 6], go: 'Puxa', back: 'Volta devagar', slow: 'back', cable: [252, 92] },
    pushdown: { a: { t: 10, ua: -8, fa: 124 }, b: { t: 10, ua: -8, fa: 0 }, anchor: ['ankle', 104, G - 6], go: 'Empurra', back: 'Volta devagar', slow: 'back', cable: [150, 14] },
    skull: { a: { t: -90, th: 68, sh: -6, ua: 192, fa: 192 }, b: { t: -90, th: 68, sh: -6, ua: 192, fa: 318 }, anchor: ['hip', 150, 150], go: 'Desce devagar', back: 'Estica', slow: 'go', props: ['bench'] },
    french: { a: { ua: 176, fa: 176 }, b: { ua: 176, fa: 322 }, anchor: ['ankle', 118, G - 6], go: 'Desce devagar', back: 'Estica', slow: 'go' },
    dip: { a: { t: 8, th: 6, sh: -70, ft: 10, ua: 0, fa: 0 }, b: { t: 16, th: 14, sh: -74, ft: 8, ua: -56, fa: 6 }, anchor: ['wrist', 132, 122], go: 'Desce devagar', back: 'Sobe', slow: 'go', props: ['bars'] },
    squat: { a: { t: 4, th: 0, sh: 0, ua: -40, fa: 70 }, b: { t: 31, th: 86, sh: -30, ua: -58, fa: 50 }, anchor: ['ankle', 118, G - 6], go: 'Desce devagar', back: 'Sobe', slow: 'go', props: ['backbar'], balance: true },
    hack: { a: { t: -18, th: 18, sh: 12, ua: -10, fa: 134 }, b: { t: -8, th: 92, sh: -30, ua: -10, fa: 134 }, anchor: ['ankle', 138, G - 18], go: 'Desce devagar', back: 'Sobe', slow: 'go', props: ['hackplate', 'hackpad'] },
    sumo: { a: { t: 4, th: 0, sh: 0, ua: 2, fa: 2 }, b: { t: 28, th: 70, sh: -28, ua: 2, fa: 2 }, anchor: ['ankle', 118, G - 6], go: 'Desce devagar', back: 'Sobe', slow: 'go' },
    split: { a: { t: 4, th: 8, sh: 0, thF: -28, shF: -80, ftF: -60, ua: 2, fa: 2 }, b: { t: 12, th: 78, sh: -16, thF: -10, shF: -96, ftF: -78, ua: 2, fa: 2 }, anchor: ['ankle', 150, G - 6], go: 'Desce devagar', back: 'Sobe', slow: 'go', props: ['rearbench'] },
    lunge: { a: { t: 2, th: 10, sh: 0, thF: -18, shF: -16, ftF: 70, ua: 2, fa: 2 }, b: { t: 4, th: 82, sh: -8, thF: -26, shF: -100, ftF: 10, ua: 2, fa: 2 }, anchor: ['ankle', 160, G - 6], go: 'Desce devagar', back: 'Sobe', slow: 'go' },
    legpress: { a: { t: -68, th: 176, sh: 91, ft: 214, ua: 30, fa: 44 }, b: { t: -68, th: 141, sh: 129, ft: 214, ua: 30, fa: 44 }, anchor: ['hip', 92, 176], go: 'Empurra', back: 'Volta devagar', slow: 'back', props: ['legpressseat', 'legplate'] },
    legext: { a: { t: -6, th: 90, sh: 4, ft: 94, ua: 10, fa: 40 }, b: { t: -6, th: 90, sh: 84, ft: 166, ua: 10, fa: 40 }, anchor: ['hip', 104, 164], go: 'Estica', back: 'Desce devagar', slow: 'back', props: ['seat', 'backrest', 'shinpad'] },
    legcurl: { a: { t: 90, hd: -6, th: -90, sh: -92, ft: 0, ua: 12, fa: 30 }, b: { t: 90, hd: -6, th: -90, sh: -170, ft: -80, ua: 12, fa: 30 }, anchor: ['hip', 116, 150], go: 'Puxa', back: 'Volta devagar', slow: 'back', props: ['pronebench', 'heelpad'] },
    standcurl: { a: { t: 6, th: 2, sh: 0, ft: 90, thF: 0, shF: 0, ftF: 90, ua: 4, fa: 40 }, b: { t: 6, th: 4, sh: -112, ft: -22, thF: 0, shF: 0, ftF: 90, ua: 4, fa: 40 }, anchor: ['ankleF', 118, G - 6], go: 'Puxa', back: 'Volta devagar', slow: 'back', props: ['heelpad'] },
    calf: { a: { ft: 92, ua: 2, fa: 2 }, b: { ft: 46, ua: 2, fa: 2 }, anchor: ['toe', 132, G - 3], go: 'Sobe', back: 'Desce devagar', slow: 'back', props: ['step'] },
    seatcalf: { a: { th: 90, sh: 0, ft: 92, ua: 30, fa: 60 }, b: { th: 90, sh: 0, ft: 56, ua: 30, fa: 60 }, anchor: ['hip', 100, 168], go: 'Sobe', back: 'Desce devagar', slow: 'back', props: ['seat', 'thighpad'] },
    deadlift: { a: { t: 48, th: 70, sh: -15, ua: -4, fa: -4 }, b: { t: 2, th: 0, sh: 0, ua: 2, fa: 2 }, anchor: ['ankle', 118, G - 6], go: 'Sobe', back: 'Desce devagar', slow: 'back' },
    stiff: { a: { t: 2, th: 0, sh: 0, ua: 2, fa: 2 }, b: { t: 78, th: 10, sh: -4, ua: 0, fa: 0 }, anchor: ['ankle', 118, G - 6], go: 'Desce devagar', back: 'Sobe', slow: 'go' },
    swing: { a: { t: 66, th: 42, sh: -16, ua: -28, fa: -28 }, b: { t: -2, th: 0, sh: 0, ua: 96, fa: 96 }, anchor: ['ankle', 112, G - 6], go: 'Explode o quadril', back: 'Volta', slow: 'none', time: [0.55, 0.15, 0.6, 0.2] },
    thrust: { a: { t: -58, th: 112, sh: -12, ua: 80, fa: 120 }, b: { t: -90, th: 90, sh: 0, ua: 50, fa: 90 }, anchor: ['neck', 80, 150], go: 'Sobe o quadril', back: 'Desce devagar', slow: 'back', props: ['thrustbench'] },
    crunch: { a: { t: -90, th: 140, sh: 22, ua: 200, fa: 280 }, b: { t: -58, th: 140, sh: 22, ua: 230, fa: 300 }, anchor: ['hip', 124, 206], go: 'Sobe', back: 'Desce devagar', slow: 'back', props: ['mat'] },
    legraise: { a: { t: -90, th: 88, sh: 88, ft: 170, ua: 90, fa: 90 }, b: { t: -90, th: 172, sh: 172, ft: 250, ua: 90, fa: 90 }, anchor: ['hip', 124, 208], go: 'Sobe as pernas', back: 'Desce devagar', slow: 'back', props: ['mat'] },
    plank: { a: { t: 77, th: -78, sh: -79, ft: 12, ua: 0, fa: 90 }, b: { t: 78, th: -79, sh: -80, ft: 11, ua: 0, fa: 90 }, anchor: ['elbow', 176, G - 6], go: 'Segura firme', back: 'Respira', slow: 'none', props: ['mat'], time: [1.6, 0, 1.6, 0], hold: true },
    sideplank: { a: { t: 70, th: -70, sh: -71, ft: 20, ua: 0, fa: 92 }, b: { t: 72, th: -72, sh: -73, ft: 18, ua: 0, fa: 92 }, anchor: ['elbow', 176, G - 6], go: 'Segura firme', back: 'Respira', slow: 'none', props: ['mat'], time: [1.6, 0, 1.6, 0], hold: true },
    wheel: { a: { t: 58, th: 2, sh: -90, ft: 0, ua: 24, fa: 24 }, b: { t: 80, th: -40, sh: -90, ft: 0, ua: 86, fa: 86 }, anchor: ['knee', 96, G - 6], go: 'Estende devagar', back: 'Volta', slow: 'go', props: ['mat', 'wheel'] },
    pullover: { a: { t: 34, th: 8, sh: -4, ua: 138, fa: 140 }, b: { t: 34, th: 8, sh: -4, ua: 8, fa: 8 }, anchor: ['ankle', 104, G - 6], go: 'Puxa', back: 'Volta devagar', slow: 'back', cable: [250, 16] },
    revfly: { a: { t: 76, th: 16, sh: -8, frame: 1, uaT: 6, uaP: 90, faT: 14, faP: 60 }, b: { t: 76, th: 16, sh: -8, frame: 1, uaT: 78, uaP: 0, faT: 86, faP: 12 }, anchor: ['ankle', 112, G - 6], go: 'Abre', back: 'Volta devagar', slow: 'back' },
    walk: { walk: true, anchor: ['hip', 118, 120], go: 'Caminha firme', back: 'Caminha firme', slow: 'none', time: [0.55, 0, 0.55, 0] },
    // vista de frente
    lateral: { front: true, a: { ab: 8, el: 0 }, b: { ab: 88, el: 8 }, go: 'Sobe', back: 'Desce devagar', slow: 'back' },
    cross: { front: true, a: { ab: 112, el: 16 }, b: { ab: 22, el: 14 }, go: 'Fecha', back: 'Abre devagar', slow: 'back', cables: true },
    shrug: { front: true, a: { ab: 6, el: 0, shrug: 0 }, b: { ab: 6, el: 0, shrug: 9 }, go: 'Sobe os ombros', back: 'Desce devagar', slow: 'back' },
    abduct: { front: true, seated: true, a: { ab: 6, el: 0, lg: 4 }, b: { ab: 6, el: 0, lg: 30 }, go: 'Abre', back: 'Fecha devagar', slow: 'back' }
  };

  // ---------------- exercícios: padrão, peso na mão, aparelho e acessório ----------------
  const X = {
    supino: ['bench', 'barbell', 'Banco reto', 'Barra com anilhas, pegada um pouco mais larga que os ombros'],
    supino_incl: ['incline', 'dumbbell', 'Banco inclinado a 30–45°', 'Um halter em cada mão'],
    supino_maq: ['machpress', null, 'Máquina de supino sentado', 'Pegadores na altura do peito'],
    supino_decl: ['decline', 'barbell', 'Banco declinado', 'Barra com anilhas'],
    crucifixo: ['fly', 'dumbbell', 'Banco reto', 'Um halter em cada mão, cotovelos levemente dobrados'],
    crossover: ['cross', null, 'Polias altas dos dois lados', 'Pegadores simples'],
    flexao: ['pushup', null, 'No chão, sem aparelho', 'Nenhum (colchonete opcional)'],
    desenv: ['press', 'dumbbell', 'Banco com encosto vertical', 'Um halter em cada mão'],
    arnold: ['press', 'dumbbell', 'Banco com encosto vertical', 'Halteres começando com as palmas para você'],
    elev_lat: ['lateral', 'dumbbell', 'Em pé, sem aparelho', 'Um halter leve em cada mão'],
    elev_frontal: ['frontal', 'dumbbell', 'Em pé, sem aparelho', 'Um halter leve em cada mão'],
    crucifixo_inv: ['revfly', 'dumbbell', 'Em pé, tronco inclinado', 'Um halter leve em cada mão'],
    face_pull: ['facepull', 'cable', 'Polia na altura do rosto', 'Corda'],
    encolhimento: ['shrug', 'dumbbell', 'Em pé, sem aparelho', 'Um halter pesado em cada mão'],
    remada: ['row', 'barbell', 'Em pé, tronco inclinado', 'Barra com anilhas'],
    remada_uni: ['rowuni', 'dumbbell', 'Banco para apoiar a mão e o joelho', 'Um halter'],
    remada_cav: ['row', 'barbell', 'Barra T (cavalinho)', 'Pegador em V'],
    remada_baixa: ['seatrow', 'cable', 'Polia baixa com apoio para os pés', 'Pegador em triângulo'],
    puxada: ['pulldown', 'cable', 'Puxador alto com apoio para as coxas', 'Barra longa, pegada aberta'],
    barra: ['pullup', null, 'Barra fixa', 'Nenhum'],
    pullover: ['pullover', 'cable', 'Polia alta', 'Barra reta ou corda'],
    rosca: ['curl', 'barbell', 'Em pé, sem aparelho', 'Barra reta ou W'],
    rosca_martelo: ['curl', 'hammer', 'Em pé, sem aparelho', 'Um halter em cada mão, polegar para cima'],
    rosca_scott: ['scott', 'barbell', 'Banco Scott', 'Barra W'],
    rosca_punho: ['punho', 'dumbbell', 'Sentado, antebraço apoiado na coxa', 'Um halter leve'],
    triceps_corda: ['pushdown', 'cable', 'Polia alta', 'Corda'],
    triceps_testa: ['skull', 'barbell', 'Banco reto', 'Barra W'],
    triceps_frances: ['french', 'dumbbell1', 'Em pé ou sentado', 'Um halter segurado com as duas mãos'],
    mergulho: ['dip', null, 'Barras paralelas', 'Nenhum'],
    agachamento: ['squat', null, 'Gaiola ou suporte de agachamento', 'Barra com anilhas nas costas'],
    hack: ['hack', null, 'Máquina de agachamento hack', 'Ombreiras da máquina'],
    sumo: ['sumo', 'dumbbell1', 'Em pé, pés afastados e pontas para fora', 'Um halter ou kettlebell entre as pernas'],
    bulgaro: ['split', 'dumbbell', 'Banco atrás de você', 'Um halter em cada mão'],
    afundo: ['lunge', 'dumbbell', 'Em pé, sem aparelho', 'Um halter em cada mão (opcional)'],
    leg_press: ['legpress', null, 'Leg press 45°', 'Anilhas na plataforma'],
    extensora: ['legext', null, 'Cadeira extensora', 'Rolo na frente das canelas'],
    flexora: ['legcurl', null, 'Mesa flexora', 'Rolo atrás dos calcanhares'],
    flexora_pe: ['standcurl', null, 'Flexora em pé', 'Rolo atrás do calcanhar'],
    terra: ['deadlift', 'barbell', 'No chão, barra sobre o meio do pé', 'Barra com anilhas'],
    stiff: ['stiff', 'barbell', 'Em pé, sem aparelho', 'Barra ou halteres'],
    elev_pelvica: ['thrust', 'hipbar', 'Banco atrás das costas', 'Barra com proteção no quadril'],
    abdutora: ['abduct', null, 'Cadeira abdutora', 'Almofadas do lado de fora dos joelhos'],
    panturrilha: ['calf', 'dumbbell', 'Degrau ou step', 'Halteres (opcional)'],
    pant_sentado: ['seatcalf', null, 'Panturrilha sentado', 'Almofada sobre as coxas'],
    kettlebell: ['swing', 'kb', 'Em pé, pés na largura dos ombros', 'Kettlebell'],
    fazendeiro: ['walk', 'dumbbell', 'Espaço livre para caminhar', 'Um halter pesado em cada mão'],
    prancha: ['plank', null, 'No chão', 'Colchonete'],
    prancha_lat: ['sideplank', null, 'No chão', 'Colchonete'],
    abdominal: ['crunch', null, 'No chão', 'Colchonete'],
    elev_pernas: ['legraise', null, 'No chão ou banco', 'Colchonete'],
    roda: ['wheel', null, 'No chão, de joelhos', 'Roda abdominal']
  };

  // ---------------- cinemática ----------------
  function pose(pat, t) {
    const out = Object.assign({}, DEF);
    const A = Object.assign({}, DEF, pat.a), B = Object.assign({}, DEF, pat.b);
    Object.keys(Object.assign({}, A, B)).forEach((k) => { const a = A[k] ?? DEF[k], b = B[k] ?? DEF[k]; out[k] = typeof a === 'number' && typeof b === 'number' ? lerp(a, b, t) : a; });
    // equilíbrio: inclina o tronco o quanto for preciso para a barra ficar sobre o meio do pé em todo o caminho
    if (pat.balance) { let lo = -10, hi = 70; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2, j = solve(pat, Object.assign({}, out, { t: m }), 0); if (j.neck[0] - 3 - (j.L1.an[0] + 5) > 0) hi = m; else lo = m; } out.t = (lo + hi) / 2; }
    return out;
  }
  function solve(pat, q, phase) {
    const Lr = LEN;
    if (pat.walk) {
      const s = Math.sin(phase * Math.PI * 2);
      q = Object.assign({}, DEF, { t: 4, th: 24 * s, sh: -8 - Math.max(0, -s) * 26, thF: -24 * s, shF: -8 - Math.max(0, s) * 26, ua: 0, fa: 0, uaF: 0, faF: 0 });
    }
    const hip = [0, 0];
    const neck = add(hip, [Math.sin(rad(q.t)) * Lr.T, -Math.cos(rad(q.t)) * Lr.T]);
    const head = add(neck, [Math.sin(rad(q.t + q.hd)) * Lr.NH, -Math.cos(rad(q.t + q.hd)) * Lr.NH]);
    const sho = add(neck, [-Math.sin(rad(q.t)) * 6, Math.cos(rad(q.t)) * 6]);
    const arm = (ua, fa, sU, sF, ab, abRef) => {
      let A = ua, s = sU;
      if (ab != null && abRef != null) { const pr = armProj(abRef, ab); A = pr.a; s = pr.s; }
      const el = add(sho, dirL(A, Lr.UA * s)), wr = add(el, dirL(fa, Lr.FA * sF));
      return { el, wr, hd: add(wr, dirL(fa + (q.ha || 0), 5)) };
    };
    // braço em 3D (tronco como referência, ou o mundo com frame: 1) projetado na vista lateral
    const arm3 = () => {
      const u = q.frame ? [0, -1] : [Math.sin(rad(q.t)), -Math.cos(rad(q.t))], f = [-u[1], u[0]];
      const toW = (v) => [u[0] * v[0] + f[0] * v[1], u[1] * v[0] + f[1] * v[1]];
      const ua = G3(q.uaT, q.uaP), fa = q.faT != null ? G3(q.faT, q.faP) : (() => { const w = dirL(q.fa, 1); return [w[0] * u[0] + w[1] * u[1], w[0] * f[0] + w[1] * f[1], 0]; })();
      const el = add(sho, toW(ua).map((v) => v * Lr.UA)), wr = add(el, toW(fa).map((v) => v * Lr.FA));
      const dF = toW(fa); q._el = Math.acos(Math.max(-1, Math.min(1, ua[0] * fa[0] + ua[1] * fa[1] + ua[2] * fa[2]))) * 180 / Math.PI; q._sh = q.uaT;
      return { el, wr, hd: add(wr, [dF[0] * 5, dF[1] * 5]) };
    };
    const near = q.uaT != null ? arm3() : arm(q.ua, q.fa, q.sUA, q.sFA, pat.a && pat.a.ab != null ? q.ab : null, q.abRef);
    const far = q.uaT != null ? near : arm(q.uaF ?? q.ua, q.faF ?? q.fa, q.sUA, q.sFA, pat.a && pat.a.ab != null ? q.ab : null, q.abRef);
    const leg = (th, sh, ft) => { const kn = add(hip, dirL(th, Lr.TH)), an = add(kn, dirL(sh, Lr.SH)), to = add(an, dirL(ft, Lr.FT)); return { kn, an, to }; };
    const L1 = leg(q.th, q.sh, q.ft), L2 = leg(q.thF ?? q.th, q.shF ?? q.sh, q.ftF ?? q.ft);
    const J = { hip, neck, head, sho, near, far, L1, L2 };
    // âncora
    const [j, x, y] = pat.anchor;
    const ref = { ankle: L1.an, ankleF: L2.an, toe: L1.to, hip, neck, wrist: near.wr, elbow: near.el, knee: L1.kn }[j];
    const off = [x - ref[0], y - ref[1]];
    const mv = (p) => add(p, off);
    return { hip: mv(hip), neck: mv(neck), head: mv(head), sho: mv(sho), near: { el: mv(near.el), wr: mv(near.wr), hd: mv(near.hd) }, far: { el: mv(far.el), wr: mv(far.wr), hd: mv(far.hd) }, L1: { kn: mv(L1.kn), an: mv(L1.an), to: mv(L1.to) }, L2: { kn: mv(L2.kn), an: mv(L2.an), to: mv(L2.to) }, q };
  }

  // ---------------- desenho ----------------
  const pt = (p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1);
  const line = (a, b, c, w, extra = '') => `<path d="M${pt(a)} L${pt(b)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none" ${extra}></path>`;
  const plate = (p, r = 16) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}" fill="${COL.iron}"></circle><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r * 0.28}" fill="${COL.steel}"></circle>`;
  const dumb = (p, ang = 0, vert = false) => `<g transform="translate(${pt(p)}) rotate(${(vert ? ang : ang + 90).toFixed(1)})"><rect x="-2" y="-9" width="4" height="18" rx="2" fill="${COL.steel}"></rect><rect x="-5.5" y="-13" width="11" height="6" rx="2.5" fill="${COL.iron}"></rect><rect x="-5.5" y="7" width="11" height="6" rx="2.5" fill="${COL.iron}"></rect></g>`;
  const shoe = (an, to, c) => { const dx = to[0] - an[0], dy = to[1] - an[1], a = Math.atan2(dy, dx) * 180 / Math.PI; return `<g transform="translate(${pt(an)}) rotate(${a.toFixed(1)})"><path d="M-6 -5 Q-7 5 0 6 L17 6 Q20 6 19 1 Q18 -5 10 -5 Z" fill="${c}"></path></g>`; };

  function hlFor(m, J, fac) {
    // faixa listrada sobre o músculo trabalhado
    const S = 'url(#mvStripe)';
    const tor = (u0, u1, side, w) => { const a = [lerp(J.hip[0], J.neck[0], u0), lerp(J.hip[1], J.neck[1], u0)], b = [lerp(J.hip[0], J.neck[0], u1), lerp(J.hip[1], J.neck[1], u1)]; const nx = -(J.neck[1] - J.hip[1]), ny = J.neck[0] - J.hip[0], n = Math.hypot(nx, ny) || 1, o = side * 7 * fac; const sh = [nx / n * o, ny / n * o]; return line(add(a, sh), add(b, sh), S, w); };
    switch (m) {
      case 'biceps': case 'triceps': return line(J.near.el, J.sho, S, 9);
      case 'antebraco': return line(J.near.el, J.near.wr, S, 8);
      case 'ombros': return `<circle cx="${J.sho[0].toFixed(1)}" cy="${J.sho[1].toFixed(1)}" r="9" fill="${S}"></circle>`;
      case 'peito': return tor(0.62, 0.92, -1, 12);
      case 'abdomen': return tor(0.15, 0.55, -1, 12);
      case 'dorsais': return tor(0.45, 0.85, 1, 13);
      case 'lombar': return tor(0.08, 0.38, 1, 12);
      case 'trapezio': return line(J.sho, J.neck, S, 10);
      case 'gluteos': return `<circle cx="${(J.hip[0] - 5 * fac).toFixed(1)}" cy="${(J.hip[1] + 2).toFixed(1)}" r="10" fill="${S}"></circle>`;
      case 'quadriceps': case 'posteriores': return line(J.hip, J.L1.kn, S, 12);
      case 'panturrilha': return line(J.L1.kn, J.L1.an, S, 10);
      default: return '';
    }
  }

  function propsBack(pat, J) {
    const out = [];
    const ps = pat.props || [];
    const has = (n) => ps.includes(n);
    if (has('mat')) out.push(`<rect x="30" y="${G - 3}" width="200" height="5" rx="2.5" fill="${COL.mat}"></rect>`);
    if (has('bench') || has('pronebench')) out.push(`<rect x="72" y="${J.hip[1] + 8}" width="110" height="9" rx="4" fill="${COL.bench}"></rect><rect x="84" y="${J.hip[1] + 17}" width="6" height="${G - J.hip[1] - 17}" fill="${COL.steel}"></rect><rect x="164" y="${J.hip[1] + 17}" width="6" height="${G - J.hip[1] - 17}" fill="${COL.steel}"></rect>`);
    if (has('inclinebench')) out.push(`<path d="M${pt(add(J.hip, [6, 9]))} L${pt(add(J.neck, [8, 12]))}" stroke="${COL.bench}" stroke-width="9" stroke-linecap="round"></path><rect x="${J.hip[0] - 4}" y="${J.hip[1] + 8}" width="34" height="8" rx="4" fill="${COL.bench}"></rect><rect x="${J.hip[0] + 4}" y="${J.hip[1] + 16}" width="6" height="${G - J.hip[1] - 16}" fill="${COL.steel}"></rect>`);
    if (has('declinebench')) out.push(`<path d="M${pt(add(J.hip, [4, 9]))} L${pt(add(J.neck, [2, 12]))}" stroke="${COL.bench}" stroke-width="9" stroke-linecap="round"></path><rect x="${J.hip[0]}" y="${J.hip[1] + 14}" width="6" height="${G - J.hip[1] - 14}" fill="${COL.steel}"></rect>`);
    if (has('seat') || has('legpressseat')) out.push(`<rect x="${J.hip[0] - 18}" y="${J.hip[1] + 7}" width="40" height="8" rx="4" fill="${COL.bench}"></rect><rect x="${J.hip[0] - 2}" y="${J.hip[1] + 15}" width="6" height="${G - J.hip[1] - 15}" fill="${COL.steel}"></rect>`);
    if (has('backrest')) out.push(`<rect x="${J.hip[0] - 22}" y="${J.hip[1] - 62}" width="8" height="70" rx="4" fill="${COL.bench}"></rect>`);
    if (has('legpressseat')) out.push(`<path d="M${pt(add(J.hip, [-8, 6]))} L${pt(add(J.neck, [-6, 8]))}" stroke="${COL.bench}" stroke-width="9" stroke-linecap="round"></path>`);
    if (has('floorseat')) out.push(`<rect x="${J.hip[0] - 22}" y="${J.hip[1] + 7}" width="44" height="7" rx="3.5" fill="${COL.bench}"></rect>`);
    if (has('thrustbench')) out.push(`<rect x="38" y="${J.neck[1] + 6}" width="52" height="10" rx="4" fill="${COL.bench}"></rect><rect x="58" y="${J.neck[1] + 16}" width="8" height="${G - J.neck[1] - 16}" fill="${COL.steel}"></rect>`);
    if (has('supportbench')) out.push(`<rect x="${J.far.wr[0] - 30}" y="${J.far.wr[1] + 4}" width="70" height="9" rx="4" fill="${COL.bench}"></rect><rect x="${J.far.wr[0] - 2}" y="${J.far.wr[1] + 13}" width="6" height="${G - J.far.wr[1] - 13}" fill="${COL.steel}"></rect>`);
    if (has('rearbench')) out.push(`<rect x="${J.L2.to[0] - 30}" y="${J.L2.an[1] + 2}" width="44" height="9" rx="4" fill="${COL.bench}"></rect><rect x="${J.L2.to[0] - 12}" y="${J.L2.an[1] + 11}" width="6" height="${G - J.L2.an[1] - 11}" fill="${COL.steel}"></rect>`);
    if (has('step')) out.push(`<rect x="112" y="${G - 3}" width="44" height="6" rx="2" fill="${COL.bench}"></rect>`);
    if (has('bars')) out.push(`<rect x="${J.near.wr[0] - 34}" y="${J.near.wr[1] + 3}" width="68" height="6" rx="3" fill="${COL.steel}"></rect><rect x="${J.near.wr[0] - 30}" y="${J.near.wr[1] + 9}" width="5" height="${G - J.near.wr[1] - 9}" fill="${COL.steel}"></rect><rect x="${J.near.wr[0] + 25}" y="${J.near.wr[1] + 9}" width="5" height="${G - J.near.wr[1] - 9}" fill="${COL.steel}"></rect>`);
    if (has('pullbar')) out.push(`<rect x="40" y="36" width="180" height="6" rx="3" fill="${COL.steel}"></rect><rect x="40" y="36" width="6" height="${G - 36}" fill="${COL.steel}"></rect><rect x="214" y="36" width="6" height="${G - 36}" fill="${COL.steel}"></rect>`);
    if (has('hackplate')) out.push(`<path d="M${J.L1.an[0] - 20} ${J.L1.an[1] + 12} L${J.L1.an[0] + 30} ${J.L1.an[1] + 4}" stroke="${COL.bench}" stroke-width="7" stroke-linecap="round"></path>`);
    return out.join('');
  }
  function propsFront(pat, J, eq) {
    const out = [], ps = pat.props || [], has = (n) => ps.includes(n);
    const W = J.near.wr, H = J.near.hd;
    if (pat.cable) out.push(`<circle cx="${pat.cable[0]}" cy="${pat.cable[1]}" r="7" fill="${COL.steel}"></circle>${line(pat.cable, W, COL.cable, 1.6)}`);
    if (pat.bar) out.push(line(add(W, [-26, 0]), add(W, [26, 0]), COL.steel, 4));
    if (has('kneepad')) out.push(`<rect x="${J.L1.kn[0] - 8}" y="${J.L1.kn[1] - 16}" width="18" height="9" rx="4.5" fill="${COL.pad}"></rect>`);
    if (has('shinpad') || has('heelpad')) { const a = J.L1.an; out.push(`<circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="7" fill="${COL.pad}"></circle>`); }
    if (has('thighpad')) out.push(`<rect x="${J.L1.kn[0] - 14}" y="${J.L1.kn[1] - 14}" width="24" height="8" rx="4" fill="${COL.pad}"></rect>`);
    if (has('scottpad')) out.push(line(add(J.sho, [6, 10]), add(J.near.el, [2, 8]), COL.pad, 9));
    if (has('handles')) out.push(`<rect x="${W[0] - 3}" y="${W[1] - 12}" width="6" height="24" rx="3" fill="${COL.steel}"></rect>`);
    if (has('legplate')) { const a = J.L1.to, b = J.L1.an, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; out.push(`<g transform="translate(${pt(m)}) rotate(-34)"><rect x="-4" y="-26" width="8" height="52" rx="3" fill="${COL.bench}"></rect></g>`); }
    if (has('hackpad')) out.push(`<rect x="${J.sho[0] - 6}" y="${J.sho[1] - 8}" width="14" height="10" rx="4" fill="${COL.pad}"></rect>`);
    if (has('wheel')) out.push(`<circle cx="${W[0].toFixed(1)}" cy="${(G - 10).toFixed(1)}" r="10" fill="${COL.iron}"></circle><circle cx="${W[0].toFixed(1)}" cy="${(G - 10).toFixed(1)}" r="3" fill="${COL.steel}"></circle>`);
    if (has('backbar')) out.push(plate(add(J.neck, [-3, 4]), 17));
    if (eq === 'barbell') out.push(plate(W, Math.max(16, Math.min(24, G - W[1] - 1))));
    if (eq === 'dumbbell') out.push(dumb(H, 0, false));
    if (eq === 'hammer') out.push(dumb(H, (J.q.fa || 0) * -1 + 180, true));
    if (eq === 'dumbbell1') out.push(dumb(H, 0, true));
    if (eq === 'kb') out.push(`<g transform="translate(${pt(H)})"><path d="M-6 0 Q-6 -9 0 -9 Q6 -9 6 0" fill="none" stroke="${COL.iron}" stroke-width="3"></path><circle cx="0" cy="8" r="9" fill="${COL.iron}"></circle></g>`);
    if (eq === 'hipbar') out.push(plate(add(J.hip, [4, -12]), 17));
    if (eq === 'cable' && !pat.bar) out.push(`<rect x="${W[0] - 4}" y="${W[1] - 4}" width="8" height="8" rx="2" fill="${COL.iron}"></rect>`);
    return out.join('');
  }

  function figureSide(pat, J, eq, mus) {
    const q = J.q, fac = 1;
    const head = J.head, faceDir = Math.sin(rad(q.t + q.hd)) >= -0.2 ? 1 : -1;
    const lying = Math.abs(Math.abs(q.t) - 90) < 25;
    const eyeOff = lying ? [faceDir * 2, q.t < 0 ? -5 : -5] : [faceDir * 6, -2];
    const parts = [];
    parts.push(propsBack(pat, J));
    // membros de trás
    parts.push(line(J.hip, J.L2.kn, COL.shortsF, 17), line(J.L2.kn, J.L2.an, COL.skinF, 14), shoe(J.L2.an, J.L2.to, COL.shoe));
    parts.push(line(J.sho, J.far.el, COL.skinF, 12), line(J.far.el, J.far.wr, COL.skinF, 11), `<circle cx="${J.far.wr[0].toFixed(1)}" cy="${J.far.wr[1].toFixed(1)}" r="6.4" fill="${COL.handF}"></circle>`);
    // tronco, cabeça
    parts.push(line(J.hip, J.neck, COL.shirt, 28));
    parts.push(`<circle cx="${J.hip[0].toFixed(1)}" cy="${J.hip[1].toFixed(1)}" r="13" fill="${COL.shorts}"></circle>`);
    parts.push(line(J.neck, head, COL.skin, 9));
    parts.push(`<circle cx="${head[0].toFixed(1)}" cy="${head[1].toFixed(1)}" r="${LEN.HR}" fill="${COL.skin}"></circle><circle cx="${(head[0] + eyeOff[0]).toFixed(1)}" cy="${(head[1] + eyeOff[1]).toFixed(1)}" r="5.2" fill="#fff"></circle><circle cx="${(head[0] + eyeOff[0] + faceDir * 1.4).toFixed(1)}" cy="${(head[1] + eyeOff[1] - 0.6).toFixed(1)}" r="2.8" fill="${COL.iron}"></circle><ellipse cx="${(head[0] + eyeOff[0] + faceDir * 6).toFixed(1)}" cy="${(head[1] + eyeOff[1] + 6).toFixed(1)}" rx="2.6" ry="3.4" fill="#F0BD43"></ellipse>`);
    // perna e braço da frente
    parts.push(line(J.hip, J.L1.kn, COL.shorts, 17), line(J.L1.kn, J.L1.an, COL.skin, 14), shoe(J.L1.an, J.L1.to, COL.shoe));
    parts.push(hlFor(mus, J, fac));
    parts.push(line(J.sho, J.near.el, COL.skin, 12), line(J.near.el, J.near.wr, COL.skin, 11));
    if (mus === 'biceps' || mus === 'triceps' || mus === 'antebraco') parts.push(hlFor(mus, J, fac));
    parts.push(propsFront(pat, J, eq));
    parts.push(`<circle cx="${J.near.wr[0].toFixed(1)}" cy="${J.near.wr[1].toFixed(1)}" r="6.8" fill="${COL.hand}"></circle>`);
    return parts.join('');
  }

  function figureFront(pat, q, eq, mus) {
    const cx = 130, seated = !!pat.seated, hipY = seated ? 160 : 140, neckY = hipY - 62 - (q.shrug || 0) * 0;
    const shY = neckY + 6 - (q.shrug || 0), parts = [];
    const S = 'url(#mvStripe)';
    if (pat.cables) parts.push(`<circle cx="14" cy="16" r="7" fill="${COL.steel}"></circle><circle cx="246" cy="16" r="7" fill="${COL.steel}"></circle>`);
    if (seated) parts.push(`<rect x="${cx - 34}" y="${hipY + 8}" width="68" height="9" rx="4" fill="${COL.bench}"></rect><rect x="${cx - 3}" y="${hipY + 17}" width="6" height="${G - hipY - 17}" fill="${COL.steel}"></rect>`);
    // pernas
    const lg = q.lg || 2;
    [-1, 1].forEach((s) => {
      const hp = [cx + s * 10, hipY];
      if (seated) {
        const kn = add(hp, [s * Math.sin(rad(lg)) * 26, 14]), an = add(kn, [0, 40]);
        parts.push(line(hp, kn, COL.shorts, 18), line(kn, an, COL.skin, 14), `<ellipse cx="${an[0].toFixed(1)}" cy="${(an[1] + 3).toFixed(1)}" rx="9" ry="5" fill="${COL.shoe}"></ellipse>`);
        parts.push(`<rect x="${(kn[0] + s * 8 - 4).toFixed(1)}" y="${(kn[1] - 10).toFixed(1)}" width="8" height="20" rx="4" fill="${COL.pad}"></rect>`);
        if (mus === 'gluteos') parts.push(line(hp, kn, S, 12));
      } else {
        const kn = add(hp, [s * 4, 44]), an = add(kn, [s * 2, 42]);
        parts.push(line(hp, kn, COL.shorts, 17), line(kn, an, COL.skin, 14), `<ellipse cx="${(an[0] + s * 3).toFixed(1)}" cy="${(an[1] + 3).toFixed(1)}" rx="10" ry="5" fill="${COL.shoe}"></ellipse>`);
      }
    });
    // tronco
    parts.push(`<rect x="${cx - 20}" y="${neckY}" width="40" height="${hipY - neckY + 6}" rx="16" fill="${COL.shirt}"></rect><rect x="${cx - 19}" y="${hipY - 8}" width="38" height="18" rx="8" fill="${COL.shorts}"></rect>`);
    if (mus === 'peito') parts.push(`<rect x="${cx - 15}" y="${neckY + 10}" width="30" height="16" rx="7" fill="${S}"></rect>`);
    if (mus === 'trapezio') parts.push(line([cx - 14, shY + 2], [cx + 14, shY + 2], S, 9));
    // cabeça
    const hy = neckY - 20 - (q.shrug || 0) * 0.3;
    parts.push(line([cx, neckY + 4], [cx, hy], COL.skin, 10), `<circle cx="${cx}" cy="${hy}" r="${LEN.HR}" fill="${COL.skin}"></circle><circle cx="${cx - 5.5}" cy="${hy - 2}" r="4.6" fill="#fff"></circle><circle cx="${cx + 5.5}" cy="${hy - 2}" r="4.6" fill="#fff"></circle><circle cx="${cx - 5.5}" cy="${hy - 3}" r="2.4" fill="${COL.iron}"></circle><circle cx="${cx + 5.5}" cy="${hy - 3}" r="2.4" fill="${COL.iron}"></circle><ellipse cx="${cx}" cy="${hy + 5}" rx="2.4" ry="3" fill="#F0BD43"></ellipse>`);
    // braços
    [-1, 1].forEach((s) => {
      const sh = [cx + s * 20, shY], ab = q.ab || 0, el = add(sh, [s * Math.sin(rad(ab)) * LEN.UA, Math.cos(rad(ab)) * LEN.UA]);
      const fa = ab + (q.el || 0), wr = add(el, [s * Math.sin(rad(fa)) * LEN.FA, Math.cos(rad(fa)) * LEN.FA]);
      parts.push(line(sh, el, COL.skin, 12), line(el, wr, COL.skin, 11));
      if (mus === 'ombros') parts.push(`<circle cx="${sh[0]}" cy="${sh[1]}" r="9" fill="${S}"></circle>`);
      if (mus === 'peito' && pat.cables) parts.push('');
      if (pat.cables) parts.push(line([s > 0 ? 246 : 14, 16], wr, COL.cable, 1.6));
      if (eq === 'dumbbell') parts.push(dumb(wr, 0, true));
      parts.push(`<circle cx="${wr[0].toFixed(1)}" cy="${wr[1].toFixed(1)}" r="6.8" fill="${COL.hand}"></circle>`);
    });
    return parts.join('');
  }

  const DEFS = `<defs><pattern id="mvStripe" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#F0BD43"></rect><rect width="2.6" height="6" fill="#FFFFFF" opacity="0.75"></rect></pattern></defs>`;

  // ---------------- tempo e fases ----------------
  const ease = (x) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  function timeline(pat) {
    const tt = pat.time || (pat.slow === 'go' ? [1.8, 0.45, 0.9, 0.5] : [0.9, 0.45, 1.8, 0.5]);
    return { go: tt[0], hold: tt[1], back: tt[2], rest: tt[3], total: tt[0] + tt[1] + tt[2] + tt[3] };
  }
  function at(pat, sec) {
    const T = timeline(pat);
    let x = sec % T.total;
    if (pat.walk) return { t: 0, phase: x / T.total, label: pat.go };
    if (x < T.go) return { t: ease(x / T.go), label: pat.go, k: 'go' };
    x -= T.go; if (x < T.hold) return { t: 1, label: pat.hold ? pat.go : 'Segura', k: 'hold' };
    x -= T.hold; if (x < T.back) return { t: 1 - ease(x / T.back), label: pat.back, k: 'back' };
    return { t: 0, label: pat.hold ? pat.back : 'De novo', k: 'rest' };
  }

  function frame(id, sec, opts = {}) {
    const x = X[id]; if (!x) return '';
    const pat = P[x[0]], eq = x[1], mus = opts.muscle || (window.PD && window.PD.EX[id] ? window.PD.EX[id].prim : '');
    const s = at(pat, sec);
    let body;
    if (pat.front) {
      const qf = pose(pat, pat.start === 'b' ? 1 - s.t : s.t), sk = window.PMoveSkin, ex = window.PD && window.PD.EX[id];
      body = sk && sk.front ? sk.front(pat, qf, eq, { prim: mus, sec: opts.sec || (ex && ex.sec) || [], effort: s.k === 'rest' ? 0 : s.t }, { dumb, line, COL, LEN, G }) : figureFront(pat, qf, eq, mus);
    }
    else {
      const q = pose(pat, s.t), J = solve(pat, q, s.phase || 0);
      const sk = window.PMoveSkin, ex = window.PD && window.PD.EX[id];
      body = sk ? sk.side(pat, J, eq, { prim: mus, sec: opts.sec || (ex && ex.sec) || [], effort: s.k === 'rest' ? 0 : s.t, k: s.k }, { propsBack, propsFront, shoe, COL, LEN }) : figureSide(pat, J, eq, mus);
    }
    return { svg: body, label: s.label, k: s.k };
  }
  const svgFor = (id, sec, opts) => { const f = frame(id, sec, opts); return `<svg viewBox="0 0 260 240" role="img" aria-label="Animação do movimento">${DEFS}<rect x="0" y="${G}" width="260" height="2" fill="currentColor" opacity="0.12"></rect><g class="mvfig">${f.svg}</g></svg>`; };

  // ---------------- player (laço que dorme ao pausar ou sair da tela) ----------------
  let cur = null;
  function mount(el) {
    if (cur && cur.el === el) return;
    stop();
    const id = el.dataset.ex; if (!X[id]) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const st = { el, id, t0: performance.now(), off: 0, paused: reduce, raf: 0, last: '' };
    el.innerHTML = window.PPAL ? window.PPAL.map(svgFor(id, 0)) : svgFor(id, 0);
    const g = el.querySelector('.mvfig'), lab = document.getElementById('mv-phase'), btn = document.getElementById('mv-pause');
    const draw = (sec) => { const f = frame(id, sec); g.innerHTML = window.PPAL ? window.PPAL.map(f.svg) : f.svg; if (lab && f.label !== st.last) { st.last = f.label; lab.textContent = f.label; } };
    const loop = (now) => { st.raf = 0; if (!document.body.contains(el)) { stop(); return; } if (!st.paused && !document.hidden) { draw((now - st.t0) / 1000 + st.off); } st.raf = requestAnimationFrame(loop); if (st.paused) { cancelAnimationFrame(st.raf); st.raf = 0; } };
    st.toggle = () => { st.paused = !st.paused; if (st.paused) { st.off += (performance.now() - st.t0) / 1000; } else { st.t0 = performance.now(); if (!st.raf) st.raf = requestAnimationFrame(loop); } if (btn) { btn.setAttribute('aria-pressed', String(st.paused)); btn.setAttribute('aria-label', st.paused ? 'Continuar animação' : 'Pausar animação'); btn.innerHTML = st.paused ? '▶' : '❚❚'; } };
    if (btn) { btn.onclick = st.toggle; btn.innerHTML = st.paused ? '▶' : '❚❚'; }
    draw(reduce ? timeline(P[X[id][0]]).go + 0.1 : 0);
    if (!st.paused) st.raf = requestAnimationFrame(loop);
    cur = st;
  }
  function stop() { if (cur && cur.raf) cancelAnimationFrame(cur.raf); cur = null; }
  document.addEventListener('visibilitychange', () => { if (cur && !document.hidden && !cur.paused && !cur.raf) { cur.t0 = performance.now(); cur.raf = requestAnimationFrame(function l(n) { cur && (cur.raf = 0); }); } });
  function bind() { const el = document.querySelector('#app [data-mv]'); if (el) mount(el); else stop(); }

  window.PMove = { P, X, DEF, LEN, pose, solve, svgFor, frame, bind, has: (id) => !!X[id], meta: (id) => X[id], timeline: (id) => X[id] ? timeline(P[X[id][0]]) : null };
})();

// Pulse — paleta Riso (amarelo #D8DB0B, azul #2A87B8, cobalto #162DE6, preto #1A1A1A) com filtro de risografia.
// "Original" volta às cores de antes. A escolha fica salva no aparelho.
window.PPAL = (function () {
  const KEY = 'pulse.palette';
  let mode = 'riso';
  try { mode = localStorage.getItem(KEY) || 'riso'; } catch (er) { }
  const H = document.documentElement;
  const apply = () => { H.dataset.palette = mode; const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = mode === 'riso' ? '#141414' : '#131316'; };
  apply();
  // cores fixas espalhadas pelas telas (SVG e estilos em linha) → tintas da risografia
  const PAIRS = [
    ['#FF9F0A;color:#fff', '#D8DB0B;color:#141414'],
    ['#2F54EB', '#162DE6'], ['#2441C4', '#1124B8'], ['#10226B', '#0B1A80'], ['#0B1850', '#081260'],
    ['#FF8A7A', '#D8DB0B'], ['#E56A5B', '#AEB10A'], ['#FFB3A6', '#E6E86A'], ['#FFD9CC', '#ECEE9A'],
    ['#8FA6FF', '#4FA3CF'], ['#9FB2FF', '#4FA3CF'], ['#7E93EC', '#2A87B8'], ['#C9D3FF', '#2A3A44'],
    ['#F0BD43', '#D8DB0B'], ['#0AB4E6', '#2A87B8'],
    ['rgba(47,84,235,', 'rgba(22,45,230,'], ['rgba(255,138,122,', 'rgba(216,219,11,'], ['rgba(143,166,255,', 'rgba(79,163,207,']
  ];
  const TO = Object.fromEntries(PAIRS.map(([a, b]) => [a.toLowerCase(), b]));
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const RX = new RegExp(PAIRS.map(([a]) => esc(a)).join('|'), 'gi');
  const map = (s) => (mode === 'riso' && typeof s === 'string') ? s.replace(RX, (m) => TO[m.toLowerCase()] || m) : s;
  return {
    riso: () => mode === 'riso', on: () => mode === 'riso', mode: () => mode, map,
    set(m) { mode = m === 'orig' ? 'orig' : 'riso'; try { localStorage.setItem(KEY, mode); } catch (er) { } apply(); }
  };
})();

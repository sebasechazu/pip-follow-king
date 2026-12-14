// ============================================================
//  MINIMAPA, MAPA GRANDE Y MENÚ DESPLEGABLE
//  La maqueta de la galería (19-muestra.js) se llama desde acá.
// ============================================================

// Los colores de las casillas de los mapas (plano del centro y minimapa): lo que no está en la tabla es pasto.
const MAPA_COL = { '#': '#4b5263', '.': '#5fae4a', ',': '#d9b779', '_': '#8fd8ff', v: '#2f7fe0', V: '#ffd23c', h: '#b5533c', H: '#16b5a4', u: '#3d8fd1', l: '#ffd23c', w: '#8a8f9a', t: '#2f7a34', p: '#2f7a34', s: '#8a5a2b', P: '#d9b779', '~': '#3d8fd1', b: '#2f7a34', r: '#8a8f9a', o: '#8a5a2b', c: '#8a5a2b', O: '#4b5263', j: '#8a8f9a' };
const mapaFilas = (s) => s.map;

// El minimapa: la región actual con el terreno simplificado (los colores del plano del centro, sin detalles).
// Solo las pantallas visitadas; el resto queda oscuro. La actual con borde y Pip como punto.
const mmScreens = () => {
  if (!S || !S.screens.length) return [];
  const z = S.screen ? zoneOf(S.screen) : 0, list = S.screens.filter(s => zoneOf(s) === z);
  return list.length ? list : S.screens;
};
function minimapaGeo(W, H) {
  const list = mmScreens(), p = W * 0.05;
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const s of list) { x0 = Math.min(x0, s.sx); x1 = Math.max(x1, s.sx); z0 = Math.min(z0, s.sz); z1 = Math.max(z1, s.sz); }
  const cols = Math.max(1, x1 - x0 + 1), rows = Math.max(1, z1 - z0 + 1);
  const c = Math.min((W - p * 2) / cols, (H - p * 2) / rows);
  return { c, ox: (W - c * cols) / 2, oy: (H - c * rows) / 2, x0, z0, list };
}
function mmPunto(g, cx, cy, r, color, borde) {
  g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fillStyle = color; g.fill();
  g.lineWidth = Math.max(1, r * 0.35); g.strokeStyle = borde; g.stroke();
}
function minimapaTerreno(g, W, H) {   // las pantallas: visitadas con su terreno, el resto oscuro; la actual con borde
  const { c, ox, oy, x0, z0, list } = minimapaGeo(W, H);
  for (const s of list) {
    const x = ox + (s.sx - x0) * c, y = oy + (s.sz - z0) * c, vista = S.visited.includes(s.id), selva = s.kind === 'selva', des = s.kind === 'desierto', pir = s.kind === 'piramide', nie = s.kind === 'nieve', cast = s.kind === 'castillo', cos = s.kind === 'costa', fort = s.kind === 'fortaleza';
    if (vista) {
      const m = mapaFilas(s), tw = c / SW, th = c / SH;   // una casilla es un rectángulo de color plano
      for (let r = 0; r < SH; r++) for (let k = 0; k < SW; k++) {
        const ch = m[r][k];
        if (selva) g.fillStyle = ch === '.' ? '#3b7a34' : (ch === '#' || ch === 't') ? '#224d20' : (MAPA_COL[ch] || '#3b7a34');
        else if (des) g.fillStyle = ch === '.' ? '#d9b574' : ch === ',' ? '#b88b4a' : ch === 'b' ? '#8a7a3a' : (ch === '#' || ch === 't' || ch === 'r') ? '#9c6638' : (MAPA_COL[ch] || '#d9b574');
        else if (pir) g.fillStyle = ch === '#' ? '#5c4324' : ch === 'X' ? '#f2a03d' : ch === '.' ? '#8a6c44' : (MAPA_COL[ch] || '#8a6c44');
        else if (nie) g.fillStyle = ch === '.' ? '#e9f1fc' : ch === ',' ? '#9fb0c6' : ch === '_' ? '#8fd8ff' : (ch === '#' || ch === 't') ? '#4f7a68' : (MAPA_COL[ch] || '#e9f1fc');
        else if (cast) g.fillStyle = ch === '#' ? '#263a52' : ch === '_' ? '#8fd8ff' : ch === '.' ? '#4f6d8f' : (MAPA_COL[ch] || '#4f6d8f');
        else if (cos) g.fillStyle = ch === '.' ? '#f2dfc0' : ch === ',' ? '#c6a26d' : (ch === '#' || ch === 't') ? '#3f8a4a' : (MAPA_COL[ch] || '#f2dfc0');
        else if (fort) g.fillStyle = ch === '#' ? '#1e3852' : ch === 'v' ? '#2f7fe0' : ch === '.' ? '#3d6688' : (MAPA_COL[ch] || '#3d6688');
        else g.fillStyle = MAPA_COL[ch] || MAPA_COL['.'];
        g.fillRect(x + k * tw, y + r * th, tw + 0.5, th + 0.5);
      }
    } else { g.fillStyle = '#1b2030'; g.fillRect(x + 1, y + 1, c - 2, c - 2); }
    g.lineWidth = 1; g.strokeStyle = vista ? '#e6ebf7' : '#454d66'; g.strokeRect(x + 1.5, y + 1.5, c - 3, c - 3);
    if (s.id === S.screen.id) { g.lineWidth = Math.max(2, c * 0.1); g.strokeStyle = '#ffd23c'; g.strokeRect(x + 1, y + 1, c - 2, c - 2); }
  }
}
function minimapaMarcas(g, W, H) {   // Pip, los portales que se vieron y la sala del jefe
  const { c, ox, oy, x0, z0, list } = minimapaGeo(W, H), scr = S.screen;
  for (const s of list) {
    if (!S.visited.includes(s.id)) continue;   // lo que no se vio no aparece
    const x = ox + (s.sx - x0) * c, y = oy + (s.sz - z0) * c;
    if (s.portal) mmPunto(g, x + clamp((s.portal.x - s.ox) / SW, 0, 1) * c, y + clamp((s.portal.z - s.oz) / SH, 0, 1) * c, c * 0.2, s.portal.open ? cssHex(REGION_COLORS[s.portal.region]) : cssHex(GEM_OFF), '#fff');
    if (SCREENS.find(d => d.id === s.id)?.isBoss) mmPunto(g, x + c * 0.82, y + c * 0.18, c * 0.15, '#ff5c7a', '#fff');   // la sala del jefe, en la esquina: Pip no la tapa
  }
  mmPunto(g, ox + (scr.sx - x0) * c + clamp((S.p.x - scr.ox) / SW, 0, 1) * c, oy + (scr.sz - z0) * c + clamp((S.p.z - scr.oz) / SH, 0, 1) * c, Math.max(3, c * 0.18), '#ffd23c', '#fff');
}
function drawMinimapa(g, W, H) { minimapaTerreno(g, W, H); minimapaMarcas(g, W, H); }

// El plano del mundo: las 5 regiones con su mazmorra. En el juego: la región actual resaltada, los portales abiertos y las gemas encendidas.
const REGION_BLOQUES = { centro: [[7, 7, 3, 3]], norte: [[7, 0, 3, 4]], este: [[10, 7, 3, 3]], oeste: [[4, 7, 3, 3]], sur: [[7, 10, 3, 3]] };   // el bloque de cada región en el plano
const PORTALES_CENTRO = { selva: 'F1', desierto: 'F5', nieve: 'F4', costa: 'F7' };   // el portal de cada lado del centro
const GEM_FLAGS = { selva: 'bossDead', desierto: 'escorpionDead', nieve: 'osoDead', costa: 'cangrejoDead' };   // el jefe de cada región enciende su gema
function portalAbierto(id) {   // el portal está abierto si se lo abrió en esta partida (la región armada o la que quedó en el estado)
  const d = SCREENS.find(x => x.id === id); if (!d || !d.portal) return false;
  if (S.region && S.region.id === d.region) { const s = S.screens.find(x => x.id === id); if (s && s.portal) return !!s.portal.open; }
  if (d.portal === 'selva') { const st = S.regionState[d.region]; return !!(S.flags.quest || S.flags.bossDead || (st && st.seal)); }
  return !!S.flags.bossDead;
}
function gemasEncendidas() { return REGION_ORDER.filter(k => GEM_FLAGS[k] && S.flags[GEM_FLAGS[k]]); }
function drawPlanoMundo(g, W, H, top = 70, bot = 74, juego = false) {
  const n = 17, c = Math.min((W - 24) / n, (H - top - bot) / n), ox = (W - c * n) / 2, oy = top + (H - top - bot - c * n) / 2;
  const C = REGION_COLORS, X = (v) => ox + v * c, Y = (v) => oy + v * c;
  for (const [x, y, w, h, col, osc] of [   // [x, y, ancho, alto, color, color alternado]
    [7, 7, 3, 3, '#8a8f9c', '#6b7080'],
    [7, 4, 3, 3, cssHex(C.selva), '#3d9a39'], [7, 0, 3, 4, '#2f7a34', '#245c28'],
    [10, 7, 3, 3, cssHex(C.desierto), '#c9832c'], [13, 7, 4, 3, '#a86a22', '#8a5519'],
    [4, 7, 3, 3, cssHex(C.nieve), '#6fbfe6'], [0, 7, 4, 3, '#4f8fb0', '#3d7392'],
    [7, 10, 3, 3, cssHex(C.costa), '#2768bd'], [7, 13, 3, 4, '#1f4f9a', '#183e7c'],
  ]) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { g.fillStyle = (i + j) % 2 ? col : osc; g.fillRect(X(x + i) + 1, Y(y + j) + 1, c - 2, c - 2); }   // cada pantalla es un cuadradito
  const hueco = Math.max(3, c * 0.45);   // separación entre cada región y su mazmorra
  g.fillStyle = '#141826';
  g.fillRect(X(7), Y(4) - hueco / 2, 3 * c, hueco); g.fillRect(X(7), Y(13) - hueco / 2, 3 * c, hueco);
  g.fillRect(X(4) - hueco / 2, Y(7), hueco, 3 * c); g.fillRect(X(13) - hueco / 2, Y(7), hueco, 3 * c);
  const rotulo = (lineas, x, y, izq, col, bx, by) => {   // texto fuera del bloque, con línea guía hasta el bloque
    g.font = 'bold 11px system-ui, sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'left';
    const w = Math.max(...lineas.map((l) => g.measureText(l).width)), x0 = izq ? x : x - w, h = lineas.length * 13;
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(bx, by); g.lineTo(izq ? x0 - 4 : x0 + w + 4, y); g.stroke();
    lineas.forEach((l, i) => { g.fillStyle = i ? '#dfe5f2' : col; g.fillText(l, x0, y - h / 2 + 7 + i * 13); });
  };
  rotulo(['Selva'], X(10.4), Y(5.5), true, cssHex(C.selva), X(10), Y(5.5));
  rotulo(['Templo', 'Rey Gloomcrown'], X(10.4), Y(2), true, cssHex(C.selva), X(10), Y(2));
  rotulo(['Nieve'], X(6.6), Y(6.2), false, cssHex(C.nieve), X(5.5), Y(7));
  rotulo(['Castillo', 'Oso'], X(3.6), Y(6.2), false, cssHex(C.nieve), X(2), Y(7));
  rotulo(['Desierto'], X(10.2), Y(10.9), true, cssHex(C.desierto), X(11.5), Y(10));
  rotulo(['Pirámide', 'Escorpión'], X(13), Y(12.9), true, cssHex(C.desierto), X(14.5), Y(10));
  rotulo(['Costa'], X(6.6), Y(11.5), false, cssHex(C.costa), X(7), Y(11.5));
  rotulo(['Fortaleza', 'Cangrejo'], X(6.6), Y(14.5), false, cssHex(C.costa), X(7), Y(14.5));
  const fs = clamp(c * 0.72, 9, 12);   // rótulo del centro, dentro del bloque central
  g.fillStyle = 'rgba(13,16,28,.88)'; g.fillRect(X(7) + 2, Y(8.5) - fs - 5, 3 * c - 4, 2 * fs + 10);
  g.font = 'bold ' + fs + 'px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#ffd23c'; g.fillText('Centro', X(8.5), Y(8.5) - fs / 2 - 1); g.fillStyle = '#fff'; g.fillText('Aldea', X(8.5), Y(8.5) + fs / 2 + 1);
  [[8.5, 7, 'selva'], [10, 8.5, 'desierto'], [7, 8.5, 'nieve'], [8.5, 10, 'costa']].forEach(([px, py, k]) => {   // portales, en el borde del centro
    const abierto = !juego || portalAbierto(PORTALES_CENTRO[k]);   // en el juego: solo los abiertos; en la galería, el del norte
    g.beginPath(); g.arc(X(px), Y(py), c * 0.5, 0, TAU); g.fillStyle = abierto ? cssHex(C[k]) : cssHex(GEM_OFF); g.fill();
    g.lineWidth = 2; g.strokeStyle = abierto ? '#fff' : '#8a90a8'; g.stroke();
  });
  if (juego) {   // la región actual resaltada y las gemas (encendidas las de los jefes ya vencidos), en el hueco de arriba a la izquierda
    const rid = S.region ? S.region.id : 'centro';
    const bloques = rid === 'norte' && S.screen ? (zoneOf(S.screen) === 1 ? [[7, 0, 3, 4]] : [[7, 4, 3, 3]])
      : rid === 'este' && S.screen ? (zoneOf(S.screen) === 1 ? [[13, 7, 4, 3]] : [[10, 7, 3, 3]])
      : rid === 'oeste' && S.screen ? (zoneOf(S.screen) === 1 ? [[0, 7, 4, 3]] : [[4, 7, 3, 3]])
      : rid === 'sur' && S.screen ? (zoneOf(S.screen) === 1 ? [[7, 13, 3, 4]] : [[7, 10, 3, 3]])
      : (REGION_BLOQUES[rid] || []);
    for (const [x, y, w, h] of bloques) { g.strokeStyle = '#ffd23c'; g.lineWidth = Math.max(2, c * 0.12); g.strokeRect(X(x), Y(y), w * c, h * c); }
    g.font = 'bold 11px system-ui, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText('Gemas', X(0.2), Y(1.3));
    const enc = gemasEncendidas();
    REGION_ORDER.forEach((k, i) => { g.beginPath(); g.arc(X(0.55 + i * 0.8), Y(2.4), c * 0.3, 0, TAU); g.fillStyle = enc.includes(k) ? cssHex(C[k]) : cssHex(GEM_OFF); g.fill(); g.lineWidth = 1.5; g.strokeStyle = enc.includes(k) ? '#fff' : '#8a90a8'; g.stroke(); });
  }
}

// ---- el minimapa y el mapa grande en el juego ----
let mmModo = 'off', mmCanvas = null, mmCtx = null, mmTerr = document.createElement('canvas'), mmTerrKey = '';
function mmSet(modo) {   // 'off' (nada), 'mini' (el minimapa chico) o 'mapa' (el panel del mapa grande)
  if (mmModo === modo) return;
  mmModo = modo;
  const d = $('mm');
  d.classList.toggle('hidden', modo === 'off');
  d.classList.toggle('panel', modo === 'mapa');
  d.innerHTML = modo === 'mapa' ? '<div><b>Tocá para cerrar</b><canvas></canvas></div>' : '<canvas></canvas>';
  mmCanvas = d.querySelector('canvas'); mmCtx = mmCanvas.getContext('2d');
  mmTerrKey = '';
  mmDibujar();
}
function mmDibujar() {
  if (!mmCanvas || mmModo === 'off' || !S.region) return;
  const w = mmCanvas.clientWidth, h = mmCanvas.clientHeight;
  if (!w || !h) return;
  const dpr = Math.min(devicePixelRatio || 1, 2), pw = Math.round(w * dpr), ph = Math.round(h * dpr);
  if (mmCanvas.width !== pw || mmCanvas.height !== ph) { mmCanvas.width = pw; mmCanvas.height = ph; }
  mmCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (mmModo === 'mapa') { drawPlanoMundo(mmCtx, w, h, 10, 10, true); return; }
  // el terreno se dibuja una sola vez (por región y visitadas); cada frame solo Pip y los portales
  const key = S.region.id + '|' + S.visited.join(',') + '|' + S.screen.id + '|' + w + 'x' + h;
  if (key !== mmTerrKey) {
    mmTerrKey = key;
    mmTerr.width = pw; mmTerr.height = ph;
    const tg = mmTerr.getContext('2d'); tg.setTransform(dpr, 0, 0, dpr, 0, 0); tg.clearRect(0, 0, w, h);
    minimapaTerreno(tg, w, h);
  }
  mmCtx.clearRect(0, 0, w, h);
  mmCtx.drawImage(mmTerr, 0, 0, w, h);
  minimapaMarcas(mmCtx, w, h);
}
function mapaAbrir() {   // el mapa grande: el juego queda quieto detrás
  if (MUESTRA_ON || S.mode !== 'play') return;
  S.mode = 'map';
  keys.clear(); pressed.clear(); tj.x = tj.z = 0; tj.b = false; input.mx = input.mz = 0; input.block = false;
  mmSet('mapa');
}
function mapaCerrar() {
  if (S.mode !== 'map') return;
  S.mode = 'play';
  mmSet('mini');
}
function mapaAlternar() { if (S.mode === 'map') mapaCerrar(); else mapaAbrir(); }
function minimapaUpdate() {   // cada frame: qué se ve en la esquina y si el minimapa se redibuja
  if (MUESTRA_ON) return;   // la galería dibuja su propio minimapa
  const jugando = S.mode === 'play' || S.mode === 'dialog' || S.mode === 'map';
  $('mmmenu').classList.toggle('hidden', !jugando);
  const modo = S.mode === 'map' ? 'mapa' : jugando ? 'mini' : 'off';
  if (modo !== mmModo) { mmSet(modo); return; }
  if (modo === 'mini') mmDibujar();   // Pip se mueve: el minimapa cambia
}
function minimapaInit() {
  const d = document.createElement('div'); d.id = 'mm'; d.classList.add('hidden');
  stage.appendChild(d);
  const menu = $('mmmenu');
  $('mmbtn').addEventListener('click', () => menu.classList.toggle('open'));
  menu.addEventListener('click', (e) => { if (!e.target.closest('#mmbtn')) menu.classList.remove('open'); }, true);   // elegir uno cierra
  addEventListener('pointerdown', (e) => { if (!menu.contains(e.target)) menu.classList.remove('open'); });   // tocar afuera cierra
  d.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (MUESTRA_ON) return; if (mmModo === 'mapa') mapaCerrar(); else mapaAbrir(); });
}
minimapaInit();
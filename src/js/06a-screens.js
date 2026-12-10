// ============================================================
//  WORLD 1/6: las 18 pantallas (mapa ASCII), los NPC y los datos del mapa
// ============================================================
const SCREENS = [
  { id: 'D5', sx: 2, sz: 0, kind: 'dungeon', isBoss: true, bossKind: 'rey', torchX: [4, 15], map: [
    '####################', '#..................#', '#..................#', '#..................#', '#....#........#....#', '#..................#', '#..................#',
    '#..................#', '#..................#', '#..................#', '#....#........#....#', '#..................#', '#..................#', '#..................#',
    '##########.#########'] },
  { id: 'D4', sx: 1, sz: 1, kind: 'dungeon', torchX: [3, 16], chest: 'heart', map: [
    '####################', '#..................#', '#.c....2......3....#', '#..................#', '#...####....####...#', '#...#..........#...#', '#...#....4.....#...#',
    '....................', '#...#..........#...#', '#...#..........#...#', '#...####....####...#', '#..................#', '#......3....2......#', '#..................#',
    '##########.#########'] },
  { id: 'D1', sx: 0, sz: 3, kind: 'dungeon', torchX: [5, 14], entered: true, map: [
    '####################', '#..................#', '#..................#', '#..##..........##..#', '#..#......1.....#..#', '#.........##.......#', '#....1....##.......#',
    '#...................', '#.........##.......#', '#....1....##....3..#', '#..#............#..#', '#..##..........##..#', '#...............5..#', '#..................#',
    '##########.#########'] },
  { id: 'D2', sx: 1, sz: 3, kind: 'dungeon', torchX: [4, 16], map: [
    '####################', '#..................#', '#....4...#.........#', '#........#.........#', '#....S...#......S..#', '#........#.........#', '#........#.........#',
    '..............r.r..G', '#........#.........#', '#........#.........#', '#........#.........#', '#....B...#...B.....#', '#........#....6....#', '#.R...............##',
    '####################'] },
  { id: 'D3', sx: 2, sz: 3, kind: 'dungeon', torchX: [6, 13], map: [
    '##########.#########', '#................a.#', '#..####......####..#', '#..#............#..#', '#..#....2.......#..#', '#.......##.##......#', '#.......#...#......#',
    '........#.k.#..1...#', '#.......#...#......#', '#.......##.##......#', '#..#....3.......#.5#', '#..#............#..#', '#..####...6..####..#', '#..................#',
    '####################'] },
  { id: 'F3', sx: 0, sz: 4, kind: 'forest', posts: [9, 11], hasSeal: true, sign: ['El Viejo Hollow.  La boca está sellada.', 'Solo la Anciana Marla puede levantar el sello.'], map: [
    '##########.#########',
    '#tt.btt..rX,.t..a.t.',
    '#t...tt.r,,,s.t...t.',
    '#t.t.2.t.,,,,....t..',
    '#t...tt.r,,,r.t.t.t.',
    '#.rt.3..b,,,,.ttt...',
    '#........,,,.......,',
    '#........,,,,,,,,,,,',
    '#t.t...t.,,,,,,,,,,,',
    '#.t..bb...,..3..t.b.',
    '#..t...t..,...ot....',
    '#.t..t..t.,...b.5...',
    '#.t..a...b,......6r.',
    '#..o.b....,.....t.b.',
    '#........,..........'
  ] },
  { id: 'F1', sx: 1, sz: 4, kind: 'forest', sign: ['OESTE: el Viejo Hollow.  ESTE: Bosque Profundo.  SUR: la aldea.', 'Las bellotas doradas crecen donde los arbustos son espesos.'], map: [
    '####################',
    '...t.....b.....bbab.',
    '..1..bb.......tbb.b.',
    '...........2..bb....',
    '..t.............bb..',
    '....o..r....1.......',
    ',,,,,,,,,,,,,..t....',
    ',,,,,,,,,,,,,,,,,,,,',
    ',,,,,,,,,,,,s.......',
    '..bb....3,,,.t....t.',
    '.t...t...,,,.~~~~.r.',
    '.........,,,.~~~~...',
    '...t....b,,,....o.2.',
    '.b.......,,,.....t..',
    '.........,,,........'
  ] },
  { id: 'F2', sx: 2, sz: 4, kind: 'forest', map: [
    '####################',
    '...t..........b....#',
    '......bb......2....#',
    '.t.r.....b.......3.#',
    '........~~~~~~.....#',
    '..t....~~~1~~~~.t..#',
    '.......~~~.a.~~....#',
    ',,,,,,,.....~......#',
    '......,~~~~~~~~....#',
    '...o...,~~~~....2..#',
    '......,.........b..#',
    '....t.,..........1.#',
    '.bb...,....rr.rr.t.#',
    '.a...,,,,,,,,,c.r..#',
    '..........,........#'
  ] },
  { id: 'V', sx: 1, sz: 5, kind: 'village', face: { x: 10, z: 7 }, sign: ['NORTE: Bosque de Elderwood.  OESTE del bosque: el Viejo Hollow.', 'Sigue el camino y corta los arbustos. ¡Algunos esconden monedas!'], map: [
    '.........,,,........', '..hhh.hhh,,,.t..hhh.', '..hhh.hhh,,,.w..hhh.', '...,T.L,.,,,s....,O.', '...,..l,,,,,,,l..,..', '...,..,,,,,,,,,..,..', '.,,,,,,,,uuu,,,,,,,.',
    ',,,,,,,,,uuu,,,,,,,,', '.,,,,,,,,uuu,,,,,,,.', '...,..,,,,,,,,,..,..', '...,M.l,,,,,,,l.N,..', '..hhh....,,,....hhh.', '.thhh..t.,,,.t..hhh.', '.........,P,........',
    '####################'] },
  { id: 'F4', sx: 0, sz: 5, kind: 'forest', map: [
    '#........,..........',
    '#....r..b.,......b..',
    '#.....b...,......t..',
    '#..1.....b,.........',
    '#.........,.bb......',
    '#.........,.........',
    '#.........,...4..b..',
    '#........c,,,,,,,,,,',
    '#........b..........',
    '#.......b...........',
    '#....1.....4........',
    '#.t..........b..r...',
    '#.....o..........t..',
    '#............1......',
    '####################'
  ] },
  { id: 'F5', sx: 2, sz: 5, kind: 'forest', sign: ['NORTE: Bosque Profundo.  OESTE: la aldea.', 'Al este está la laguna: en la orilla hay un cofre. ¡Cuidado con los enemigos!'], map: [
    '.........,.........#',
    '.t...tb..,..r...b.t#',
    '...1,,,,,,,,,,t...##',
    '....,......r.,....##',
    '..t.,.b~~~~..,.....#',
    '....,.~~~~~~.,t...##',
    '....,..~~~~~.,....##',
    ',,,,,s.~~~~~~,.....#',
    '......~~~~~~.,.3..##',
    '...t...~~~~..c....##',
    '.r..........1.....##',
    '..b..............o##',
    '................4.##',
    '....t......b......##',
    '####################'
  ] },
  { id: 'D6', sx: 0, sz: 2, kind: 'dungeon', bossKind: 'baron', map: [   // the Baron's arena: wide open, one way in from D8
    '####################', '#..................#', '#..................#', '#..................#', '#..................#', '#..................#', '#..................#',
    '#...................', '#..................#', '#..................#', '#..................#', '#..................#', '#..................#', '#..................#',
    '####################'] },
  // Optional rooms, walked around the main path: D7 and D8 on the way to D4, and the prize detour D9 -> D10 -> D12. Puzzles mixed with enemies: the gate opens by pushing blocks (D7, D9, D10), by clearing the room (D8, D11, both with clear: true) or by both (D11).
  { id: 'D7', sx: 2, sz: 2, kind: 'dungeon', torchX: [4, 15], sign: ['Empuja los bloques hasta las placas rojas y la reja se abrirá.', 'La placa violeta reinicia el puzzle.'], map: [
    '####################', '#..................#', '#..............1...#', '#....##......##S...#', '#....#........#....#', '#..s......B........#', '#......#....#......#',
    'G.........R........#', '#......#....#......#', '#....S...B.........#', '#....#........#....#', '#....##......##....#', '#...1...........3..#', '#..................#',
    '##########.#########'] },
  { id: 'D8', sx: 1, sz: 2, kind: 'dungeon', torchX: [3, 16], clear: true, sign: ['Esta reja no se abre con bloques:', 'vence a todos los enemigos de la sala.'], map: [
    '##########G#########', '#..................#', '#..##....##....##..#', '#..#...........3#..#', '#..................#', '#....###....###....#', '#..s.#........#....#',
    '....................', '#....#........#....#', '#....###....###....#', '#....1.......1.....#', '#..#...........3#..#', '#..##....##....##..#', '#..................#',
    '####################'] },
  { id: 'D9', sx: 0, sz: 1, kind: 'dungeon', torchX: [4, 15], map: [
    '##########G#########', '#...........S......#', '#...##........##...#', '#...#..........#...#', '#.........B........#', '#.....##....##.....#', '#...6..........6...#',
    '#.........R.........', '#...........5......#', '#..................#', '#...#..B.......#...#', '#...##........##...#', '#...##........###..#', '#......S.........c.#',
    '####################'] },
  { id: 'D10', sx: 0, sz: 0, kind: 'dungeon', torchX: [4, 15], map: [
    '####################', '#.......S..........#', '#........B...4.....#', '#..####......####..#', '#.......B.....4....#', '#.S....#....#......#', '#......#....#......#',
    '#.........R........G', '#......#....#......#', '#......#....#...2..#', '#..........B.......#', '#..####......####..#', '#....4.............#', '#..........S.......#',
    '##########.#########'] },
  { id: 'D11', sx: 2, sz: 1, kind: 'dungeon', torchX: [3, 16], clear: true, map: [
    '##########G#########', '#.........D........#', '#...#..........#...#', '#...#1.........#...#', '#..................#', '#.....####..####...#', '#..............5...#',
    '..........R........#', '#..................#', '#.....####..####...#', '#..B.............B.#', '#...#..........#...#', '#...#...4........3.#', '#..S............S..#',
    '####################'] },
  { id: 'D12', sx: 1, sz: 0, kind: 'dungeon', torchX: [4, 15], chest: 'heart', map: [
    '####################', '#..................#', '#..................#', '#....##..4...##....#', '#....#........#....#', '#.......2..........#', '#..##..........##..#',
    '.....5...........c.#', '#..##..........##..#', '#..................#', '#....#........#....#', '#....##......##....#', '#..3.......6.......#', '#..................#',
    '####################'] },
];
// Regiones: cada pantalla pertenece a una. El orden del array no cambia: el índice es la semilla del aspecto de cada pantalla.
// Cada región tiene su propia grilla (celdas sx/sz desde z0, cols × rows); las de mazmorra pueden tener zona de afuera y zona de adentro.
const REGION_SCREENS = { centro: ['F3', 'F1', 'F2', 'V', 'F4', 'F5'], norte: ['D5', 'D4', 'D1', 'D2', 'D3', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12'] };
const REGIONS = {};
for (const d of SCREENS) {
  const rid = Object.keys(REGION_SCREENS).find(k => REGION_SCREENS[k].includes(d.id));
  if (!rid) throw new Error(`Pantalla ${d.id}: no está en ninguna región`);
  d.region = rid;
  const r = REGIONS[rid] || (REGIONS[rid] = { id: rid, screens: [], cols: 0, rows: 0, z0: Infinity });
  r.screens.push(d); r.z0 = Math.min(r.z0, d.sz); r.cols = Math.max(r.cols, d.sx + 1); r.rows = Math.max(r.rows, d.sz + 1 - r.z0);
}
const SOLID_CH = new Set('#~trhfbGDXcsBMNOTLwlmou'.split(''));
const TORCH_X = [4, 15];   // default torch columns of a dungeon screen (def.torchX overrides it)
const THEMES = {
  village: { sky: 0xffffff, gnd: 0x9bbf6b, hi: 1.0, sun: 0xfff0d8, si: 2.6, bg: 0x3f9a3a, song: 'village' },
  forest: { sky: 0xf4ffe8, gnd: 0x7fae5a, hi: 0.95, sun: 0xfff4c8, si: 2.5, bg: 0x3f9a3a, song: 'village' },
  dungeon: { sky: 0xe8dcc0, gnd: 0x2a2118, hi: 0.75, sun: 0xffe6c4, si: 1.5, bg: 0x14100c, song: 'dungeon' },   // luz cálida: la piedra del templo no admite tinte azul
  boss: { sky: 0xe0b0c8, gnd: 0x2c1820, hi: 0.75, sun: 0xffd0e0, si: 1.5, bg: 0x1c1014, song: 'boss' },
};

const NPCS = {
  M: { name: 'Anciana Marla', roam: 0.7, robe: true, top: 0x8e6bbf, hair: 0xe9e9f0, acc: 0xffd23c, skin: 0xf2c9a0,
    after() { if (S.flags.quest) return; S.flags.quest = true; openSeal(); sfx.seal(); toast('¡El sello del Hollow se ha roto!'); } },
  N: { name: 'Bruna', roam: 1.0, top: 0xc94f3d, bottom: 0x4a4a5a, hair: 0x3b2a20, acc: 0xe8dcc0, hat: 'bandana', apron: true,
    after() {
      const p = S.p, f = S.flags;
      if (f.quest && !f.encargoDone && p.coins >= 30) { p.coins -= 30; p.maxHp += 2; p.hp = p.maxHp; f.encargoDone = true; sfx.heart(); toast('¡Obtuviste un contenedor de corazón!'); }   // encargo: 30 monedas por un contenedor
      if (p.lvl < 2 && p.coins >= 25) { p.coins -= 25; p.lvl = 2; p.blade.color.set(0x9fe8ff); sfx.key(); toast('¡Espada mejorada!'); }
    } },
  O: { name: 'Odo', roam: 1.0, top: 0x4c9a2a, hair: 0xd9a441, acc: 0xf08c2e, hat: 'cap', pack: true,
    after() {
      const p = S.p, f = S.flags;
      let n = 0;   // both rewards at once if all six arrive in the first visit
      if (!f.odo1 && p.acorns >= 3) { f.odo1 = true; n++; }
      if (!f.odo2 && p.acorns >= 6) { f.odo2 = true; n++; }
      if (n) { p.maxHp += 2 * n; p.hp = p.maxHp; sfx.heart(); toast(n > 1 ? '¡Obtuviste dos contenedores de corazón!' : '¡Obtuviste un contenedor de corazón!'); }
    } },
  T: { name: 'Tomás', roam: 0.8, top: 0x3f7d4f, bottom: 0x4a3b2a, hair: 0x5a3b22, acc: 0xd9a441, hat: 'cap', pack: true,
    after() { const f = S.flags; if (f.quest && !f.tomas) f.tomas = true; } },
  L: { name: 'Lía', roam: 0.8, top: 0xe07aa8, bottom: 0x5a4a6b, hair: 0xb5651d, acc: 0xffffff, hat: 'bun',
    after() { const f = S.flags; if (f.tomas && !f.lia) f.lia = true; } },
  mila: { name: 'Mila', still: true, top: 0x7c5cbf, bottom: 0x4a3b2a, hair: 0x2b1d14, acc: 0xffd23c, hat: 'bandana', apron: true, skin: 0xe8b98c, after: openShop },   // the vendor: not a map tile, she stands at the stall
};
const TALK = {
  M() { return S.flags.quest
    ? ['El sello está roto: la cueva del cerro te espera. Ve al norte hasta el bosque, camina al oeste y busca la boca de piedra en la ladera.', 'El Rey es peligroso cuando está furioso. ¡Espera a que se canse y entonces golpea!']
    : ['¡Pip! Por fin. El Rey del Hollow ha despertado bajo el Bosque de Elderwood y su penumbra se arrastra hacia nuestra aldea.', 'El Viejo Hollow está bajo el cerro, al noroeste del bosque. Sellé la boca de la cueva para que ningún aldeano se aventurara a entrar.', 'Pero tú tienes una espada y un escudo, pequeño. Yo levantaré el sello por ti.', 'Ve al norte hasta el bosque, luego al oeste, y entra en la cueva. ¡Golpea al Rey cuando esté cansado después de sus grandes saltos!']; },
  N() { const p = S.p, f = S.flags;
    if (f.quest && !f.encargoDone) {   // encargo: 30 monedas por un contenedor de corazón
      const lines = p.coins >= 30
        ? ['¡Treinta monedas! Justo lo que andaba buscando. No te muevas...', '¡Listo! Este contenedor de corazón es tuyo: vas a aguantar más golpes.']
        : ['Estoy juntando monedas para un encargo, y vos tenés con qué ganártelas.', `Traeme 30 monedas y te doy un contenedor de corazón. Llevás ${p.coins}.`];
      if (p.lvl < 2 && p.coins >= (p.coins >= 30 ? 55 : 25)) lines.push('Y de paso te afilo la espada: tu hoja va a morder el doble de profundo.');
      return lines;
    }
    return p.lvl >= 2 ? ['Ese filo aguantará. Dale un buen pinchazo al Rey del Hollow de mi parte.']
    : p.coins >= 25 ? ['¿Veinticinco monedas? Es un precio justo. No te muevas...', '¡Listo! Tu hoja ahora muerde el doble de profundo.']
    : ['Soy Bruna. Afilo hojas y no trabajo gratis.', `Tráeme 25 monedas y haré que tu espada corte el doble de profundo. Llevas ${p.coins}.`]; },
  T() { const f = S.flags; return f.quest
    ? ['El bosque del norte está lleno de arbustos espesos: cortalos, que muchos esconden monedas.', 'Al oeste del bosque, pegada al cerro, está la boca de piedra. Con el sello roto ya se puede entrar.']
    : ['Nadie entra al cerro: el sello de la boca de la cueva no deja pasar a nadie.', 'La Anciana Marla sabe más que yo. Preguntale a ella.']; },
  L() { const f = S.flags; return f.tomas
    ? ['Bruna anda buscando monedas para algo que no quiere contar. Si tenés unas de sobra, capaz te conviene ayudarla.', 'Es la única de la aldea que te da algo a cambio.']
    : ['¡Qué día hermoso! El bosque siempre está más verde después de la lluvia.']; },
  mila() { return ['¡Hola, Pip! En mi puesto tengo ropa de colores, sombreros y una capa. Los colores valen 5 monedas, los sombreros 10 y la capa 15.', 'Lo que ya compraste lo podés volver a usar cuando quieras.']; },
  O() { const p = S.p, f = S.flags; return f.odo2 ? ['¡Seis bellotas doradas, y el bosque vuelve a estar a salvo! ¡Eres una maravilla, Pip!']
    : !f.odo1 && p.acorns >= 6 ? ['¡¿Las seis de una vez?! Nunca había visto tal botín. ¡Toma mis dos contenedores de corazón!']
    : f.odo1 && p.acorns >= 6 ? ['¡¿Las seis?! Nunca había visto tal botín. ¡Toma mi último contenedor de corazón!']
    : p.acorns >= 3 ? ['¡Tres bellotas doradas! Qué maravilla. Aquí tienes un contenedor de corazón, como te prometí.']
    : ['¡Soy Odo y colecciono bellotas doradas! El bosque esconde seis.', `Tráeme tres y te cambio un contenedor de corazón. Tienes ${p.acorns}.`]; },
};

const BASE_CH = new Set([...SOLID_CH, ...'.,PakSR']);
const NPC_CH = new Set(['M', 'N', 'O', 'T', 'L']);
const BASE_PASS_CH = new Set(['.', ',', 'P', 'a', 'k', 'S', 'R', 'D', 'G', 'X']);   // what a border tile may face in the neighbouring screen
// Fails fast, before anything is built, so a broken screen shows up at boot instead of at runtime. Cada región se valida en su propia grilla.
function validateScreens() {
  const fail = (m) => { throw new Error(m); };
  const at = (x, z) => `fila ${z + 1}, columna ${x + 1}`;
  const VALID_CH = new Set([...BASE_CH, ...ENEMY_CH]), PASS_CH = new Set([...BASE_PASS_CH, ...ENEMY_CH]);   // enemy characters come from the enemy table
  const starts = [], sealed = [];
  for (const r of Object.values(REGIONS)) {
    const cell = new Map();
    for (const d of r.screens) {
      if (d.sx < 0 || d.sz < r.z0 || d.sx >= r.cols || d.sz >= r.z0 + r.rows) fail(`Pantalla ${d.id}: la celda (${d.sx},${d.sz}) está fuera de la grilla de ${r.cols}×${r.rows} de la región ${r.id}`);
      const k = d.sx + ',' + d.sz;
      if (cell.has(k)) fail(`Pantalla ${d.id}: la celda (${k}) ya la ocupa la pantalla ${cell.get(k)}`);
      cell.set(k, d.id);
      if (d.map.length !== SH) fail(`Pantalla ${d.id}: tiene ${d.map.length} filas (se esperaban ${SH})`);
      d.map.forEach((row, z) => {
        if (row.length !== SW) fail(`Pantalla ${d.id}: la fila ${z + 1} tiene ${row.length} columnas (se esperaban ${SW})`);
        for (let x = 0; x < SW; x++) {
          const ch = row[x];
          if (!VALID_CH.has(ch)) fail(`Pantalla ${d.id}: carácter desconocido '${ch}' en ${at(x, z)}`);
          if (ch === 's' && !d.sign) fail(`Pantalla ${d.id}: cartel sin texto en ${at(x, z)} (falta el campo sign)`);
          if (NPC_CH.has(ch) && (!NPCS[ch] || !TALK[ch])) fail(`Pantalla ${d.id}: NPC '${ch}' en ${at(x, z)} sin entrada en NPCS o TALK`);
          if (ch === 'P') starts.push(d.id + ' (' + r.id + ')');
        }
      });
      if (d.hasSeal) sealed.push(d.id + ' (' + r.id + ')');
    }
    for (const d of r.screens) for (let z = 0; z < SH; z++) for (let x = 0; x < SW; x++) {   // bordes: solo dentro de la región; el cruce a otra región va con fundido
      if (!PASS_CH.has(d.map[z][x])) continue;
      for (const [dx, dz, ox, oz] of [[-1, 0, SW - 1, z], [1, 0, 0, z], [0, -1, x, SH - 1], [0, 1, x, 0]]) {
        if ((dx < 0 && x !== 0) || (dx > 0 && x !== SW - 1) || (dz < 0 && z !== 0) || (dz > 0 && z !== SH - 1)) continue;
        const n = r.screens.find(s => s.sx === d.sx + dx && s.sz === d.sz + dz);
        if (!n) continue;   // celda de otra región o fuera del mundo
        if (!PASS_CH.has(n.map[oz][ox])) fail(`Pantalla ${d.id}: la casilla ${at(x, z)} da al sólido '${n.map[oz][ox]}' de ${n.id} en fila ${oz + 1}, columna ${ox + 1}`);
      }
    }
  }
  if (sealed.length !== 1 || !sealed[0].endsWith('(centro)')) fail(`Tiene que haber exactamente una pantalla con hasSeal, en el centro; hay ${sealed.length}${sealed.length ? ' (' + sealed.join(', ') + ')' : ''}`);
  if (!SCREENS.find(d => d.hasSeal).map.some(r => r.includes('X'))) fail(`Pantalla ${SCREENS.find(d => d.hasSeal).id}: tiene hasSeal pero no tiene casilla X`);
  if (starts.length !== 1 || !starts[0].endsWith('(centro)')) fail(`Tiene que haber exactamente una casilla P en todo el mundo, en el centro; hay ${starts.length}${starts.length ? ' (' + starts.join(', ') + ')' : ''}`);
}

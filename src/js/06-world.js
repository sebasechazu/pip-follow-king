// ============================================================
//  WORLD: 18 screens (village, 5 forest, 12 dungeon) on a 3x6 grid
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
// Fails fast, before anything is built, so a broken screen shows up at boot instead of at runtime.
function validateScreens() {
  const fail = (m) => { throw new Error(m); };
  const at = (x, z) => `fila ${z + 1}, columna ${x + 1}`;
  const VALID_CH = new Set([...BASE_CH, ...ENEMY_CH]), PASS_CH = new Set([...BASE_PASS_CH, ...ENEMY_CH]);   // enemy characters come from the enemy table
  const cell = new Map(), starts = [];
  for (const d of SCREENS) {
    if (d.sx < 0 || d.sz < 0 || d.sx * SW >= GW || d.sz * SH >= GH) fail(`Pantalla ${d.id}: la celda (${d.sx},${d.sz}) está fuera de la grilla de ${GW / SW}×${GH / SH} pantallas`);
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
        if (ch === 'P') starts.push(d.id);
      }
    });
  }
  const sealed = SCREENS.filter(d => d.hasSeal);
  if (sealed.length !== 1) fail(`Tiene que haber exactamente una pantalla con hasSeal; hay ${sealed.length}`);
  if (!sealed[0].map.some(r => r.includes('X'))) fail(`Pantalla ${sealed[0].id}: tiene hasSeal pero no tiene casilla X`);
  if (starts.length !== 1) fail(`Tiene que haber exactamente una casilla P en todo el mundo; hay ${starts.length}${starts.length ? ' (' + starts.join(', ') + ')' : ''}`);
  for (const d of SCREENS) for (let z = 0; z < SH; z++) for (let x = 0; x < SW; x++) {
    if (!PASS_CH.has(d.map[z][x])) continue;
    for (const [dx, dz, ox, oz] of [[-1, 0, SW - 1, z], [1, 0, 0, z], [0, -1, x, SH - 1], [0, 1, x, 0]]) {
      if ((dx < 0 && x !== 0) || (dx > 0 && x !== SW - 1) || (dz < 0 && z !== 0) || (dz > 0 && z !== SH - 1)) continue;
      const n = SCREENS.find(s => s.sx === d.sx + dx && s.sz === d.sz + dz);
      if (!n) fail(`Pantalla ${d.id}: la casilla ${at(x, z)} da a la celda (${d.sx + dx},${d.sz + dz}) que no tiene pantalla`);
      if (!PASS_CH.has(n.map[oz][ox])) fail(`Pantalla ${d.id}: la casilla ${at(x, z)} da al sólido '${n.map[oz][ox]}' de ${n.id} en fila ${oz + 1}, columna ${ox + 1}`);
    }
  }
}

const GREENS = [0x2f9e44, 0x37b24d, 0x2b8a3e, 0x40c057, 0x2a8f4a, 0x4caf50, 0x57b85a];
function addTree(B, x, z, tall, rnd, hProp) {
  const h = hProp ?? (tall ? 2.0 + rnd() * 0.6 : 1.0 + rnd() * 0.25), w = 0.9 + rnd() * 0.25, kind = (rnd() * 4) | 0;
  const g1 = GREENS[(rnd() * GREENS.length) | 0], g2 = GREENS[(rnd() * GREENS.length) | 0], g3 = GREENS[(rnd() * GREENS.length) | 0];
  B.add(GEO.cyl, 0x8a5a2b, x, h * 0.22, z, 0.13, h * 0.44, 0.13);
  if (kind === 1) {   // pine: stacked cones
    for (let i = 0; i < 3; i++) { const r = (0.62 - i * 0.14) * w; B.add(GEO.cone, i & 1 ? g2 : g1, x, h * (0.5 + i * 0.2), z, r, h * 0.36, r); }
  } else if (kind === 2) {   // low and wide
    B.add(GEO.sph, g1, x, h * 0.55, z, 0.7 * w, h * 0.3, 0.7 * w).add(GEO.sph, g2, x + 0.3, h * 0.62, z - 0.12, 0.45, h * 0.24, 0.45).add(GEO.sph, g3, x - 0.32, h * 0.6, z + 0.14, 0.42, h * 0.22, 0.42);
  } else if (kind === 3) {   // slim, small crown
    B.add(GEO.sph, g1, x, h * 0.72, z, 0.42 * w, h * 0.34, 0.42 * w).add(GEO.sph, g2, x + 0.12, h * 0.92, z - 0.05, 0.26, h * 0.18, 0.26);
  } else {   // round
    B.add(GEO.sph, g1, x, h * 0.6, z, 0.6 * w, h * 0.4, 0.6 * w).add(GEO.sph, g2, x + 0.24, h * 0.82, z - 0.08, 0.4, h * 0.26, 0.4).add(GEO.sph, g3, x - 0.22, h * 0.86, z + 0.06, 0.34, h * 0.22, 0.34);
  }
}
const CLIFF = [0x7a6a58, 0x6b5d4e, 0x857565, 0x5f5346], TURF = [0x4f9e3f, 0x5aa845, 0x479238], STONE = [0x8a847c, 0x7d7770, 0x6f6a66, 0x948d84];
const SUMMIT = [0x3d8a4a, 0x47944e, 0x357f47];   // grass of the hilltop: the forest green, a little darker and cooler
// The crest line of the cliff: broken, and the same function for the cliff tiles and for the hill behind them, so the two always meet.
const cliffTop = (x) => 2.9 + 0.45 * Math.sin(x * 0.83) + 0.3 * Math.sin(x * 2.1 + 1.3) + 0.18 * Math.sin(x * 4.7 + 0.6);
// The face of the cliff as one continuous sheet of rock from x0 to x1: a vertical grid pushed in and out by world position, flat-shaded so the facets read,
// strata that wave along it, a rounded brow of grass on top, rocks stuck on the face and stones fallen at the foot.
function cliffWall(B, x0, x1, wx0, z, mouth = null) {
  const step = 0.5, nx = Math.round((x1 - x0) / step), rows = 5, pos = [], col = [], idx = [], c = new THREE.Color();
  const pt = (i, j) => { const wx = wx0 + i * step, f = j / rows; return [x0 + i * step, cliffTop(wx) * f, z + 0.22 + 0.16 * Math.sin(wx * 1.9 + f * 5.1) + 0.1 * Math.sin(wx * 4.3 - f * 3.7 + 1.3) + (j % 2 ? 0.06 : -0.04)]; };
  let k = 0;
  for (let i = 0; i < nx; i++) for (let j = 0; j < rows; j++) {
    if (mouth) { const cx = wx0 + (i + 0.5) * step, cy = cliffTop(cx) * (j + 0.5) / rows; if (((cx - mouth.x) / mouth.rx) ** 2 + ((cy - 0.1) / mouth.ry) ** 2 < 1) continue; }   // the cave mouth stays open; the arch stones hide the ragged edge
    for (const p of [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)]) {   // every facet keeps its own vertices, so the shading comes out flat
      pos.push(p[0], p[1], p[2]);
      const band = Math.floor((p[1] + 0.3 * Math.sin((wx0 + p[0] - x0) * 0.8)) / 0.7);   // strata that wave along the face
      c.setHex(p[1] < 0.45 ? 0x4f4438 : CLIFF[(band % 4 + 4) % 4]); col.push(c.r, c.g, c.b);
    }
    idx.push(k, k + 1, k + 2, k, k + 2, k + 3); k += 4;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();   // unshared vertices: one normal per facet
  B.raw(g);
  const r = rng(7000 + Math.round(wx0 * 10));
  for (let x = x0; x < x1 - 0.01; x++) {   // one tile of brow, hanging grass, loose stones and a rock on the face per column of the map
    const h = cliffTop(wx0 + x + 0.5 - x0), c2 = (n) => CLIFF[(r() * n) | 0];
    if (mouth && Math.abs(wx0 + x + 0.5 - x0 - mouth.x) < 2.3) continue;
    B.add(GEO.lump, SUMMIT[(r() * 3) | 0], x + 0.5 + (r() - 0.5) * 0.3, h + 0.02, z + 0.02 + (r() - 0.5) * 0.2, 0.62 + r() * 0.18, 0.17 + r() * 0.07, 0.6 + r() * 0.2, r() * 3)
      .add(GEO.lump, SUMMIT[(r() * 3) | 0], x + 0.5 + (r() - 0.5) * 0.6, h + 0.04, z + 0.42 + (r() - 0.5) * 0.2, 0.4 + r() * 0.2, 0.14 + r() * 0.06, 0.32 + r() * 0.14, r() * 3);
    if (r() < 0.5) B.add(GEO.pyr, TURF[(r() * 3) | 0], x + 0.5 + (r() - 0.5) * 0.7, h + 0.2, z + 0.36, 0.09, 0.4, 0.09, r() * 3, 0.5);
    if (r() < 0.55) B.add(GEO.lump, c2(4), x + 0.5 + (r() - 0.5) * 0.7, 0.16, z + 0.5, 0.3 + r() * 0.16, 0.22, 0.26 + r() * 0.1, r() * 3);
    if (r() < 0.3) B.add(GEO.lump, c2(4), x + 0.5 + (r() - 0.5) * 0.6, h * (0.4 + r() * 0.35), z + 0.4, 0.42 + r() * 0.25, 0.3, 0.24, r() * 3);
  }
}
// Ground as one vertex-coloured grid: height and colour are functions of the world point, so it reads as relief and not as plates.
function relief(x0, z0, x1, z1, step, hFn, cFn, skirt = 0, gap = () => false) {
  const nx = Math.round((x1 - x0) / step), nz = Math.round((z1 - z0) / step), W = nx + 1, n = W * (nz + 1) + (skirt === 2 ? 2 * W + 2 * (nz + 1) : skirt ? W : 0);
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), idx = [], c = new THREE.Color(), e = 0.2;
  let k = 0;
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, k++) {
    const x = x0 + i * step, z = z0 + j * step, dx = (hFn(x + e, z) - hFn(x - e, z)) / (2 * e), dz = (hFn(x, z + e) - hFn(x, z - e)) / (2 * e), l = Math.hypot(dx, 1, dz);
    const edge = skirt && (j === nz || (skirt === 2 && (i === 0 || i === nx || j === 0)));   // the border takes the rock colour, so the skirt below it does not fade from grass
    pos.set([x, hFn(x, z), z], k * 3); nor.set([-dx / l, 1 / l, -dz / l], k * 3); cFn(x, z, c, edge ? 9 : Math.hypot(dx, dz)); col.set([c.r, c.g, c.b], k * 3);
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * W + i, b = a + 1, d = a + W; idx.push(a, d, b, b, d, d + 1); }
  if (skirt) {   // the border (1: the south edge, 2: the four) also goes down to the ground, so no edge ever shows the void
    const edges = [[...Array(W)].map((_, i) => nz * W + i), [...Array(nz + 1)].map((_, j) => (nz - j) * W + nx), [...Array(W)].map((_, i) => W - 1 - i), [...Array(nz + 1)].map((_, j) => j * W)], nrm = [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0]];
    for (let e2 = 0; e2 < (skirt === 2 ? 4 : 1); e2++) {
      const base = k;
      for (const t of edges[e2]) { const x = pos[t * 3], z = pos[t * 3 + 2]; pos.set([x, 0, z], k * 3); nor.set(nrm[e2], k * 3); cFn(x, z, c, 9); col.set([c.r, c.g, c.b], k * 3); k++; }
      for (let i = 0; i < edges[e2].length - 1; i++) { const a = edges[e2][i]; if (!gap(pos[a * 3] + step / 2)) idx.push(a, base + i, edges[e2][i + 1], edges[e2][i + 1], base + i, base + i + 1); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}
const HOUSE_ROOFS = [0xe2553d, 0x3d7fd9, 0x8e5bd0, 0x2f9e6b, 0xd98b2b], HOUSE_WALLS = [0xfff1d0, 0xf3e2c0, 0xe6d3b3, 0xdfe6f0];
function addHouse(B, DB, x, z, w, d, rnd, face) {   // footprint of w x d tiles; door and windows on the wall that looks at face, the door in the middle of that wall
  const cx = x + w / 2, cz = z + d / 2, bw = w - 0.2, bd = d - 0.4, fz = bd / 2 + 0.01;
  const dz = face ? face.z - cz : 1;
  const a = dz > 0 ? 0 : Math.PI;   // the wall that looks at the plaza: 0 sur (camara), PI norte. A single face point would put the doors of the outer houses on their side walls
  const fac = (geo, color, ox, y, oz, sx, sy, sz, into = B) => { into.add(geo, color, cx + ox * Math.cos(a) + oz * Math.sin(a), y, cz - ox * Math.sin(a) + oz * Math.cos(a), sx, sy, sz, a); fac.fac = fac; return fac; };
  const roof = HOUSE_ROOFS[(rnd() * HOUSE_ROOFS.length) | 0], wall = HOUSE_WALLS[(rnd() * HOUSE_WALLS.length) | 0];
  const side = rnd() < 0.5 ? -1 : 1, wx = 0.55;
  B.add(GEO.box, wall, cx, 0.7, cz, bw, 1.4, bd).add(GEO.pyr, roof, cx, 1.95, cz, bw * 0.9, 1.1, bd * 0.846);
  fac(GEO.box, 0x8a5a2b, 0, 0.42, fz, 0.5, 0.84, 0.06, DB).fac(GEO.box, 0x8fd3ff, wx, 0.9, fz, 0.34, 0.34, 0.05).fac(GEO.box, 0x8fd3ff, -0.55, 0.9, fz, 0.34, 0.34, 0.05);
  B.add(GEO.box, 0xb5533c, cx + side * (bw / 2 - 0.4), 2.05, cz - bd * 0.27, 0.3, 0.7, 0.3);
  if (rnd() < 0.6) fac(GEO.box, 0x8a5a2b, wx, 0.68, fz + 0.06, 0.42, 0.1, 0.12).fac(GEO.sph, 0xff6b9d, wx - 0.12, 0.76, fz + 0.08, 0.07).fac(GEO.sph, 0xffd23c, wx + 0.02, 0.77, fz + 0.08, 0.07).fac(GEO.sph, 0xffffff, wx + 0.14, 0.76, fz + 0.08, 0.07);
  if (rnd() < 0.5) B.add(GEO.cyl, 0x8a5a2b, cx - side * (bw / 2 - 0.25), 0.25, cz + fz - 0.15, 0.17, 0.5, 0.17).add(GEO.tor, 0x4a4f63, cx - side * (bw / 2 - 0.25), 0.36, cz + fz - 0.15, 0.17, 0.17, 0.12, 0, Math.PI / 2);
  if (rnd() < 0.5) for (const [dx, dy] of [[-0.09, 0.09], [0.09, 0.09], [0, 0.24]]) B.add(GEO.cyl, 0x9a6b3c, cx + side * (bw / 2 - 0.2) + dx, dy, cz, 0.09, 0.5, 0.09, 0, Math.PI / 2);   // woodpile against the side wall
  return { x: cx + side * (bw / 2 - 0.4), y: 2.45, z: cz - bd * 0.27,   // chimney top, for the smoke
    box: { x0: cx - bw / 2, x1: cx + bw / 2, z0: cz - bd / 2, z1: cz + bd / 2, y1: 2.5 },   // what can hide Pip from the camera
    fx: Math.floor(cx), fz: dz > 0 ? z + d : z - 1,   // the tile in front of the door
    door: { x: cx + fz * Math.sin(a), z: cz + fz * Math.cos(a), wall: dz > 0 ? 'sur' : 'norte' } };
}
// Houses: like the rest of the scenery, but with a see-through window when a house stands between the camera and Pip: a cylinder around the line camera→Pip,
// cut with a dithered edge, so it costs a few instructions in the house material and no extra pass or target. Nothing behind Pip is touched.
const HOUSE_U = { uPip: { value: new THREE.Vector3() }, uRad: { value: 0 } };
const HOUSE_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, envMapIntensity: 0.5 });
HOUSE_MAT.onBeforeCompile = (sh) => {
  sh.uniforms.uPip = HOUSE_U.uPip; sh.uniforms.uRad = HOUSE_U.uRad;
  sh.vertexShader = 'varying vec3 vHW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vHW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  sh.fragmentShader = 'uniform vec3 uPip; uniform float uRad; varying vec3 vHW;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
    if (uRad > 0.01) {
      vec3 ax = uPip - cameraPosition; float t = dot(vHW - cameraPosition, ax) / dot(ax, ax);
      if (t > 0.0 && t < 1.0) {
        float k = smoothstep(0.7, 1.0, length(vHW - cameraPosition - ax * t) / uRad);
        if (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) > k) discard;
      }
    }`);
};
// Does the segment c→p go through the box? (slab test; only used to decide whether the window has to open)
function segHitsBox(c, p, b) {
  let t0 = 0, t1 = 1;
  for (const [o, dl, lo, hi] of [[c.x, p.x - c.x, b.x0, b.x1], [c.y, p.y - c.y, 0, b.y1], [c.z, p.z - c.z, b.z0, b.z1]]) {
    if (Math.abs(dl) < 1e-9) { if (o < lo || o > hi) return false; continue; }
    let u = (lo - o) / dl, v = (hi - o) / dl; if (u > v) [u, v] = [v, u];
    t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 > t1) return false;
  }
  return true;
}
function addFence(B, x, z, tile) {
  const lx = x + 0.5, lz = z + 0.5;
  B.add(GEO.box, 0xb9834f, lx, 0.25, lz, 0.14, 0.5, 0.14);
  for (const [dx, dz] of [[1, 0], [0, 1]]) if (tile(x + dx, z + dz) === 'f')
    B.add(GEO.box, 0xd9a066, lx + dx * 0.5, 0.36, lz + dz * 0.5, dx ? 1 : 0.07, 0.07, dz ? 1 : 0.07).add(GEO.box, 0xd9a066, lx + dx * 0.5, 0.18, lz + dz * 0.5, dx ? 1 : 0.07, 0.07, dz ? 1 : 0.07);
}
// The village fountain: one merged piece for the whole block of u tiles, centred on the corner they share. Round plinth and basin with a stone rim,
// water in the bottom, a pillar with a bowl and the nozzle, and two stones at the corners of the block. The jet and its drops are loose meshes (animateFountain).
const JET_MAT = mat(0xeaf9ff);   // jet and drops of the fountain: one material, shared geometry
function fountainGeo() {
  return partGeo('fountain', () => {
    const B = new Builder();
    B.add(GEO.cyl, 0xa9aeb8, 0, 0.04, 0, 0.98, 0.08, 0.98).add(GEO.cyl, 0xb8bcc8, 0, 0.17, 0, 0.8, 0.26, 0.8)
      .add(GEO.tor, 0xd5d9e2, 0, 0.34, 0, 0.72, 0.72, 0.62, 0, Math.PI / 2).add(GEO.cyl, 0x3d8fd1, 0, 0.32, 0, 0.6, 0.02, 0.6)
      .add(GEO.cyl, 0xc9cdd6, 0, 0.6, 0, 0.15, 0.62, 0.15).add(GEO.cyl, 0xd5d9e2, 0, 0.95, 0, 0.4, 0.09, 0.4)
      .add(GEO.cyl, 0x6fdcf5, 0, 1.0, 0, 0.33, 0.02, 0.33).add(GEO.sph, 0x8fd3ff, 0, 1.08, 0, 0.13)
      .add(GEO.lump, 0x8a847c, 0.82, 0.08, 0.8, 0.2, 0.14, 0.18, 0.7).add(GEO.lump, 0x7d7770, -0.8, 0.07, -0.82, 0.17, 0.12, 0.2, 2.1);
    return B;
  });
}
function addRock(B, x, z, rnd, moss) {
  const s = 0.8 + rnd() * 0.45;
  B.add(GEO.sph, 0x9aa0aa, x, 0.22 * s, z, 0.42 * s, 0.3 * s, 0.4 * s).add(GEO.sph, 0x868c97, x + 0.22 * s, 0.14 * s, z + 0.18 * s, 0.2 * s, 0.16 * s, 0.2 * s);
  if (moss && rnd() < 0.6) B.add(GEO.sph, 0x6fae5a, x, 0.36 * s, z, 0.26 * s, 0.12 * s, 0.24 * s);
  if (rnd() < 0.5) B.add(GEO.sph, 0x7d838e, x - 0.26 * s, 0.1 * s, z - 0.2 * s, 0.16 * s, 0.13 * s, 0.16 * s);
}
function addWell(B, x, z) {
  B.add(GEO.cyl, 0xb8bcc8, x, 0.3, z, 0.45, 0.6, 0.45).add(GEO.cyl, 0x3d8fd1, x, 0.61, z, 0.36, 0.02, 0.36)
    .add(GEO.cyl, 0x8a5a2b, x - 0.4, 0.85, z, 0.05, 1.1, 0.05).add(GEO.cyl, 0x8a5a2b, x + 0.4, 0.85, z, 0.05, 1.1, 0.05).add(GEO.pyr, 0xb5533c, x, 1.55, z, 0.7, 0.4, 0.7);
}
function addCrates(B, x, z, rnd) {
  B.add(GEO.box, 0xb9834f, x - 0.12, 0.25, z - 0.08, 0.5, 0.5, 0.5, rnd() * 0.6).add(GEO.box, 0xa06d3c, x + 0.28, 0.2, z + 0.2, 0.4, 0.4, 0.4, rnd() * 0.6);
  if (rnd() < 0.6) B.add(GEO.cyl, 0x8a5a2b, x + 0.2, 0.72, z - 0.1, 0.2, 0.45, 0.2).add(GEO.tor, 0x4a4f63, x + 0.2, 0.8, z - 0.1, 0.2, 0.2, 0.12, 0, Math.PI / 2);
}
function addLamp(B, x, z) {
  B.add(GEO.cyl, 0x4a4f63, x, 0.7, z, 0.06, 1.4, 0.06).add(GEO.sph, 0xcfe0ea, x, 1.5, z, 0.16).add(GEO.cyl, 0x4a4f63, x, 1.68, z, 0.2, 0.05, 0.2);
}
// Village decorations (screen V): merged into the static scenery like everything else, and solid where they take up room.
// [kind, x, z, quarter turns]: 0 faces south (the camera), 1 east, -1 west. The static pieces come in pairs mirrored about x = 10.
const VILLAGE_DECOR = [
  ['bench', 5.5, 5.5, 1], ['bench', 15.5, 5.5, -1], ['bench', 5.5, 9.5, 1], ['bench', 15.5, 9.5, -1],   // on the grass edge of the plaza, facing the fountain
  ['lamp', 2.5, 5.5, 0], ['lamp', 18.5, 5.5, 0], ['lamp', 2.5, 9.5, 0], ['lamp', 18.5, 9.5, 0],   // flanking the road at both ends of the village
  ['planter', 2.5, 13.05, 0], ['planter', 18.5, 13.05, 0], ['planter', 4.5, 13.05, 0], ['planter', 16.5, 13.05, 0],   // along the south walls of the two southern houses
  ['pot', 2.5, 3.25, 0], ['pot', 8.5, 3.25, 0], ['pot', 16.5, 3.25, 0],   // beside the doors of the northern houses
  ['stall', 15, 3.5, 0],   // market stall north of the plaza, facing it
];
const DECOR_SOLID = { bench: [0.45, 0.2], lamp: [0.14, 0.14], planter: [0.45, 0.18], pot: [0.2, 0.2], stall: [0.95, 0.42] };   // half extents of each piece
function addDecor(B, scr) {
  for (const [kind, x, z, q] of VILLAGE_DECOR) {
    const ry = q * Math.PI / 2, c = Math.cos(ry), s = Math.sin(ry), [w, d] = DECOR_SOLID[kind];
    const at = (geo, color, ox, y, oz, sx, sy = sx, sz = sx, rx = 0) => { B.add(geo, color, x + ox * c + oz * s, y, z - ox * s + oz * c, sx, sy, sz, ry, rx); return { at }; };   // returns something with .at, so the parts can be chained
    scr.props.push({ x: scr.ox + x, z: scr.oz + z, hx: q ? d : w, hz: q ? w : d });
    if (kind === 'lamp') addLamp(B, x, z);   // same farol as the map's own 'l' tiles: no real light
    else if (kind === 'bench') {
      at(GEO.box, 0x9a6b3c, 0, 0.3, 0, 0.9, 0.07, 0.32).at(GEO.box, 0x9a6b3c, 0, 0.5, -0.15, 0.9, 0.24, 0.06);   // seat and back
      for (const ox of [-0.38, 0.38]) at(GEO.box, 0x6b4a2a, ox, 0.15, 0, 0.07, 0.3, 0.3);
    } else if (kind === 'pot') {
      at(GEO.cyl, 0xb5533c, 0, 0.15, 0, 0.17, 0.3, 0.17).at(GEO.tor, 0xc96a4a, 0, 0.3, 0, 0.18, 0.18, 0.12, Math.PI / 2)   // pot and rim
        .at(GEO.sph, 0x37b24d, 0, 0.45, 0, 0.22, 0.19, 0.22).at(GEO.sph, 0xff6b9d, 0.1, 0.57, 0.07, 0.06).at(GEO.sph, 0xffd23c, -0.09, 0.56, 0.08, 0.055);
    } else if (kind === 'planter') {
      at(GEO.box, 0x8a5a2b, 0, 0.17, 0, 0.9, 0.34, 0.34).at(GEO.box, 0x5c3a1e, 0, 0.345, 0, 0.82, 0.02, 0.26);   // box and soil
      for (const [ox, col] of [[-0.28, 0xff6b9d], [0, 0xffffff], [0.28, 0xffd23c]]) at(GEO.sph, 0x37b24d, ox, 0.44, 0, 0.15, 0.12, 0.14).at(GEO.sph, col, ox, 0.56, 0.03, 0.06);
    } else {   // stall: counter with goods, four posts and a striped awning with its front edge raised, so the goods show from the camera
      at(GEO.box, 0x9a6b3c, 0, 0.3, 0, 1.8, 0.6, 0.6).at(GEO.box, 0x6b4a2a, 0, 0.62, 0.28, 1.84, 0.06, 0.1);
      for (const ox of [-0.85, 0.85]) for (const oz of [-0.3, 0.3]) at(GEO.cyl, 0x6b4a2a, ox, 0.8, oz, 0.045, 1.6, 0.045);
      for (let i = 0; i < 6; i++) at(GEO.box, i % 2 ? 0xfff1d6 : 0xe5484d, -0.75 + i * 0.3, 1.58, 0.05, 0.3, 0.06, 1.0, -0.2);
      for (const ox of [-0.5, 0.15]) at(GEO.box, 0xb9834f, ox, 0.63, 0.05, 0.4, 0.06, 0.3);   // trays
      for (const [ox, col] of [[-0.6, 0xff922b], [-0.4, 0xff922b], [-0.5, 0xffa94d], [0.05, 0xe5484d], [0.25, 0xe5484d], [0.62, 0x74c0fc]]) at(GEO.sph, col, ox, 0.7, 0.05, 0.09);
    }
  }
}
// Village animals: [kind, x, z, radius] in tiles of screen V. They stroll inside that circle on plain grass; they are not solid and there is nothing to do with them.
const VILLAGE_ANIMALS = [['chicken', 0.9, 1.0, 1.2], ['chicken', 1.7, 0.5, 0.9], ['chicken', 0.6, 2.3, 0.9], ['cat', 6.5, 12.4, 1.3]];
function addStump(B, x, z, rnd) {
  B.add(GEO.cyl, 0x8a5a2b, x, 0.18, z, 0.3, 0.36, 0.3).add(GEO.cyl, 0xd9a066, x, 0.37, z, 0.26, 0.02, 0.26);
  if (rnd() < 0.5) B.add(GEO.cyl, 0xfff1d6, x + 0.34, 0.05, z + 0.1, 0.04, 0.1, 0.04).add(GEO.sph, 0xe5484d, x + 0.34, 0.1, z + 0.1, 0.1, 0.08, 0.1);   // mushroom
  else B.add(GEO.cyl, 0x8a5a2b, x + 0.3, 0.12, z - 0.2, 0.12, 0.6, 0.12, 0.5, 0, Math.PI / 2);   // fallen log
}

// How much of the village grass colour a world point takes: 1 inside the village, fading out over a few tiles into the forest.
const villageMix = (gx, gz, v) => { const d = Math.max(v.sx * SW - gx, gx - (v.sx + 1) * SW, v.sz * SH - gz, gz - (v.sz + 1) * SH, 0), k = clamp(1 - d / 7, 0, 1); return k * k * (3 - 2 * k); };
function makeFloor(scr) {
  const px = 48, cv = document.createElement('canvas'); cv.width = SW * px; cv.height = SH * px;
  const g = cv.getContext('2d'), rnd = rng(4242 + scr.idx * 31), dun = scr.kind === 'dungeon';
  const at = (x, z) => (x < 0 || z < 0 || x >= SW || z >= SH) ? '#' : scr.map[z][x];
  const blob = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fill(); };
  if (dun) {   // losas grandes de templo: aparejo alternado, medallón, greca perimetral, grietas y musgo en juntas y rincones; las salas de jefe van despejadas
    const boss = !!scr.bossKind, solidAt = (x, z) => SOLID_CH.has(at(Math.floor(x), Math.floor(z))), plateAt = (x, z) => 'SRBGck'.includes(at(Math.floor(x), Math.floor(z)));
    g.fillStyle = '#241c16'; g.fillRect(0, 0, cv.width, cv.height);
    const W = px * 2, slabs = [];
    for (let r = 0; r < SH; r++) for (let c = -1; c <= SW / 2; c++) {
      const x0 = c * W + (r % 2) * W / 2, sh = 84 + rnd() * 22, w = (rnd() - 0.5) * 8;
      g.fillStyle = 'rgb(' + (sh + 14 + w) + ',' + (sh + 2 + w) + ',' + (sh - 12 + w) + ')';
      blob(x0 + 3, r * px + 3, W - 6, px - 6, 4);
      g.fillStyle = 'rgba(255,250,235,0.07)'; blob(x0 + 5, r * px + 5, W - 10, 6, 3);   // canto superior iluminado
      slabs.push([x0 + 3, r * px + 3, W - 6, px - 6]);
    }
    const med = (cx, cy, R, kind) => {   // medallón incrustado: oro y turquesa apagados, plano, para no confundirlo con las placas S/R (roja y violeta, en relieve)
      g.save(); g.translate(cx, cy);
      g.fillStyle = 'rgba(40,30,22,0.7)'; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(206,160,60,0.6)'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, R - 5, 0, TAU); g.stroke();
      g.strokeStyle = 'rgba(46,170,160,0.55)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R * 0.74, 0, TAU); g.stroke();
      if (kind === 0) for (let i = 0; i < 12; i++) { g.save(); g.rotate(i / 12 * TAU); g.fillStyle = i % 2 ? 'rgba(206,160,60,0.55)' : 'rgba(46,170,160,0.55)'; g.beginPath(); g.moveTo(0, -R * 0.7); g.lineTo(R * 0.1, -R * 0.42); g.lineTo(-R * 0.1, -R * 0.42); g.closePath(); g.fill(); g.restore(); }
      else if (kind === 1) for (let i = 0; i < 8; i++) { g.save(); g.rotate(i / 8 * TAU); g.fillStyle = 'rgba(206,160,60,0.5)'; g.fillRect(-R * 0.09, -R * 0.68, R * 0.18, R * 0.26); g.restore(); }
      else { g.strokeStyle = 'rgba(206,160,60,0.5)'; g.lineWidth = 3; g.strokeRect(-R * 0.45, -R * 0.45, R * 0.9, R * 0.9); g.save(); g.rotate(Math.PI / 4); g.strokeStyle = 'rgba(46,170,160,0.5)'; g.strokeRect(-R * 0.45, -R * 0.45, R * 0.9, R * 0.9); g.restore(); }
      g.fillStyle = 'rgba(206,160,60,0.6)'; g.beginPath(); g.arc(0, 0, R * 0.26, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(40,30,22,0.8)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R * 0.15, 0, TAU); g.stroke();
      g.restore();
    };
    if (!boss) {   // uno o dos medallones por sala, en un claro del piso y lejos de placas, bloques, cofres y llave
      const placed = [];
      for (let tries = 0, n = 1 + (rnd() < 0.45 ? 1 : 0); tries < 80 && n > 0; tries++) {
        const cx = 3 + rnd() * (SW - 6), cz = 3 + rnd() * (SH - 6), R = (1.5 + rnd() * 0.7) * px;
        let ok = placed.every(p => Math.hypot(p[0] - cx, p[1] - cz) * px > p[2] + R + 20);
        for (let i = 0; i < 24 && ok; i++) { const a = i / 24 * TAU, d = (i % 2 ? R + 10 : R * 0.5) / px, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (solidAt(x, z) || plateAt(x, z)) ok = false; }
        if (!ok) continue;
        med(cx * px, cz * px, R, (rnd() * 3) | 0); placed.push([cx, cz, R]); n--;
      }
    }
    g.strokeStyle = 'rgba(214,170,60,0.85)'; g.lineWidth = 3;   // greca perimetral: dos líneas y dientes alternados
    g.strokeRect(1.3 * px, 1.3 * px, 17.4 * px, 12.4 * px); g.strokeRect(1.3 * px + 16, 1.3 * px + 16, 17.4 * px - 32, 12.4 * px - 32);
    g.fillStyle = 'rgba(46,196,182,0.85)';
    for (let x = 1.3 * px + 22; x < 18.7 * px - 30; x += 30) { g.fillRect(x, 1.3 * px + 5, 15, 6); g.fillRect(x, 13.7 * px - 11, 15, 6); }
    for (let y = 1.3 * px + 22; y < 13.7 * px - 30; y += 30) { g.fillRect(1.3 * px + 5, y, 6, 15); g.fillRect(18.7 * px - 11, y, 6, 15); }
    for (let i = 0; i < (boss ? 20 : 90); i++) {   // grietas
      const cx = rnd() * cv.width, cz = rnd() * cv.height;
      g.strokeStyle = 'rgba(18,12,8,0.7)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx, cz);
      for (let k = 0; k < 3; k++) g.lineTo(cx + (rnd() - 0.5) * 60, cz + (rnd() - 0.3) * 50);
      g.stroke();
    }
    if (!boss) {   // musgo: manchas de borde definido (núcleo opaco y contorno oscuro) que siguen las juntas de las losas y se apiñan en los rincones
      const MOSS = ['#4f9a3f', '#3f8a3a', '#62b04a'];
      const moss = (x, y, r) => { g.fillStyle = 'rgba(28,48,20,0.9)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = MOSS[(rnd() * 3) | 0]; g.beginPath(); g.arc(x, y, r * 0.8, 0, TAU); g.fill(); };
      const clump = (x, y, n, spread, r0) => { for (let i = 0; i < n; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * spread; moss(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.6, r0 * (0.5 + rnd() * 0.6)); } };
      for (const [x, y, w, h] of slabs) if (rnd() < 0.34) {   // a lo largo de una junta de la losa
        const t = rnd() < 0.5 ? y : y + h, len = 24 + rnd() * 50, sx = x + rnd() * Math.max(1, w - len);
        for (let i = 0; i < 6; i++) clump(sx + rnd() * len, t + (rnd() - 0.5) * 5, 3, 6, 5);
      }
      for (let z = 1; z < SH - 1; z++) for (let x = 1; x < SW - 1; x++) {   // al pie de los muros y en los rincones
        if (SOLID_CH.has(at(x, z))) continue;
        for (const [dx, dz] of [[0, -1], [-1, 0], [1, 0]]) {
          if (!SOLID_CH.has(at(x + dx, z + dz)) || rnd() > 0.45) continue;
          clump((x + 0.5 + dx * 0.4) * px + (dx ? 0 : (rnd() - 0.5) * px * 0.8), (z + 0.5 + dz * 0.4) * px + (dz ? 0 : (rnd() - 0.5) * px * 0.8), 8, 15, 8);
        }
      }
    }
  } else {   // grass: one continuous surface with soft patches, no grid
    // one surface for the whole world, so screens that open into each other show no seam: the colour follows the distance to the village and the patches sit on a world grid
    const low = document.createElement('canvas'); low.width = SW * 4; low.height = SH * 4;
    const lg = low.getContext('2d'), img = lg.createImageData(low.width, low.height), vil = SCREENS.find(d => d.kind === 'village');
    for (let j = 0; j < low.height; j++) for (let i = 0; i < low.width; i++) {
      const k = villageMix(scr.ox + (i + 0.5) / 4, scr.oz + (j + 0.5) / 4, vil), o = (j * low.width + i) * 4;
      img.data[o] = 95 + 21 * k; img.data[o + 1] = 194 + 16 * k; img.data[o + 2] = 72 + 6 * k; img.data[o + 3] = 255;
    }
    lg.putImageData(img, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(low, 0, 0, cv.width, cv.height);
    const PP = 56, PR = 150, fz = scr.oz - 30;   // the patches stay anchored where the outside sat before the dungeon grew north, so the grass looks the same
    for (let cz = Math.floor((fz * px - PR) / PP); cz <= Math.floor((fz * px + cv.height + PR) / PP); cz++)
      for (let cx = Math.floor((scr.ox * px - PR) / PP); cx <= Math.floor((scr.ox * px + cv.width + PR) / PP); cx++) {
        const q = rng(977 + cx * 7919 + cz * 104729), x = (cx + q()) * PP - scr.ox * px, y = (cz + q()) * PP - fz * px, r = 40 + q() * 110, gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, q() < 0.5 ? 'rgba(255,255,190,0.11)' : 'rgba(10,70,10,0.11)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
      }
    for (let z = 0; z < SH; z++) for (let x = 0; x < SW; x++) {
      const ch = scr.map[z][x];
      if (ch === ',' || ch === 'u') { g.fillStyle = rnd() < 0.5 ? '#e2bd7c' : '#dcb674'; blob(x * px - 5 + rnd() * 4, z * px - 5 + rnd() * 4, px + 10 - rnd() * 4, px + 10 - rnd() * 4, 12); }   // dirt path
    }
    for (let i = 0; i < 1100; i++) {   // pebbles on the path, blades on the grass
      const x = rnd() * cv.width, y = rnd() * cv.height, ch = at(Math.floor(x / px), Math.floor(y / px));
      if (ch === ',' || ch === 'u') { g.fillStyle = rnd() < 0.5 ? 'rgba(120,80,30,0.28)' : 'rgba(255,240,200,0.32)'; g.beginPath(); g.arc(x, y, 1.5 + rnd() * 3, 0, TAU); g.fill(); }
      else if (ch === '.' || ch === 'P') { g.strokeStyle = rnd() < 0.5 ? 'rgba(30,110,30,0.35)' : 'rgba(190,255,150,0.3)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 6, y - 5 - rnd() * 6); g.stroke(); }
    }
    if (scr.kind !== 'village') drawShore(g, scr, px);   // the village fountain has a stone rim and no beach
  }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, envMapIntensity: 0.25 }));
  m.rotation.x = -Math.PI / 2; m.position.set(SW / 2, 0, SH / 2); m.receiveShadow = true;
  return m;
}

const GLOW_TEX = (() => {   // soft radial glow used by the torches
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
})();
const PUFF_MAT = new THREE.MeshStandardMaterial({ color: 0xf4f4f4, roughness: 1, transparent: true, opacity: 0.8 });   // chimney smoke
// Land mask of the whole world, blurred: 1 = land, 0 = open water. Sampled in world space, so the shoreline and the depth
// are continuous across tiles and screens, and corners come out rounded.
let LAND = null, LAND_TEX = null;
function landField() {
  if (LAND) return LAND;
  const R = 8, W = GW * R, H = GH * R, a = new Float32Array(W * H).fill(1), b = new Float32Array(W * H), rad = 1;   // 0.25 tiles of blur: the shore stays on the collision edge and only the corners round off
  for (const d of SCREENS) for (let z = 0; z < SH; z++) for (let x = 0; x < SW; x++) {
    const v = d.map[z][x] === '~' ? 0 : 1, gx = (d.sx * SW + x) * R, gz = (d.sz * SH + z) * R;
    for (let j = 0; j < R; j++) for (let i = 0; i < R; i++) a[(gz + j) * W + gx + i] = v;
  }
  for (let pass = 0; pass < 2; pass++) {   // box blur twice: 0.5 falls exactly on the tile edge, corners round off
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0, n = 0; for (let k = -rad; k <= rad; k++) { const xx = x + k; if (xx >= 0 && xx < W) { s += a[y * W + xx]; n++; } } b[y * W + x] = s / n; }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0, n = 0; for (let k = -rad; k <= rad; k++) { const yy = y + k; if (yy >= 0 && yy < H) { s += b[yy * W + x]; n++; } } a[y * W + x] = s / n; }
  }
  return LAND = { R, W, H, a };
}
const sampleField = (f, x, z) => {   // bilinear sample of a world field in tile coordinates
  const fx = clamp(x * f.R - 0.5, 0, f.W - 1.001), fz = clamp(z * f.R - 0.5, 0, f.H - 1.001), x0 = fx | 0, z0 = fz | 0, tx = fx - x0, tz = fz - z0, i = z0 * f.W + x0, a = f.a;
  return (a[i] * (1 - tx) + a[i + 1] * tx) * (1 - tz) + (a[i + f.W] * (1 - tx) + a[i + f.W + 1] * tx) * tz;
};
// Distance in tiles from every point of the world to the water's edge (0 inside the water), measured on the same curve
// the water shader cuts. One field for the whole world, so the beach keeps its width on straights, corners and diagonals
// and continues across screens.
let SHORE = null;
function shoreField() {
  if (SHORE) return SHORE;
  const R = 16, W = GW * R, H = GH * R, a = new Float32Array(W * H), land = landField(), BIG = 1e6;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) a[y * W + x] = sampleField(land, (x + 0.5) / R, (y + 0.5) / R) < 0.5 ? 0 : BIG;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {   // chamfer distance transform, forward then backward
    const i = y * W + x; let v = a[i];
    if (x) v = Math.min(v, a[i - 1] + 1); if (y) v = Math.min(v, a[i - W] + 1);
    if (x && y) v = Math.min(v, a[i - W - 1] + 1.4142); if (x < W - 1 && y) v = Math.min(v, a[i - W + 1] + 1.4142);
    a[i] = v;
  }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) {
    const i = y * W + x; let v = a[i];
    if (x < W - 1) v = Math.min(v, a[i + 1] + 1); if (y < H - 1) v = Math.min(v, a[i + W] + 1);
    if (x < W - 1 && y < H - 1) v = Math.min(v, a[i + W + 1] + 1.4142); if (x && y < H - 1) v = Math.min(v, a[i + W - 1] + 1.4142);
    a[i] = v;
  }
  return SHORE = { R, W, H, a };
}
const waterAt = (gx, gz) => { const d = SCREENS.find(s => gx >= s.sx * SW && gx < (s.sx + 1) * SW && gz >= s.sz * SH && gz < (s.sz + 1) * SH); return !!d && d.map[gz - d.sz * SH][gx - d.sx * SW] === '~'; };
// Beach: sand from the water's edge out to ~0.3 tiles, with a slightly uneven, soft border against the grass.
// The sand never reaches further than 0.4 tiles from the water, so only the tiles that touch water are painted (the rest of the loop is skipped whole).
function drawShore(g, scr, px) {
  const w = SW * px, h = SH * px, tiles = [];
  for (let z = 0; z < SH; z++) for (let x = 0; x < SW; x++) {
    let wet = false;
    for (let dz = -1; dz <= 1 && !wet; dz++) for (let dx = -1; dx <= 1; dx++) if (waterAt(scr.ox + x + dx, scr.oz + z + dz)) { wet = true; break; }
    if (wet) tiles.push(x * px, z * px);
  }
  if (!tiles.length) return;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const sg = c.getContext('2d'), img = sg.createImageData(w, h), d = img.data, F = shoreField();
  for (let t = 0; t < tiles.length; t += 2) for (let j = tiles[t + 1]; j < tiles[t + 1] + px; j++) for (let i = tiles[t]; i < tiles[t] + px; i++) {
    const x = scr.ox + (i + 0.5) / px, z = scr.oz + (j + 0.5) / px, dist = Math.max(0, sampleField(F, x, z) - 0.5) / F.R;   // tiles from the water's edge
    if (dist > 0.4) continue;
    const o = (j * w + i) * 4, edge = 0.3 + Math.sin(x * 7.3 + z * 5.1) * 0.025 + Math.sin(x * 13.7 - z * 11.3) * 0.015;
    d[o] = 234; d[o + 1] = 217; d[o + 2] = 164; d[o + 3] = 255 * clamp((edge - dist) / 0.05, 0, 1);
  }
  sg.putImageData(img, 0, 0); g.drawImage(c, 0, 0);
}
function landTex() {
  if (LAND_TEX) return LAND_TEX;
  const { W, H, a } = landField();
  const data = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) data[i] = a[i] * 255;
  LAND_TEX = new THREE.DataTexture(data, W, H, THREE.RedFormat, THREE.UnsignedByteType);
  LAND_TEX.magFilter = LAND_TEX.minFilter = THREE.LinearFilter; LAND_TEX.needsUpdate = true;
  return LAND_TEX;
}
const waterMat = (cut) => new THREE.ShaderMaterial({   // cut = 1: ponds, shaped by the land mask; cut = 0: fills its tiles, for the fountain
  uniforms: { uTime: timeU, uA: { value: new THREE.Color(0x1668b8) }, uB: { value: new THREE.Color(0x6fdcf5) }, uF: { value: new THREE.Color(0xffffff) }, uLand: { value: null }, uWorld: { value: new THREE.Vector2(GW, GH) }, uCut: { value: cut } },
  vertexShader: 'varying vec2 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `
    uniform float uTime; uniform vec3 uA; uniform vec3 uB; uniform vec3 uF; uniform sampler2D uLand; uniform vec2 uWorld; uniform float uCut; varying vec2 vW;
    void main(){
      vec2 p = vW * 1.6;
      float w = (sin(p.x * 1.3 + uTime * 1.2) + sin(p.y * 1.7 - uTime * 0.9) + sin((p.x + p.y) * 0.9 + uTime * 1.6)) / 3.0;
      float w2 = (sin(p.x * 3.7 - uTime * 1.5) + sin(p.y * 4.1 + uTime * 1.1)) / 2.0;
      float n = sin(vW.x * 5.0 + uTime * 0.8) * sin(vW.y * 4.3 - uTime * 0.6) * 0.5 + sin((vW.x + vW.y) * 9.0 + uTime * 1.1) * 0.25;
      float d = (uCut > 0.5 ? 0.5 - texture2D(uLand, vW / uWorld).r : 0.42) + n * 0.04;   // > 0 water; continuous in world space, so there are no tile seams
      if (d < 0.0) discard;
      float depth = smoothstep(0.0, 0.5, d);
      vec3 c = mix(uB, uA, clamp(depth * 0.9 - w * 0.2 - w2 * 0.08, 0.0, 1.0));
      float sp = smoothstep(0.72, 0.98, sin(p.x * 2.3 + uTime * 1.4 + w * 2.0) * sin(p.y * 2.1 - uTime * 1.2 + w * 1.5));   // slow, soft glints
      float foam = (smoothstep(0.16, 0.0, d) + smoothstep(0.09, 0.0, abs(d - 0.3 - w2 * 0.08)) * 0.5) * uCut;   // shore foam and a drifting second line
      gl_FragColor = vec4(mix(mix(c, uF, sp * 0.45), uF, clamp(foam, 0.0, 1.0) * 0.8), 1.0);
    }`,
  side: THREE.DoubleSide,
});
const WATER_MAT = waterMat(1), WATER_FULL_MAT = waterMat(0);
function makeWater(scr, tiles, full) {
  const pos = [], y = 0.06, seen = new Set();
  const quad = (x, z) => {
    const k = x + ',' + z; if (seen.has(k) || x < 0 || z < 0 || x >= SW || z >= SH) return; seen.add(k);
    pos.push(x, y, z, x, y, z + 1, x + 1, y, z + 1, x, y, z, x + 1, y, z + 1, x + 1, y, z);
  };
  for (const [x, z] of tiles) for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) if (!full || (!dx && !dz)) quad(x + dx, z + dz);   // ponds get one tile of margin: the shader cuts the shore where the mask says, not where the tiles end
  if (!full) WATER_MAT.uniforms.uLand.value = landTex();
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  return new THREE.Mesh(geo, full ? WATER_FULL_MAT : WATER_MAT);
}

const GRASS_GEO = new Builder().add(GEO.cone, 0x4fb53a, 0, 0.18, 0, 0.05, 0.36, 0.05).add(GEO.cone, 0x66cc4c, 0.08, 0.14, 0.03, 0.04, 0.28, 0.04, 0, 0, -0.3).add(GEO.cone, 0x58bf43, -0.07, 0.15, -0.04, 0.04, 0.3, 0.04, 0, 0, 0.28).geometry();
const GRASS_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, envMapIntensity: 0.3 });
GRASS_MAT.onBeforeCompile = (sh) => {   // sway each tuft in the vertex shader; the root stays put
  sh.uniforms.uTime = timeU;
  sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n float ph = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z * 2.3;\n float sw = sin(uTime * 2.4 + ph) * 0.2 * position.y;\n transformed.x += sw; transformed.z += sw * 0.5;');
};
function chunked(list, size, make) {   // one instanced mesh per block of tiles, so the culling drops what the camera cannot see
  const cells = new Map();
  for (const it of list) { const k = Math.floor(it[0] / size) + ',' + Math.floor(it[1] / size); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(it); }
  const grp = new THREE.Group();
  for (const l of cells.values()) { const m = make(l); m.computeBoundingSphere(); grp.add(m); }
  return grp;
}
function makeGrass(list) {
  const m = new THREE.InstancedMesh(GRASS_GEO, GRASS_MAT, list.length), d = new THREE.Object3D();
  list.forEach(([x, z, s, r], i) => { d.position.set(x, 0, z); d.rotation.y = r; d.scale.setScalar(s); d.updateMatrix(); m.setMatrixAt(i, d.matrix); });
  m.receiveShadow = true; m.computeBoundingSphere();
  return m;
}
const FLOWER_GEO = new Builder().add(GEO.sph, 0xffffff, 0, 0.1, 0, 0.085, 0.06, 0.085).add(GEO.sph, 0x7a4a21, 0, 0.14, 0, 0.04).geometry();
const FLOWER_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4 });
const plateBase = () => piece(partGeo('plateBase', () => new Builder().add(GEO.cyl, 0x2a2118, 0, 0.025, 0, 0.47, 0.05, 0.47).add(GEO.tor, 0xf5c542, 0, 0.06, 0, 0.42, 0.42, 0.12, 0, Math.PI / 2)), MAT.static);   // stone ring under a floor switch, shared by both kinds
FLOWER_MAT.onBeforeCompile = (sh) => {   // flowers nod in the wind, like the grass
  sh.uniforms.uTime = timeU;
  sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n float ph = instanceMatrix[3].x * 2.1 + instanceMatrix[3].z * 1.3;\n float sw = sin(uTime * 2.0 + ph) * 0.12 * position.y;\n transformed.x += sw; transformed.z += sw * 0.6;');
};
function makeFlowers(list) {
  const m = new THREE.InstancedMesh(FLOWER_GEO, FLOWER_MAT, list.length), d = new THREE.Object3D(), cols = [0xff6b9d, 0xffffff, 0x74c0fc, 0xb197fc, 0xff922b];
  list.forEach(([x, z, r], i) => { d.position.set(x, 0, z); d.scale.setScalar(0.9 + r * 0.6); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, _c.set(cols[(r * 97 | 0) % 5])); });
  m.instanceColor.needsUpdate = true; m.receiveShadow = true; m.computeBoundingSphere();
  return m;
}

// ---- Templo antiguo: solo las pantallas con `temple: true`; todo se fusiona en el Builder de la pantalla, sin luces nuevas ----
const T_STONE = [0xd9a05b, 0xc98f4e, 0xe2b06a, 0xb87f42, 0xd09a58], T_CAP = [0xe8c88a, 0xdcb877, 0xf0d49a], T_DARK = 0x2a2118, T_GOLD = 0xf2c14e, T_TURQ = 0x2ec4b6, T_MOSS = [0x4f9a3f, 0x3f8a3a, 0x62b04a], T_IRON = 0x4a4038, T_BRONZE = 0x9a7436;
const tStone = (rnd) => T_STONE[(rnd() * T_STONE.length) | 0];
function templeWall(B, lx, lz, h, alongX, rnd) {   // muro de sillares: núcleo oscuro que asoma en las juntas, hiladas de junta alternada, algún sillar faltante, filete dorado y lajas de cornisa
  B.add(GEO.box, T_DARK, lx, h / 2, lz, 0.94, h, 0.94);
  const courses = Math.max(1, Math.round(h / 0.5)), ch = h / courses;
  for (let c = 0; c < courses; c++) {
    const split = clamp(0.5 + ((c + (lx | 0)) % 2 ? 0.26 : -0.26) + (rnd() - 0.5) * 0.18, 0.2, 0.8);   // la junta vertical se alterna como en un aparejo
    for (let k = 0; k < 2; k++) {
      if (c > 0 && rnd() < 0.08) continue;   // sillar faltante: queda el hueco oscuro
      const w = k ? 1 - split : split, p = (k ? split + w / 2 : w / 2) - 0.5, y = c * ch + ch / 2, d = 1 + (rnd() - 0.5) * 0.08, bh = ch - 0.04 - (rnd() < 0.2 ? 0.05 : 0);
      if (alongX) B.add(GEO.box, tStone(rnd), lx + p, y, lz, w - 0.04, bh, d); else B.add(GEO.box, tStone(rnd), lx, y, lz + p, d, bh, w - 0.04);
    }
  }
  B.add(GEO.box, T_GOLD, lx, h + 0.005, lz, 1.03, 0.05, 1.03);   // filete dorado bajo la cornisa
  for (let k = 0; k < 2; k++) {   // lajas de cornisa: dos por casilla, con junta y tono propios, para que la cara de arriba no quede lisa
    const cs = (lx | 0) % 2 ? 0.7 : 0.3, w = k ? 1 - cs : cs, p = (k ? cs + w / 2 : w / 2) - 0.5, d = 1.05 + (rnd() - 0.5) * 0.04, c = T_CAP[(rnd() * 3) | 0];
    if (alongX) B.add(GEO.box, c, lx + p, h + 0.08, lz, w - 0.04, 0.1, d); else B.add(GEO.box, c, lx, h + 0.08, lz + p, d, 0.1, w - 0.04);
  }
}
function templeRuin(B, lx, lz, h, rnd) {   // esquina caída: un sillar tumbado sobre la cornisa y cascote al pie, sin salir de la casilla
  B.add(GEO.box, tStone(rnd), lx + (rnd() - 0.5) * 0.3, h + 0.2, lz - 0.05, 0.36, 0.22, 0.32, rnd() * 0.7, 0.25, 0.2);
  B.add(GEO.lump, tStone(rnd), lx + (rnd() - 0.5) * 0.6, h + 0.13, lz + 0.12, 0.13, 0.09, 0.12, rnd() * 3);
}
function templePillar(B, lx, lz, broken, rnd) {   // columna: plinto, basa, fuste estriado con collar dorado y capitel; quebrada y baja si el muro de atrás se cortaba bajo
  B.add(GEO.box, T_CAP[1], lx, 0.08, lz, 0.9, 0.16, 0.9).add(GEO.cyl, T_CAP[0], lx, 0.22, lz, 0.42, 0.12, 0.42);
  if (broken) {
    B.add(GEO.cyl, tStone(rnd), lx, 0.48, lz, 0.36, 0.4, 0.36, rnd() * 3)
      .add(GEO.box, tStone(rnd), lx - 0.13, 0.72, lz + 0.05, 0.3, 0.14, 0.34, 0.4, 0.3, 0.22).add(GEO.box, tStone(rnd), lx + 0.17, 0.7, lz - 0.08, 0.2, 0.1, 0.24, -0.5, -0.2, 0.3);   // corte irregular
    B.add(GEO.cyl, tStone(rnd), lx - 0.22, 0.22, lz + 0.34, 0.22, 0.4, 0.22, 0.5, Math.PI / 2, 0).add(GEO.cyl, tStone(rnd), lx + 0.28, 0.19, lz + 0.33, 0.19, 0.32, 0.19, -0.8, Math.PI / 2, 0);   // tambores caídos
    return;
  }
  const y0 = 0.28, H = 1.15;
  B.add(GEO.cyl, tStone(rnd), lx, y0 + H / 2, lz, 0.33, H, 0.33);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; B.add(GEO.box, tStone(rnd), lx + Math.sin(a) * 0.33, y0 + H / 2, lz + Math.cos(a) * 0.33, 0.1, H - 0.08, 0.05, a); }   // estrías
  B.add(GEO.cyl, T_GOLD, lx, y0 + H + 0.03, lz, 0.38, 0.06, 0.38).add(GEO.cyl, T_CAP[0], lx, y0 + H + 0.12, lz, 0.45, 0.12, 0.45).add(GEO.box, T_CAP[2], lx, y0 + H + 0.23, lz, 0.9, 0.1, 0.9);   // collar, equino y ábaco
  if (rnd() < 0.5) B.add(GEO.lump, T_MOSS[(rnd() * 3) | 0], lx + (rnd() < 0.5 ? -0.36 : 0.36), 0.17, lz + 0.38, 0.16, 0.07, 0.13, rnd() * 3);   // musgo en la base
}
function templeStatue(B, lx, lz, h) {   // guardián en nicho, dentro de la casilla del muro: figura grande y clara sobre fondo oscuro, con espada oscura, para que se lea con el zoom de juego
  const z = lz + 0.3, c = 0xf0d49a, d = 0xb87f42;
  B.add(GEO.box, T_STONE[2], lx, h / 2, lz - 0.17, 1, h, 0.66).add(GEO.box, T_DARK, lx, h / 2 - 0.04, lz + 0.17, 0.76, h - 0.16, 0.04)   // muro retraído y fondo oscuro del nicho
    .add(GEO.box, T_CAP[1], lx - 0.44, h / 2, lz + 0.33, 0.12, h, 0.34).add(GEO.box, T_CAP[1], lx + 0.44, h / 2, lz + 0.33, 0.12, h, 0.34)   // pilastras
    .add(GEO.box, T_CAP[0], lx, h - 0.06, lz + 0.33, 1.0, 0.12, 0.34).add(GEO.box, T_GOLD, lx, h - 0.16, lz + 0.35, 0.92, 0.06, 0.32)   // dintel y filete dorado
    .add(GEO.box, d, lx, 0.2, z, 0.74, 0.4, 0.36).add(GEO.box, T_GOLD, lx, 0.42, z, 0.78, 0.05, 0.38)   // pedestal y su filete
    .add(GEO.cyl, c, lx, 0.86, z, 0.27, 0.86, 0.19).add(GEO.box, c, lx, 1.24, z, 0.66, 0.36, 0.26)   // túnica y pecho
    .add(GEO.box, c, lx - 0.38, 1.14, z + 0.02, 0.16, 0.52, 0.2, 0, 0, 0.15).add(GEO.box, c, lx + 0.38, 1.14, z + 0.02, 0.16, 0.52, 0.2, 0, 0, -0.15)   // brazos
    .add(GEO.sph, c, lx, 1.6, z, 0.21, 0.22, 0.19).add(GEO.box, d, lx, 1.76, z, 0.46, 0.12, 0.34).add(GEO.box, T_GOLD, lx, 1.9, z, 0.1, 0.2, 0.3)   // cabeza, yelmo y cimera
    .add(GEO.sph, T_TURQ, lx - 0.09, 1.62, z + 0.17, 0.06, 0.065, 0.035).add(GEO.sph, T_TURQ, lx + 0.09, 1.62, z + 0.17, 0.06, 0.065, 0.035)   // ojos
    .add(GEO.box, T_IRON, lx, 0.86, z + 0.2, 0.1, 1.0, 0.05).add(GEO.box, T_GOLD, lx, 1.36, z + 0.2, 0.4, 0.08, 0.07);   // espada oscura hacia abajo, con guarda dorada
}
function templeRelief(B, lx, lz, round, y) {   // relieve tallado en la cara sur del muro norte, con oro y turquesa: sobresale 5 cm, no tapa a nadie
  const z = lz + 0.5;
  B.add(GEO.box, T_CAP[1], lx, y, z + 0.005, 0.8, 0.8, 0.03);
  if (round) B.add(GEO.tor, T_GOLD, lx, y, z + 0.03, 0.27, 0.27, 0.07).add(GEO.sph, T_TURQ, lx, y, z + 0.02, 0.14, 0.14, 0.04);
  else for (let i = 0; i < 4; i++) B.add(GEO.box, i % 3 ? T_TURQ : T_GOLD, lx + (i % 2 ? 0.19 : -0.19), y - 0.19 + (i >> 1) * 0.38, z + 0.03, 0.25, 0.25, 0.04, Math.PI / 4);
}
function templeVines(B, x, y, z, alongX, rnd) {   // pocas pero grandes: raíces y enredaderas que cuelgan del muro
  for (let i = 0; i < 4; i++) {
    const len = 0.9 + rnd() * 0.7, o = (i - 1.5) * 0.24 + (rnd() - 0.5) * 0.1, root = i % 2 === 0, c = root ? 0x6b4a2e : 0x3f8a3a, t = (rnd() - 0.5) * 0.3, w = root ? 0.14 : 0.09, lf = root ? 0x5a3d26 : T_MOSS[i % 3];
    if (alongX) B.add(GEO.box, c, x + o, y - len / 2, z, w, len, 0.08, 0, 0, t).add(GEO.lump, lf, x + o + 0.09, y - len * (0.35 + rnd() * 0.5), z + 0.04, 0.15, 0.11, 0.08);
    else B.add(GEO.box, c, x, y - len / 2, z + o, 0.08, len, w, 0, t, 0).add(GEO.lump, lf, x + 0.04, y - len * (0.35 + rnd() * 0.5), z + o + 0.09, 0.08, 0.11, 0.15);
  }
}
const FLAME_GEO = new Builder().add(GEO.cone, 0xff5a14, 0, 0.5, 0, 0.5, 1, 0.5).add(GEO.cone, 0xff9a2b, 0.12, 0.38, 0.06, 0.3, 0.78, 0.3).add(GEO.cone, 0xffc94a, -0.1, 0.3, -0.05, 0.26, 0.62, 0.26).add(GEO.cone, 0xff8a22, 0.02, 0.34, 0.13, 0.24, 0.7, 0.24).geometry();
const FLAME_MAT = new THREE.MeshBasicMaterial({ vertexColors: true });
function templeBrazier(B, scr, lx, lz, h) {   // brasero de pie en un nicho del muro: pie, vástago, cuenco grande con brasas, dos llamas que laten y resplandor aditivo en el piso
  const z = lz + 0.28;
  B.add(GEO.box, T_STONE[2], lx, h / 2, lz - 0.17, 1, h, 0.66).add(GEO.box, T_DARK, lx, h / 2, lz + 0.17, 0.66, h - 0.16, 0.04)   // nicho
    .add(GEO.cyl, T_IRON, lx, 0.05, z, 0.27, 0.1, 0.27).add(GEO.cyl, T_IRON, lx, 0.5, z, 0.07, 0.82, 0.07).add(GEO.cyl, T_IRON, lx, 0.52, z, 0.13, 0.07, 0.13)   // pie, vástago y nudo
    .add(GEO.cyl, T_BRONZE, lx, 1.0, z, 0.31, 0.2, 0.31).add(GEO.tor, T_GOLD, lx, 1.1, z, 0.31, 0.31, 0.2, 0, Math.PI / 2).add(GEO.sph, 0xff6a1a, lx, 1.1, z, 0.27, 0.08, 0.27);   // cuenco, aro y brasas
  const f = new THREE.Mesh(FLAME_GEO, FLAME_MAT), f2 = new THREE.Mesh(FLAME_GEO, FLAME_MAT);
  f.position.set(lx, 1.1, z); f.scale.set(1.0, 0.95, 1.0);
  f2.position.set(lx, 1.12, z); f2.scale.set(0.6, 0.78, 0.6); f2.rotation.y = 2;
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW_TEX, color: 0xff8a2a, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  glow.position.set(lx, 1.55, z + 0.12); glow.scale.setScalar(3.4);
  const pool = new THREE.Mesh(GEO.plane, POOL_MAT);   // luz cálida derramada sobre el piso: plano aditivo, ninguna luz real
  pool.rotation.x = -Math.PI / 2; pool.position.set(lx, 0.03, lz + 2.4); pool.scale.set(6.5, 6.5, 1);
  scr.group.add(f, f2, glow, pool);
  scr.torches.push({ f, f2, glow, sy: 0.95, sy2: 0.78, gs: 3.4 });
}
function makeTempleDoor() {   // la puerta de siempre, en piedra del templo: hoja de arenisca, herrajes dorados y placa turquesa
  return piece(partGeo('door-temple', () => new Builder()
    .add(GEO.box, 0xb87f42, 0, 0.7, 0, 0.96, 1.4, 0.2)
    .add(GEO.box, 0x7a5a34, 0, 1.1, 0.01, 0.98, 0.1, 0.22).add(GEO.box, 0x7a5a34, 0, 0.35, 0.01, 0.98, 0.1, 0.22)
    .add(GEO.sph, T_GOLD, -0.38, 1.1, 0.12, 0.045).add(GEO.sph, T_GOLD, 0.38, 1.1, 0.12, 0.045).add(GEO.sph, T_GOLD, -0.38, 0.35, 0.12, 0.045).add(GEO.sph, T_GOLD, 0.38, 0.35, 0.12, 0.045)
    .add(GEO.box, T_TURQ, 0, 0.72, 0.12, 0.24, 0.28, 0.06).add(GEO.sph, 0x2a2118, 0, 0.75, 0.15, 0.04, 0.055, 0.02)), MAT.static);
}
const POOL_MAT = new THREE.MeshBasicMaterial({ map: GLOW_TEX, color: 0xb0561a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });

function buildScreen(def, idx) {
  const scr = { ...def, idx, ox: def.sx * SW, oz: def.sz * SH, group: new THREE.Group(), spawns: [], npcs: [], items: [], interact: [], bushes: new Map(), blocks: [], switches: [], resets: [], gates: [], doors: [], chests: [], signs: [], torches: [], chimneys: [], houses: [], wells: [], props: [], animals: [], puffs: [], fountain: null, fountains: [], solved: false, seal: null, boss: null, enemies: [] };
  scr.group.position.set(scr.ox, 0, scr.oz);
  const B = new Builder(), HB = new Builder(), DB = new Builder(), rnd = rng(977 + idx * 131), rows = def.map, dun = def.kind === 'dungeon';   // HB: houses (see-through material), DB: their doors (never cut)
  const tile = (x, z) => (x < 0 || z < 0 || x >= SW || z >= SH) ? '#' : rows[z][x];
  const walk = (x, z) => !SOLID_CH.has(tile(x, z));
  const tufts = [], flowers = [], water = [], us = [];
  // Mazmorra: qué casillas del muro norte llevan estatua y cuáles enredaderas, según la semilla de la pantalla, para que las 12 salas no salgan calcadas
  const tx = def.torchX || TORCH_X, doorX = dun ? rows[1].indexOf('D') : -1, statues = new Set(), vinesN = new Set(), vinesW = new Set(), vinesE = new Set();
  if (dun) {
    const vr = rng(4200 + idx * 97), north = (x) => tile(x, 0) === '#' && walk(x, 1) && !tx.includes(x) && rows[1][x] !== 'D';
    const cand = [...Array(SW - 2)].map((_, i) => i + 1).filter(north);
    if (doorX >= 0) for (const s of [doorX - 2, doorX + 2]) if (north(s)) statues.add(s);   // los guardianes de la puerta, como siempre
    const free = cand.filter(x => !statues.has(x));
    for (let i = free.length - 1; i > 0; i--) { const j = (vr() * (i + 1)) | 0; [free[i], free[j]] = [free[j], free[i]]; }
    for (let i = 0, n = 1 + ((vr() * 2) | 0); i < n && i < free.length; i++) statues.add(free[i]);
    const vn = cand.filter(x => !statues.has(x));
    for (let i = 0; i < 3 && vn.length; i++) vinesN.add(vn.splice((vr() * vn.length) | 0, 1)[0]);
    for (const [set, xx] of [[vinesW, 1], [vinesE, SW - 2]]) {
      const zs = [...Array(SH - 4)].map((_, i) => i + 2).filter(z => tile(xx, z) === '#' && walk(xx, z));
      for (let i = 0; i < 2 && zs.length; i++) set.add(zs.splice((vr() * zs.length) | 0, 1)[0]);
    }
  }
  for (let z = 0; z < SH; z++) for (let x = 0; x < SW; x++) {
    const ch = rows[z][x], gx = scr.ox + x, gz = scr.oz + z, gi = gz * GW + gx, lx = x + 0.5, lz = z + 0.5, wx = gx + 0.5, wz = gz + 0.5;
    S.map[gi] = ch; S.solid[gi] = SOLID_CH.has(ch) && !NPC_CH.has(ch) ? 1 : 0;   // people walk around: they collide as entities, not as their start tile
    const put = (m) => { m.position.set(lx, 0, lz); scr.group.add(m); return m; };
    if (ENEMY_CH.has(ch)) scr.spawns.push({ id: tileId(scr, wx, wz), type: +ch, x: wx, z: wz, left: 0 });   // any character with an entry in the enemy table
    else switch (ch) {
      case 'P': S.start = { x: wx, z: wz }; break;
      case 'a': addItem(scr, 'acorn', wx, wz, true); break;
      case 'k': addItem(scr, 'key', wx, wz, true); break;
      case 'S': { put(plateBase()); const s = { gx, gz, x: wx, z: wz, pressed: false, mesh: put(mk(GEO.cyl, mat(0xe5484d), 0, 0.07, 0, 0.33, 0.12, 0.33)) }; s.mesh.castShadow = false; scr.switches.push(s); break; }
      case 'R': { put(plateBase()); const m = put(mk(GEO.cyl, mat(0x9c6ade), 0, 0.08, 0, 0.33, 0.14, 0.33)); m.castShadow = false; scr.resets.push({ gx, gz }); break; }
      case '#':
        if (dun) {   // templo antiguo: sillares en el perímetro, columnas talladas adentro, estatuas, relieves y enredaderas según la semilla de la pantalla
          const low = walk(x, z - 1), h = low ? 0.45 : z === 0 ? 2.0 : 1.5, border = x === 0 || z === 0 || x === SW - 1 || z === SH - 1;   // el muro norte es más alto
          if (!border) templePillar(B, lx, lz, low, rnd);
          else {
            const torch = z === 0 && !low && tx.includes(x) && walk(x, 1);
            if (statues.has(x)) templeStatue(B, lx, lz, h);
            else if (torch) templeBrazier(B, scr, lx, lz, h);
            else {
              templeWall(B, lx, lz, h, tile(x - 1, z) === '#' && tile(x + 1, z) === '#', rnd);
              if (!low && rnd() < 0.13) templeRuin(B, lx, lz, h, rnd);
              if (z === 0 && !low && walk(x, 1) && x % 3 === 1) templeRelief(B, lx, lz, (x % 2) === 1, 1.05);
            }
            if (!low && vinesN.has(x)) templeVines(B, lx, h, lz + 0.54, true, rnd);   // pocas y grandes
            if (!low && x === 0 && vinesW.has(z)) templeVines(B, 1.04, h, lz, false, rnd);
            if (!low && x === SW - 1 && vinesE.has(z)) templeVines(B, SW - 1.04, h, lz, false, rnd);
            if (rnd() < 0.3) B.add(GEO.lump, tStone(rnd), lx + (rnd() - 0.5) * 0.6, low ? h + 0.16 : 0.06, lz + (low ? 0 : 0.46), 0.11, 0.08, 0.1, rnd() * 3);   // escombro chico
            if (rnd() < 0.4) B.add(GEO.lump, T_MOSS[(rnd() * 3) | 0], lx + (rnd() - 0.5) * 0.7, low ? h + 0.15 : 0.05, lz + (low ? 0.1 : 0.47), 0.17, 0.06, 0.1, rnd() * 3);   // musgo al pie
          }
        } else if (def.posts && z === 0 && def.posts.includes(x)) {   // flank of the cave mouth: the arch comes with the hillside
        } else if (!dun && def.sz === 4 && z === 0) { /* the cliff is one continuous wall per screen, built below */ }   // the north edge of the forest is the cliff the dungeon is buried in
        else addTree(B, lx + (rnd() - 0.5) * 0.14, lz + (rnd() - 0.5) * 0.14, !walk(x, z - 1), rnd);
        break;
      case '~': water.push([x, z]); break;
      case 'u': us.push([x, z]); break;
      case 't': addTree(B, lx + (rnd() - 0.5) * 0.2, lz + (rnd() - 0.5) * 0.2, false, rnd, 1.6 + rnd() * 0.4); break;
      case 'r': if (dun) B.add(GEO.lump, tStone(rnd), lx, 0.24, lz, 0.42, 0.3, 0.38, rnd() * 3).add(GEO.lump, tStone(rnd), lx + 0.24, 0.14, lz + 0.16, 0.2, 0.15, 0.2, rnd() * 3);   // roca de la misma piedra del templo
        else addRock(B, lx, lz, rnd, true);
        break;
      case 'h': if (tile(x - 1, z) !== 'h' && tile(x, z - 1) !== 'h') {
        let w = 1, d = 1; while (tile(x + w, z) === 'h') w++; while (tile(x, z + d) === 'h') d++;
        const hs = addHouse(HB, DB, x, z, w, d, rnd, def.face);
        scr.chimneys.push({ ...hs, t: rnd() * 0.6 });
        scr.houses.push({ ...hs.box, x0: scr.ox + hs.box.x0, x1: scr.ox + hs.box.x1, z0: scr.oz + hs.box.z0, z1: scr.oz + hs.box.z1, fx: hs.fx, fz: hs.fz });
        break;
      }
      case 'f': addFence(B, x, z, tile); break;
      case 'b': { const m = put(new THREE.Mesh(BUSH_GEOS[(rnd() * BUSH_GEOS.length) | 0], MAT.static)); m.rotation.y = (rnd() - 0.5) * 0.8; m.castShadow = m.receiveShadow = true; scr.bushes.set(gi, { mesh: m, x: wx, z: wz }); break; }
      case 'G': { const g = { gi, x: wx, z: wz, open: false, sink: 0, mesh: put(makeGate()) }; g.mesh.rotation.y = Math.PI / 2; scr.gates.push(g); break; }
      case 'D': {
        B.add(GEO.box, T_STONE[3], lx - 0.47, 0.85, lz, 0.18, 1.7, 0.56).add(GEO.box, T_STONE[3], lx + 0.47, 0.85, lz, 0.18, 1.7, 0.56).add(GEO.box, T_CAP[0], lx, 1.8, lz, 1.16, 0.22, 0.64).add(GEO.box, T_GOLD, lx, 1.8, lz + 0.33, 0.2, 0.26, 0.04);   // marco de piedra del templo con clave dorada
        const d = { kind: 'door', gi, x: wx, z: wz, open: false, sink: 0, mesh: put(makeTempleDoor()), label: 'Examinar' };
        scr.doors.push(d); scr.interact.push(d); break;
      }
      case 'X': { const s = { kind: 'seal', gi, x: wx, z: wz, open: false, fade: 0, mesh: put(makeSeal()), label: 'Examinar' }; s.mesh.scale.set(2.3, 1.4, 1); scr.seal = s; scr.interact.push(s); break; }   // wide enough to cover the cave mouth
      case 'c': { const c = { kind: 'chest', x: wx, z: wz, hx: 0.38, hz: 0.3, open: false, mesh: put(makeChest()), label: 'Abrir', content: def.chest || 'coins' }; scr.chests.push(c); scr.interact.push(c); break; }
      case 's': { const s = { kind: 'sign', x: wx, z: wz, hx: 0.3, hz: 0.2, mesh: put(makeSign()), label: 'Leer', text: def.sign }; scr.signs.push(s); scr.interact.push(s); break; }
      case 'B': { const b = { x: wx, z: wz, hx: 0.45, hz: 0.45, home: { x: wx, z: wz }, ax: wx, az: wz, at: 0, mesh: put(makeBlock()) }; scr.blocks.push(b); break; }
      case 'w': { addWell(B, lx, lz); const b = put(mk(GEO.cyl, mat(0x9a6b3c), 0, 0, 0, 0.13, 0.2, 0.13)); b.position.y = 0.95; b.add(mk(GEO.cyl, mat(0xd9c9a0), 0, 0.35, 0, 0.015, 0.5, 0.015)); scr.wells.push(b); break; }
      case 'm': addCrates(B, lx, lz, rnd); break;
      case 'l': addLamp(B, lx, lz); break;
      case 'o': addStump(B, lx, lz, rnd); break;
      case 'M': case 'N': case 'O': case 'T': case 'L': {
        const def2 = NPCS[ch], m = buildPerson(def2), n = { ...m, kind: 'npc', id: ch, name: def2.name, x: wx, z: wz, r: 0.3, hx: 0.3, hz: 0.3, label: 'Hablar', dir: 0, after: def2.after,
          home: { x: wx, z: wz }, roam: def2.roam, st: 'idle', t: rnd() * 2, ph: 0, wave: 0, tx: wx, tz: wz };
        put(n.root); scr.npcs.push(n); scr.interact.push(n); break;
      }
    }
    if (!dun && (ch === '.' || ch === 'P')) {   // grass tufts and flowers on walkable grass
      if (rnd() < (def.kind === 'forest' ? 0.75 : 0.3)) tufts.push([lx + (rnd() - 0.5) * 0.8, lz + (rnd() - 0.5) * 0.8, 0.8 + rnd() * 0.7, rnd() * TAU]);
      if (rnd() < (def.kind === 'forest' ? 0.12 : 0.3)) flowers.push([lx + (rnd() - 0.5) * 0.7, lz + (rnd() - 0.5) * 0.7, rnd()]);
    }
  }
  if (!dun && def.sz === 4) {   // the cliff that closes the forest to the north: one continuous wall, open only where the cave mouth is
    const p = rows[0].indexOf('.');
    cliffWall(B, 0, SW, scr.ox, 0.5, p >= 0 ? { x: scr.ox + p + 0.5, rx: 1.62, ry: 2.3 } : null);
  }
  if (def.kind === 'village') {
    addDecor(B, scr);
    {   // Mila in front of the west end of the stall, in the open: the awning and the counter would hide her, and from there the sign is never the nearest thing to talk to
      const d2 = NPCS.mila, m = buildPerson(d2), wx = scr.ox + 13.7, wz = scr.oz + 4.75;
      const n = { ...m, kind: 'npc', id: 'mila', name: d2.name, x: wx, z: wz, r: 0.3, hx: 0.3, hz: 0.3, label: 'Hablar', dir: 0, after: d2.after,
        home: { x: wx, z: wz }, roam: 0, still: true, st: 'idle', t: 1, ph: 0, wave: 0, tx: wx, tz: wz };
      n.root.position.set(13.7, 0, 4.75); scr.group.add(n.root); scr.npcs.push(n); scr.interact.push(n);
    }
    for (const [kind, x, z, roam] of VILLAGE_ANIMALS) {
      const m = kind === 'cat' ? buildCat() : buildChicken(), wx = scr.ox + x, wz = scr.oz + z;
      m.root.position.set(x, 0, z); scr.group.add(m.root);
      scr.animals.push({ ...m, kind, x: wx, z: wz, r: 0.2, home: { x: wx, z: wz }, roam, speed: kind === 'cat' ? 1.5 : 0.9, st: 'idle', t: Math.random() * 3, ph: 0, dir: Math.random() * TAU, tx: wx, tz: wz });
    }
  }
  scr.group.add(makeFloor(scr));
  if (water.length) scr.group.add(makeWater(scr, water, def.kind === 'village'));
  if (us.length) {   // one piece for the whole block of u, scaled to fill it: the piece is drawn for a 2x2 block and sits on the corner its tiles share
    const xs = us.map(t => t[0]), zs = us.map(t => t[1]), cx = (Math.min(...xs) + Math.max(...xs) + 1) / 2, cz = (Math.min(...zs) + Math.max(...zs) + 1) / 2;
    const g = new THREE.Group(); g.position.set(cx, 0, cz); g.scale.setScalar(Math.min(Math.max(...xs) - Math.min(...xs) + 1, Math.max(...zs) - Math.min(...zs) + 1) / 2 * 0.95); scr.group.add(g);
    const m = new THREE.Mesh(fountainGeo(), MAT.static); m.name = 'fountain'; m.castShadow = m.receiveShadow = true; g.add(m);
    scr.fountains.push({ x: scr.ox + cx, z: scr.oz + cz, tiles: us.length });
    const jet = new THREE.Mesh(GEO.cyl, JET_MAT); jet.position.set(0, 1.2, 0); jet.scale.set(0.08, 0.55, 0.08); g.add(jet);
    const drops = [0, 1, 2, 3].map(() => { const d = new THREE.Mesh(GEO.sph, JET_MAT); d.scale.setScalar(0.065); d.position.set(0, 1.2, 0); g.add(d); return d; });
    scr.fountain = { jet, drops, x: 0, z: 0 };   // jet and drops live in the scaled group, so the animation stays in the piece's own units
  }
  scr.group.add(B.buildChunks(CHUNK));
  if (HB.parts.length) scr.group.add(HB.buildChunks(CHUNK, HOUSE_MAT));
  if (DB.parts.length) scr.group.add(DB.buildChunks(CHUNK));
  if (tufts.length) scr.group.add(chunked(tufts, CHUNK * 2, makeGrass));   // tufts and flowers are small: blocks twice as big keep the draw calls down
  if (flowers.length) scr.group.add(chunked(flowers, CHUNK * 2, makeFlowers));
  scr.group.visible = false;
  world.add(scr.group);
  return scr;
}

// Scenery beyond the playable cells, one group per zone: only the zone Pip is in is drawn.
// Outside, where the dungeon sits there is a hillside of earth and rock rising to the north, with the cave mouth in the F3 passage column.
// Inside, the dungeon is walled in by solid rock, kept low to the south so it never hides Pip, and the way out to the forest glows with daylight.
const zoneOf = (s) => s.kind === 'dungeon' ? 1 : 0;
function buildOutskirts() {
  const out = new THREE.Group(), inn = new THREE.Group();
  const SOIL = [0x2a211a, 0x3d3026, 0x221a14, 0x4a3a2c], SLAB = [0x7d7064, 0x8a7c6e, 0x6b5f53, 0x94867a];   // the rock the dungeon is dug into: dark warm earth in strata, lighter stones
  const rockH = (x, z) => 1.75 + 0.22 * Math.sin(x * 0.6 + z * 0.8) + 0.14 * Math.sin(x * 1.7 - z * 1.1 + 1.3) + 0.08 * Math.sin(x * 3.1 + z * 2.7);
  const rockC = (x, z, c) => { const b = Math.floor((z + 0.8 * Math.sin(x * 0.45) + 0.4 * Math.sin(x * 1.3 + 1)) * 0.9); c.setHex(SOIL[((b % 4) + 4) % 4]); };
  for (let sz = -1; sz <= GH / SH; sz++) for (let sx = -1; sx <= GW / SW; sx++) {   // one mesh per cell, so the off-screen ones are culled
    if (SCREENS.some(d => d.sx === sx && d.sz === sz)) continue;
    const B = new Builder(), rnd = rng(9001 + sx * 17 + (sz > 3 ? sz - 2 : sz) * 131);   // the outside rows moved 2 cells north: same seeds as before
    if (sz <= 3) {   // dungeon side: the same dark rock as the south, as one mass taller than the walls instead of blocks that look like floor tiles
      const wx = sx * SW, wz = sz * SH;
      B.raw(relief(0, 0, SW, SH, 0.5, (x, z) => rockH(wx + x, wz + z), rockC, 2));
      for (let i = 0; i < 30; i++) { const x = 0.6 + rnd() * (SW - 1.2), z = 0.6 + rnd() * (SH - 1.2), s = rnd() < 0.5 ? 0.4 + rnd() * 0.3 : 0.8 + rnd() * 0.5; B.add(GEO.lump, SLAB[(rnd() * 4) | 0], x, rockH(wx + x, wz + z) + s * 0.3, z, s, s * 0.62, s * 0.8, rnd() * 3); }
    }
    else for (let z = sz === 4 ? 1.5 : 0; z < SH; z += 1.5) for (let x = 0; x < SW; x += 1.5) {   // forest side: pines only: cheap, and they read as thick forest from a distance
      const h = 1.5 + rnd() * 0.7, w = 1.0 + rnd() * 0.3, px = x + 0.75 + (rnd() - 0.5) * 0.6, pz = z + 0.75 + (rnd() - 0.5) * 0.6, g1 = GREENS[(rnd() * GREENS.length) | 0], g2 = GREENS[(rnd() * GREENS.length) | 0];
      B.add(GEO.cyl, 0x8a5a2b, px, h * 0.22, pz, 0.13, h * 0.44, 0.13);
      for (let i = 0; i < 3; i++) { const r = (0.62 - i * 0.14) * w; B.add(GEO.cone, i & 1 ? g2 : g1, px, h * (0.5 + i * 0.2), pz, r, h * 0.36, r); }
    }
    if (sz === 4) cliffWall(B, 0, SW, sx * SW, 0.5);   // the cliff goes on past the sides of the world, into the forest edge
    const g = B.buildChunks(CHUNK); g.traverse(o => { o.castShadow = false; }); g.position.set(sx * SW, 0, sz * SH); (sz <= 3 ? inn : out).add(g);
  }
  const H = new Builder(), hr = rng(5150);   // the hill above the dungeon: rounded relief climbing to the north, cooler grass on top, rock where it is steep
  const CREST = [0x8a7a66, 0x7b6c5b];
  const hillH = (x, z) => { z -= 30; const d = 30.9 - z;   // the outside moved 30 tiles north: the hill keeps the shape and colours it had
  return cliffTop(x) - 0.2 + 8.2 * d * d / (d * d + 60) + Math.min(1, d / 3) * (0.9 * Math.sin(x * 0.42 + z * 0.31) + 0.5 * Math.sin(x * 0.83 - z * 0.57 + 2.1) + 0.22 * Math.sin(x * 1.5 + z * 1.3 + 0.7)); };
  const hillC = (x, z, c, sl) => { z -= 30; const n = Math.sin(x * 1.3 + z * 0.7) * Math.cos(x * 0.6 - z * 1.1); c.setHex(SUMMIT[n > 0.25 ? 1 : n < -0.3 ? 2 : 0]).lerp(_c.setHex(CREST[n > 0 ? 0 : 1]), clamp((sl - 0.55) / 0.45, 0, 1)); };
  for (let x = -20; x < GW + 20; x += 10) for (let z = 10.9; z < 60; z += 10) H.raw(relief(x, z, x + 10, z + 10, 0.625, hillH, hillC, z + 10 >= 60.9 ? 1 : 0, (x) => Math.abs(x - 10.5) < 2.6));
  const plant = (r, x, z) => {   // one tuft, rock, bush or tree on the relief; r = the stream of the stretch it belongs to
    const y = hillH(x, z), k = r();
    if (Math.abs(x - 10.5) < 3 && z > 59.3) return;
    if (k < 0.6) { const s = 0.7 + r() * 0.8; for (const [dx, dz] of [[0, 0], [0.1, 0.05], [-0.09, 0.06]]) H.add(GEO.pyr, SUMMIT[(r() * 3) | 0], x + dx * s, y + 0.15 * s, z + dz * s, 0.055 * s, 0.42 * s, 0.055 * s, r() * 3, 0.3); }
    else if (k < 0.8) { const s = 0.28 + r() * 0.6; H.add(GEO.lump, STONE[(r() * 4) | 0], x, y + s * 0.2, z, s, s * 0.7, s * 0.85, r() * 3); }
    else if (k < 0.88) { const s = 0.32 + r() * 0.24; H.add(GEO.lump, GREENS[(r() * GREENS.length) | 0], x, y + s * 0.6, z, s, s * 0.8, s, r() * 3).add(GEO.lump, GREENS[(r() * GREENS.length) | 0], x + s * 0.6, y + s * 0.45, z + 0.1, s * 0.7, s * 0.6, s * 0.7, r() * 3); }
    else {
      const th = 1.1 + r() * 1.5, w = 0.8 + r() * 0.5, g1 = GREENS[(r() * GREENS.length) | 0], g2 = GREENS[(r() * GREENS.length) | 0];
      H.add(GEO.cyl, 0x8a5a2b, x, y + th * 0.22, z, 0.11 + th * 0.02, th * 0.44, 0.11 + th * 0.02);
      if (r() < 0.7) for (let j = 0; j < 3; j++) { const q = (0.62 - j * 0.14) * w; H.add(GEO.cone, j & 1 ? g2 : g1, x, y + th * (0.5 + j * 0.2), z, q, th * 0.36, q); }
      else H.add(GEO.lump, g1, x, y + th * 0.7, z, 0.5 * w, th * 0.36, 0.5 * w, r() * 3).add(GEO.lump, g2, x + 0.22, y + th * 0.9, z - 0.08, 0.32 * w, th * 0.24, 0.32 * w, r() * 3);
    }
  };
  for (let i = 0; i < 300; i++) { const x = -20 + hr() * 100, z = i < 230 ? 51 + hr() * 9.5 : 36 + hr() * 15; plant(hr, x, z); }   // tufts, rocks, bushes and trees of different sizes
  H.add(GEO.box, SUMMIT[0], 20, 5.8, -7.5, 120, 11.6, 45);   // x from -40 (where it reached before) to GW + 20   // plateau behind the crest, so nothing behind the hill shows the void
  // the cave mouth, cut into the cliff of F3 at the passage column: black inside, dirt floor going in, a continuous arch of stones over it
  H.add(GEO.box, 0x020203, 10.5, 1.15, 59.9, 2.9, 2.3, 1.9).add(GEO.box, 0x4a3828, 10.5, 0.03, 60.3, 2.5, 0.06, 2.2).add(GEO.box, CLIFF[1], 10.5, 2.9, 60.4, 3.5, 1.2, 1.6, 0, 0.06);
  for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12; H.add(GEO.box, STONE[i % 4], 10.5 - Math.cos(a) * 1.62, 0.1 + Math.sin(a) * 2.3, 60.95, 0.58, 0.62, 1.15, 0, 0, Math.atan2(2.3 * Math.cos(a), 1.62 * Math.sin(a))); }
  for (const [sx, sz] of [[8.5, 61.3], [12.6, 61.25], [9.3, 61.45]]) H.add(GEO.sph, STONE[(sx * 7 | 0) % 4], sx, 0.2, sz, 0.34, 0.24, 0.3);   // stones fallen at the foot of the arch
  const hg = H.buildChunks(10); hg.traverse(o => { o.castShadow = false; }); out.add(hg);
  const F = new Builder(), fr = rng(31337);   // south of the dungeon: the same dark rock, kept low so it never hides Pip
  const earthH = (x, z) => 0.36 + 0.13 * Math.sin(x * 0.7 + z * 0.9) + 0.08 * Math.sin(x * 1.9 - z * 1.3 + 1.1) + 0.06 * Math.sin(x * 0.31 + 2.2);
  for (let x = -20; x < GW + 20; x += 10) for (let z = 60; z < 78; z += 9) F.raw(relief(x, z, x + 10, z + 9, 0.5, earthH, rockC));
  for (let x = -19; x < 80; x += 2.4) {   // big stones against the wall, where the blur is weakest (none in front of the way out)
    const s = 0.7 + fr() * 0.7, px = x + fr() * 1.2, pz = 60.5 + fr() * 0.9;
    if (Math.abs(px - 10.5) < 2.6) continue;
    F.add(GEO.lump, SLAB[(fr() * 4) | 0], px, earthH(px, pz) + s * 0.3, pz, s, s * 0.6, s * 0.8, fr() * 3);
  }
  for (let i = 0; i < 70; i++) { const x = -20 + fr() * 100, z = 61.6 + fr() * 16, s = fr() < 0.5 ? 0.35 + fr() * 0.25 : 0.7 + fr() * 0.5; F.add(GEO.lump, SLAB[(fr() * 4) | 0], x, earthH(x, z) + s * 0.3, z, s, s * 0.62, s * 0.8, fr() * 3); }
  for (let i = 0; i < 26; i++) { const x = -20 + fr() * 100, z = 60.4 + fr() * 17; F.add(GEO.box, 0x0a0806, x, earthH(x, z) + 0.02, z, 0.14, 0.08, 1.6 + fr() * 1.8, fr() * 3); }   // cracks
  for (const [x, z, a] of [[6.2, 61.4, 0.4], [6.9, 62.2, 1.2], [7.9, 62.7, 0.2], [14.6, 61.2, 2.2], [15.2, 62.0, 1.5]]) F.add(GEO.cyl, 0x4a3524, x, earthH(x, z) + 0.05, z, 0.09, 1.1, 0.09, a, 0, Math.PI / 2);   // roots coming out of the wall
  const fg = F.buildChunks(10); fg.traverse(o => { o.castShadow = false; }); inn.add(fg);
  // the way out to the forest: a low stone arch in the south wall of D1, daylight in the opening and warm light spilling over the floor
  const EX = new Builder();
  for (const x of [9.5, 11.5]) EX.add(GEO.box, T_STONE[3], x, 0.6, 59.6, 0.5, 1.2, 0.95);   // el arco de salida de D1, en la piedra del templo
  for (let i = 0; i <= 6; i++) { const a = Math.PI * i / 6; EX.add(GEO.box, i === 3 ? T_GOLD : i % 2 ? T_CAP[0] : T_STONE[1], 10.5 - Math.cos(a) * 1.0, 0.6 + Math.sin(a) * 0.62, 59.6, 0.56, 0.42, 0.95, 0, 0, Math.atan2(0.62 * Math.cos(a), 1.0 * Math.sin(a))); }
  const eg = EX.buildChunks(CHUNK); eg.traverse(o => { o.castShadow = false; }); inn.add(eg);
  const glow = new THREE.Mesh(GEO.box, new THREE.MeshBasicMaterial({ color: 0xffe6a8 })); glow.position.set(10.5, 0.5, 59.95); glow.scale.set(1.5, 1.0, 0.12);
  const gc = document.createElement('canvas'); gc.width = gc.height = 64;
  const gg = gc.getContext('2d'), gr = gg.createLinearGradient(0, 64, 0, 0); gr.addColorStop(0, 'rgba(255,214,130,0.9)'); gr.addColorStop(1, 'rgba(255,214,130,0)'); gg.fillStyle = gr; gg.fillRect(0, 0, 64, 64);
  const spill = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(gc), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  spill.rotation.x = -Math.PI / 2; spill.position.set(10.5, 0.03, 58.4);
  inn.add(glow, spill);
  S.scenery = { in: inn, out };
  world.add(inn, out);
}


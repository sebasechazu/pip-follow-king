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
  { id: 'F3', sx: 0, sz: 4, kind: 'forest', sign: ['Las bellotas doradas están donde hay muchos arbustos.'], map: [
    '####################',
    '#tt.btt..r...t..a.t.',
    '#t...tt.r.,s..t...t.',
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
  { id: 'F1', sx: 1, sz: 4, kind: 'forest', portal: 'selva', sign: ['NORTE: el portal verde.  OESTE y ESTE: el bosque.  SUR: la aldea.'], map: [
    '####################',
    '...t.....bO....bbab.',
    '..1..bb.......tbb.b.',
    '...........2..bb....',
    '..t.............bb..',
    '....o..r....1.......',
    ',,,,,,,,,,,,,..t....',
    ',,,,,,,,,,,,,,,,,,,,',
    ',,,,,,,,,,,,s.......',
    '..bb....3,,,.t....t.',
    '.t...t...,,,.~~~~.r.',
    '......p..,,,.~~~~...',
    '...t....b,,,....o.2.',
    '.b.......,,,.....t..',
    '........r,,,........'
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
  { id: 'V', sx: 1, sz: 5, kind: 'village', face: { x: 10, z: 7 }, sign: ['Cuatro portales, cuatro Guardianes.', 'Cortá los arbustos: ¡algunos tienen monedas!'], map: [
    '........j,,,........', '..hhh.hhh,,,.t..hhh.', '..hhh.hhh,,,.w..hhh.', '...,T.L,.,,,s....,O.', '...,..l,,,,,,,l..,..', '...,..,,,,,,,,,..,..', 'j,,,,,,,,uuu,,,,,,,j',
    ',,,,,,,,,uuu,,,,,,,,', '.,,,,,,,,uuu,,,,,,,.', '...,..,,,,,,,,,..,..', '...,M.l,,,,,,,l.N,..', '..hhh....,,,HHH.hhh.', '.thhh..t.,,,HHH.hhh.', '........j,,,,P......',
    '.........,,,........'] },
  { id: 'F4', sx: 0, sz: 5, kind: 'forest', portal: 'nieve', map: [
    '#........,..........',
    '#....r..b.,......b..',
    '#.....b...,......t..',
    '#..1.....b,.........',
    '#.........,.bb......',
    '#.........,....p....',
    '#.........,...4..b.r',
    'O........c,,,,,,,,,,',
    '#........b..........',
    '#.......b...........',
    '#....1.....4........',
    '#.t..........b..r...',
    '#.....o..........t..',
    '#............1......',
    '#...................'
  ] },
  { id: 'F5', sx: 2, sz: 5, kind: 'forest', portal: 'desierto', sign: ['Hay un cofre en la orilla. ¡Cuidado con los bichos!'], map: [
    '.........,.........#',
    '.t...tb..,..r...b.t#',
    '...1,,,,,,,,,,t...##',
    '....,......r.,....##',
    '..t.,.b~~~~..,.....#',
    '....,.~~~~~~.,t...##',
    'r...,..~~~~~.,....##',
    ',,,,,s.~~~~~~,.....O',
    '......~~~~~~.,.3..##',
    '...t...~~~~..c....##',
    '.r..........1.....##',
    '..b..............o##',
    '................4.##',
    '....t......b......##',
    '...................#'
  ] },
  { id: 'D6', sx: 0, sz: 2, kind: 'dungeon', bossKind: 'baron', map: [   // the Baron's arena: wide open, one way in from D8
    '####################', '#..................#', '#..................#', '#..................#', '#..................#', '#..................#', '#..................#',
    '#...................', '#..................#', '#..................#', '#..................#', '#..................#', '#..................#', '#..................#',
    '####################'] },
  // Optional rooms, walked around the main path: D7 and D8 on the way to D4, and the prize detour D9 -> D10 -> D12. Puzzles mixed with enemies: the gate opens by pushing blocks (D7, D9, D10), by clearing the room (D8, D11, both with clear: true) or by both (D11).
  { id: 'D7', sx: 2, sz: 2, kind: 'dungeon', torchX: [4, 15], sign: ['Empujá los bloques hasta las placas rojas y la reja se abre.', 'La placa violeta vuelve todo al principio.'], map: [
    '####################', '#..................#', '#..............1...#', '#....##......##S...#', '#....#........#....#', '#..s......B........#', '#......#....#......#',
    'G.........R........#', '#......#....#......#', '#....S...B.........#', '#....#........#....#', '#....##......##....#', '#...1...........3..#', '#..................#',
    '##########.#########'] },
  { id: 'D8', sx: 1, sz: 2, kind: 'dungeon', torchX: [3, 16], clear: true, sign: ['Esta reja no se abre con bloques:', 'vencé a todos los bichos de la sala.'], map: [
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
    '.....5...........c.#', '#..##..........##..#', '#..................#', '#....#........#....#', '#....##......##....#',     '#..3.......6.......#', '#..................#',
    '####################'] },
  // Las tres pantallas nuevas del centro, al final del array: el índice es la semilla del aspecto, así que las existentes no se mueven.
  { id: 'F6', sx: 0, sz: 6, kind: 'forest', map: [
    '#...................',
    '#..t....b....2.....#',
    '#.....t......b...3.#',
    '#.t...b..1....t....#',
    '#...r.......,...b..#',
    '#..b....t..,...,...#',
    '#......4....,...t..#',
    '#.......,....,,,,,,.',
    '#..t.....b.,......b#',
    '#....b...t.,..1....#',
    '#..1......,.....o..#',
    '#.....t..b,........#',
    '#.t..b....,...c....#',
    '#....o......,.....t#',
    '####################'
  ] },
  { id: 'F7', sx: 1, sz: 6, kind: 'forest', portal: 'costa', map: [
    '.........,,,........',
    '#..t.....,,,....b..#',
    '#....b...,,,..1....#',
    '#.t......,,,.....t.#',
    '#....1...,,,..b....#',
    '#..b.....,,,.......#',
    '#.....t..,,,..3....#',
    ',,,,,,,,,,,,,,,,,,,,',
    '#.......,,,....t...#',
    '#..t....,,,....b...#',
    '#....b..,,,..2.....#',
    '#..1....,,,....c.t.#',
    '#......t,,,..b.....#',
    '#..b.....,,,.......#',
    '##########O#########'
  ] },
  { id: 'F8', sx: 2, sz: 6, kind: 'forest', map: [
    '...................#',
    '#..t....b....1.....#',
    '#....b......2...t..#',
    '#.t...r.......,...b#',
    '#...b.....,,,..t...#',
    '#..1......,,,.....b#',
    '#....t...,,,..4....#',
    ',,,,,,,,,,,,,,,,,,,,',
    '#..b....,,,....t...#',
    '#....t..,,,..b...1.#',
    '#..b.....,,,......t#',
    '#.t....b.,,,..3....#',
    '#...o....,,,....b..#',
    '#..t.....,,,......c#',
    '####################'
  ] },
  // Selva (región norte, afuera): 9 pantallas al sur del templo. Van al final para conservar las semillas anteriores.
  { id: 'S1', sx: 0, sz: 4, kind: 'selva', sign: ['El templo está adelante. ¡Cuidado con los cocos!'], map: [
    '##########,#########',
    '#t.......,,,.....t.#',
    '#...b....,,,...b...#',
    '#..7.....,,,....7..#',
    '#t.......,,,........',
    '#...r....,,,s...b...',
    '#........,,,..8.....',
    '#..b.....,,,,,,,,,,,',
    '#........,,,..b.....',
    '#...t....,,,.....t..',
    '#......r.,,,........',
    '#t.......,,,..b....#',
    '#..b.....,,,....r..#',
    '#t.......,,,.....t.#',
    '######...,,,..######'
  ] },
  { id: 'S2', sx: 1, sz: 4, kind: 'selva', map: [
    '####################',
    '#...t....b.....t...#',
    '#..7............8..#',
    '#.....b.....b......#',
    '.t........p........#',
    '.....b.........t....',
    '.........r..........',
    ',,,,,,,,,,,,,,,,,,,,',
    '......8..,...b......',
    '...b.....,..........',
    '.........,........t#',
    '#..t.....,....b....#',
    '#........,.........#',
    '#....r...,...t.....#',
    '#######..,...#######'
  ] },
  { id: 'S3', sx: 2, sz: 4, kind: 'selva', map: [
    '####################',
    '#..t....~~~~...b...#',
    '#......~~~~~~......#',
    '#..7...~~~~~~...7..#',
    '#......~~~~~~......#',
    '....b...~~~~...t...#',
    '...................#',
    ',,,,,,,,,,,........#',
    '..........,,,,,....#',
    '....8.....,........#',
    '#........b,....t...#',
    '#..t......,,,,,c...#',
    '#....b....,....r...#',
    '#.........,..b.....#',
    '########..,.########'
  ] },
  { id: 'S4', sx: 0, sz: 5, kind: 'selva', map: [
    '######...,,,..######',
    '#t.......,,,......t#',
    '#...b....,,,...8...#',
    '#........,,,.......#',
    '#..7.....,,,..b.....',
    '#........,,,.....t..',
    '#........,,,,,,,,,,,',
    '#t.......,,,,,,,,,,,',
    '#..r.....,,,,,,,,,,,',
    '#...b.....,....b....',
    '#.........,..8......',
    '#..c,,,,,,,........#',
    '#....b....,....r...#',
    '#t........,..b....t#',
    '########..,.########'
  ] },
  { id: 'S5', sx: 1, sz: 5, kind: 'selva', map: [
    '#######..,...#######',
    '#..t.....,....t....#',
    '#....b...,..7......#',
    '#........,.....b...#',
    '.........,.........#',
    '.....r...,..........',
    ',,,,,,,,,,,,........',
    ',,,,,,,,,,,,,,,,,,,,',
    ',,,,,,,,,,,,...b....',
    '.........,,,........',
    '...b.....,,,....r..#',
    '#..8.....,,,..b....#',
    '#........,,,.......#',
    '#t...b...,,,....t..#',
    '######...,,,..######'
  ] },
  { id: 'S6', sx: 2, sz: 5, kind: 'selva', map: [
    '########..,.########',
    '#..t......,...b....#',
    '#.....7...,........#',
    '#...b.....,....7...#',
    '#.........,........#',
    '..........,...t....#',
    '.....r....,.b......#',
    ',,,,,,,,,,,...p....#',
    '..........,...b....#',
    '....8.....,........#',
    '#.........,....r...#',
    '#..t..b...,........#',
    '#.........,....b...#',
    '#..r......,.....t..#',
    '########..,.########'
  ] },
  { id: 'S7', sx: 0, sz: 6, kind: 'selva', map: [
    '########..,.########',
    '#..t......,....b...#',
    '#....b....,....t...#',
    '#..7......,........#',
    '#........r,........#',
    '#.........,....b....',
    '#...~~~...,.........',
    '#...~~~...,,,,,,,,,,',
    '#....~~.....b.......',
    '#........8..........',
    '#..t..........b....#',
    '#.....b............#',
    '#........r......t..#',
    '#t............b....#',
    '####################'
  ] },
  { id: 'S8', sx: 1, sz: 6, kind: 'selva', portal: 'selva', selvaEntry: true, map: [
    '######...,,,..######',
    '#t.......,,,.....t.#',
    '#...b....,,,...b...#',
    '#........,,,.......#',
    '#..t.....,,,....t..#',
    '.........,,,........',
    '....b....,,,...b....',
    ',,,,,,,,,,,,,,,,,,,,',
    '.........,,,........',
    '....r....,,,....r...',
    '#......U.,,,.......#',
    '#..t.....,,,....b..#',
    '#........,,,.......#',
    '#t.......,,,.....t.#',
    '##########O#########'
  ] },
  { id: 'S9', sx: 2, sz: 6, kind: 'selva', map: [
    '########..,.########',
    '#...t.....,....b...#',
    '#.....8...,....t...#',
    '#...b.....,........#',
    '#.........,....7...#',
    '..........,...b....#',
    '.....r....,........#',
    ',,,,,,,,,,,........#',
    '..........,,,,,....#',
    '....b.........,....#',
    '#........8....,....#',
    '#..t..........,c...#',
    '#....b.......r.....#',
    '#t........b......t.#',
    '####################'
  ] },
  // Desierto (región este, afuera): 9 pantallas sx 0..2, sz 0..2; Pirámide: 12 pantallas sx 3..6, sz 0..2.
  { id: 'E1', sx: 0, sz: 0, kind: 'desierto', map: [
    '####################',
    '#..t....b.....r....#',
    '#....9........b....#',
    '#........o.........#',
    '#...b.........9....#',
    '#.....r.......b.....',
    '#..Z................',
    '#..,,,,,,,,,,,,,,,.,',
    '#..........,........',
    '#..b.......,...t....',
    '#..........,...Z...#',
    '#..r.......,.b.....#',
    '#......b...,....o..#',
    '#..t.......,.......#',
    '########..,.########'
  ] },
  { id: 'E2', sx: 1, sz: 0, kind: 'desierto', map: [
    '####################',
    '#...r....b....t....#',
    '#..Z............9..#',
    '#.....b.....b......#',
    '#........p.........#',
    '....t.........r.....',
    '.........b..........',
    ',,,,,,,,,,,,,,,,,,,,',
    '......9..,...b......',
    '...b.....,..........',
    '#........,........t#',
    '#..o.....,....Z....#',
    '#........,.........#',
    '#....b...,...r.....#',
    '########..,.########'
  ] },
  { id: 'E3', sx: 2, sz: 0, kind: 'desierto', map: [
    '####################',
    '#..t....b....r.....#',
    '#.....9.........b..#',
    '#........o.........#',
    '#...b........Z.....#',
    '.....r........b....#',
    '..........9........#',
    ',,,,,,,,,,,........#',
    '..........,,,,,....#',
    '....b.........,....#',
    '#........,....,....#',
    '#..t.....,....,,c..#',
    '#....Z...,.........#',
    '#........,....b....#',
    '########..,.########'
  ] },
  { id: 'E4', sx: 0, sz: 1, kind: 'desierto', portal: 'desierto', map: [
    '########..,.########',
    '#..t......,....b...#',
    '#.....b...,....r...#',
    '#.........,........#',
    '#....K....,....t...#',
    '#.........,.........',
    '#..b......,,,,,,,,,,',
    'O,,,,,,,,,,,,,,,,,,,',
    '#.........,,,,,,,,,,',
    '#....o....,....b....',
    '#.........,........#',
    '#..r......,...b....#',
    '#.....b...,....t...#',
    '#.........,........#',
    '########..,.########'
  ] },
  { id: 'E5', sx: 1, sz: 1, kind: 'desierto', map: [
    '########..,.########',
    '#...b.....,....t...#',
    '#..9......,...Z....#',
    '#........r,........#',
    '#..t......,....b...#',
    '..........,...o.....',
    ',,,,,,,,,,,,,,,,,,,,',
    ',,,,,,,,,,,,,,,,,,,,',
    ',,,,,,,,,,,,,,,,,,,,',
    '.....b....,...r.....',
    '#.........,........#',
    '#..Z..b...,....9...#',
    '#.........,....b...#',
    '#..r......,.....t..#',
    '########..,.########'
  ] },
  { id: 'E6', sx: 2, sz: 1, kind: 'desierto', map: [
    '########..,.########',
    '#..t......,....b...#',
    '#....9....,........#',
    '#...b.....,....Z...#',
    '#.........,........#',
    '..........,...r....#',
    ',,,,,,,,,,.,,,,,,,,#',
    ',,,,,,,,,,,,,,,,,,,,',
    ',,,,,,,,,,.b,,,,,,,#',
    '....Z.....,........#',
    '#........b,....9...#',
    '#..o......,........#',
    '#....b....,....t...#',
    '#.........,........#',
    '########..,.########'
  ] },
  { id: 'E7', sx: 0, sz: 2, kind: 'desierto', map: [
    '########..,.########',
    '#..r......,....b...#',
    '#....b....,....t...#',
    '#..Z......,........#',
    '#.........,....9...#',
    '#....o....,.........',
    '#.........,....b....',
    '#...c,,,,,,.........',
    '#........r,.........',
    '#..b......,....Z....',
    '#.........,........#',
    '#..t......,...b....#',
    '#....b....,....r...#',
    '#.........,........#',
    '####################'
  ] },
  { id: 'E8', sx: 1, sz: 2, kind: 'desierto', map: [
    '########..,.########',
    '#..b......,....r...#',
    '#....9....,....b...#',
    '#........t,........#',
    '#.........,....Z...#',
    '.....b....,.........',
    '..........,...o.....',
    ',,,,,,,,,,,,,,,,,,,,',
    '......Z...,....b....',
    '...r......,.........',
    '#.........p........#',
    '#..t..b........b...#',
    '#.........9........#',
    '#....o.............#',
    '####################'
  ] },
  { id: 'E9', sx: 2, sz: 2, kind: 'desierto', map: [
    '########..,.########',
    '#..t......,....b...#',
    '#.....Z...,........#',
    '#...b.....,....9...#',
    '#.........,........#',
    '.....r....,....t...#',
    '..........,...b....#',
    ',,,,,,,,,,,........#',
    '..........,,,,,....#',
    '....9.........,....#',
    '#........Z....,....#',
    '#..b..........,c...#',
    '#.....o.......r....#',
    '#..t......b........#',
    '####################'
  ] },
  { id: 'P1', sx: 3, sz: 1, kind: 'piramide', torchX: [4, 15], gateTime: 4.5, sign: ['Pisá la placa y corré: la reja se cierra pronto.'], map: [
    '##########.#########',
    '#..................#',
    '#..##..........##..#',
    '#..#.....9......#..#',
    '#..................#',
    '#..s.....##........#',
    '#..................#',
    '........Z..........#',
    '#..................#',
    '#.........X........#',
    '#..#............#..#',
    '#..##..........##..#',
    '#..................#',
    '#..................#',
    '##########G#########'
  ] },
  { id: 'P2', sx: 3, sz: 2, kind: 'piramide', torchX: [4, 15], map: [
    '##########.#########',
    '#..................#',
    '#....##......##....#',
    '#....#...9....#....#',
    '#..................#',
    '#.......Z..........#',
    '#..................#',
    '#...................',
    '#.........9.........',
    '#...................',
    '#....#........#....#',
    '#....##......##....#',
    '#..................#',
    '#..................#',
    '####################'
  ] },
  { id: 'P3', sx: 3, sz: 0, kind: 'piramide', torchX: [4, 15], map: [
    '####################',
    '#..................#',
    '#..##..........##..#',
    '#..#..9......9..#..#',
    '#..................#',
    '#.......####.......#',
    '#..................#',
    '#.........Z.........',
    '#...................',
    '#.......####........',
    '#..#............#..#',
    '#..##..........##..#',
    '#..................#',
    '#..................#',
    '##########.#########'
  ] },
  { id: 'P4', sx: 4, sz: 1, kind: 'piramide', torchX: [4, 15], gateTime: 4.4, map: [
    '####################',
    '#..................#',
    '#...####....####...#',
    '#...#..........#...#',
    '#......9....Z......#',
    '#..................#',
    '#..##..........##..#',
    '#..X...............G',
    '#..##..........##..#',
    '#..................#',
    '#...#..........#...#',
    '#...####....####...#',
    '#..................#',
    '#..................#',
    '##########.#########'
  ] },
  { id: 'P5', sx: 4, sz: 2, kind: 'piramide', torchX: [4, 15], clear: true, map: [
    '##########G#########',
    '#..................#',
    '#..##..........##..#',
    '#..#..9......Z..#..#',
    '#..................#',
    '#......##..##......#',
    '#..................#',
    '...................#',
    '.........9.........#',
    '........Z..........#',
    '#......##..##......#',
    '#..#............#..#',
    '#..##..........##..#',
    '#..................#',
    '####################'
  ] },
  { id: 'P6', sx: 4, sz: 0, kind: 'piramide', torchX: [4, 15], gateTime: 4.2, map: [
    '####################',
    '#..................#',
    '#...###......###...#',
    '#...#....Z.....#...#',
    '#..................#',
    '#......9....Z......#',
    '#..................#',
    '.........X.........G',
    '...................#',
    '...................#',
    '#...#..........#...#',
    '#...###......###...#',
    '#..................#',
    '#..................#',
    '####################'
  ] },
  { id: 'P7', sx: 5, sz: 1, kind: 'piramide', torchX: [4, 15], map: [
    '####################',
    '#..................#',
    '#...##........##...#',
    '#...#....9.....#...#',
    '#..................#',
    '#......##..##......#',
    '#.........Z........#',
    '....................',
    '#......##..##......#',
    '#.............9....#',
    '#...#..........#...#',
    '#...##........##...#',
    '#..................#',
    '#..................#',
    '##########.#########'
  ] },
  { id: 'P8', sx: 5, sz: 2, kind: 'piramide', torchX: [4, 15], gateTime: 4.0, map: [
    '##########.#########',
    '#..................#',
    '#...##........##...#',
    '#...#..Z....9..#...#',
    '#..................#',
    '#......##..##......#',
    '#..................#',
    '#........X.........G',
    '#......##..##......#',
    '#...........Z......#',
    '#...#..........#...#',
    '#...##........##...#',
    '#..................#',
    '#..................#',
    '####################'
  ] },
  { id: 'P9', sx: 5, sz: 0, kind: 'piramide', torchX: [4, 15], chest: 'heart', map: [
    '####################',
    '#..................#',
    '#..##..........##..#',
    '#..#.....9......#..#',
    '#..................#',
    '#.......####.......#',
    '#..................#',
    '................c..#',
    '#..................#',
    '#.......Z..........#',
    '#..#............#..#',
    '#..##..........##..#',
    '#..................#',
    '#..................#',
    '####################'
  ] },
  { id: 'P10', sx: 6, sz: 1, kind: 'piramide', torchX: [4, 15], doorFlag: 'doorEste', map: [
    '##########.#########',
    '##########D#########',
    '#..##..........##..#',
    '#..#............#..#',
    '#......9....Z......#',
    '#..................#',
    '#......##..##......#',
    '...................#',
    '#......##..##......#',
    '#........9.........#',
    '#..#............#..#',
    '#..##..........##..#',
    '#..................#',
    '#..................#',
    '####################'
  ] },
  { id: 'P11', sx: 6, sz: 2, kind: 'piramide', torchX: [4, 15], map: [
    '####################',
    '#..................#',
    '#...##........##...#',
    '#...#...9......#...#',
    '#..................#',
    '#......##..##......#',
    '#.............Z....#',
    '..............k....#',
    '#..................#',
    '#......9...........#',
    '#...#..........#...#',
    '#...##........##...#',
    '#..................#',
    '#..................#',
    '####################'
  ] },
  { id: 'P12', sx: 6, sz: 0, kind: 'piramide', torchX: [4, 15], isBoss: true, bossKind: 'escorpion', map: [
    '####################',
    '#..................#',
    '#..................#',
    '#..................#',
    '#....#........#....#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#....#........#....#',
    '#..................#',
    '#..................#',
    '#..................#',
    '##########.#########'
  ] },
];
// Regiones: cada pantalla pertenece a una. El orden del array no cambia: el índice es la semilla del aspecto de cada pantalla.
// Cada región tiene su propia grilla (celdas sx/sz desde z0, cols × rows); las de mazmorra pueden tener zona de afuera y zona de adentro.
const isDungeon = (k) => k === 'dungeon' || k === 'piramide';
const zoneOf = (s) => isDungeon(s.kind) ? 1 : 0;
const REGION_SCREENS = {
  centro: ['F3', 'F1', 'F2', 'V', 'F4', 'F5', 'F6', 'F7', 'F8'],
  norte: ['D5', 'D4', 'D1', 'D2', 'D3', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9'],
  este: ['E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E8', 'E9', 'P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9', 'P10', 'P11', 'P12'],
};
const REGIONS = {};
for (const d of SCREENS) {
  const rid = Object.keys(REGION_SCREENS).find(k => REGION_SCREENS[k].includes(d.id));
  if (!rid) throw new Error(`Pantalla ${d.id}: no está en ninguna región`);
  d.region = rid;
  const r = REGIONS[rid] || (REGIONS[rid] = { id: rid, screens: [], cols: 0, rows: 0, z0: Infinity });
  r.screens.push(d); r.z0 = Math.min(r.z0, d.sz); r.cols = Math.max(r.cols, d.sx + 1); r.rows = Math.max(r.rows, d.sz + 1 - r.z0);
}
// La casilla de cada portal en el mundo: sirve para despejar el terreno alrededor y para los pinos de afuera.
const PORTAL_TILES = SCREENS.filter(d => d.portal).map(d => { const r = d.map.findIndex(x => x.includes('O')), c = r < 0 ? -1 : d.map[r].indexOf('O'); return { id: d.id, row: r, col: c, x: d.sx * SW + c + 0.5, z: d.sz * SH + r + 0.5 }; });
const SOLID_CH = new Set('#~trhHfbGDcsBMNOTLUKwlmoujOp'.split(''));   // O: portal, j: mojón, p: árbol de pienso, H: casa de Pip, U: Tula, K: Kadir
// Portales y cruces entre regiones: Pip pisa la casilla de salida o mira la del portal (de, x, z) y aparece en (tx, tz) de la pantalla `a`; con `portal` solo se cruza si está abierto.
const CRUCES = [
  { de: 'F1', x: 10, z: 1, a: 'S8', tx: 10, tz: 12, dir: Math.PI, portal: true, p: 0.9 },        // portal norte: de F1 a la selva (S8)
  { de: 'S8', x: 10, z: 14, a: 'F1', tx: 10, tz: 2, dir: 0, portal: true, p: 0.9 },              // portal de vuelta al centro
  { de: 'F5', x: 19, z: 7, a: 'E4', tx: 2, tz: 7, dir: Math.PI / 2, portal: true, p: 0.9 },      // portal este: de F5 al desierto (E4)
  { de: 'E4', x: 0, z: 7, a: 'F5', tx: 17, tz: 7, dir: -Math.PI / 2, portal: true, p: 0.9 },     // portal de vuelta al centro
  { de: 'F4', x: 0, z: 7, a: null, portal: true, p: 0.9 },                                       // portal oeste: apagado hasta que exista su región
  { de: 'F7', x: 10, z: 14, a: null, portal: true, p: 0.9 },                                     // portal sur
];
const TORCH_X = [4, 15];   // default torch columns of a dungeon screen (def.torchX overrides it)
const THEMES = {
  village: { sky: 0xffffff, gnd: 0x9bbf6b, hi: 1.0, sun: 0xfff0d8, si: 2.6, bg: 0x3f9a3a, song: 'village' },
  forest: { sky: 0xf4ffe8, gnd: 0x7fae5a, hi: 0.95, sun: 0xfff4c8, si: 2.5, bg: 0x3f9a3a, song: 'village' },
  selva: { ...REGION_LUZ.selva, song: 'forest' },
  desierto: { ...REGION_LUZ.desierto, song: 'forest' },
  piramide: { sky: 0xf5dfa8, gnd: 0x3a2814, hi: 0.78, sun: 0xffe09c, si: 1.65, bg: 0x1c140b, song: 'dungeon' },
  dungeon: { sky: 0xe8dcc0, gnd: 0x2a2118, hi: 0.75, sun: 0xffe6c4, si: 1.5, bg: 0x14100c, song: 'dungeon' },   // luz cálida: la piedra del templo no admite tinte azul
  boss: { sky: 0xe0b0c8, gnd: 0x2c1820, hi: 0.75, sun: 0xffd0e0, si: 1.5, bg: 0x1c1014, song: 'boss' },
};

const NPCS = {
  M: { name: 'Anciana Marla', roam: 0.7, robe: true, top: 0x8e6bbf, hair: 0xe9e9f0, acc: 0xffd23c, skin: 0xf2c9a0,
    after() { if (S.flags.quest) return; S.flags.quest = true; openPortal(); sfx.seal(); toast('¡El portal verde se abrió!'); } },
  N: { name: 'Bruna', roam: 1.0, top: 0xc94f3d, bottom: 0x4a4a5a, hair: 0x3b2a20, acc: 0xe8dcc0, hat: 'bandana', apron: true,
    after() {
      const p = S.p, f = S.flags;
      if (f.quest && !f.encargoDone && p.coins >= 30) { p.coins -= 30; p.maxHp += 2; p.hp = p.maxHp; f.encargoDone = true; sfx.heart(); toast('¡Obtuviste un contenedor de corazón!'); }   // encargo: 30 monedas por un contenedor
      if (p.lvl < 2 && p.coins >= 25) { p.coins -= 25; p.lvl = 2; applyBlade(); sfx.key(); toast('¡Espada mejorada!'); }
      else if (p.lvl === 2 && f.ambar && p.coins >= 60) { p.coins -= 60; p.lvl = 3; applyBlade(); sfx.key(); toast('¡Espada mejorada al máximo!'); }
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
    after() { const f = S.flags; if (!f.garrote) { f.garrote = true; sfx.key(); toast('¡Recibiste el garrote! Cambiá con Q o el botón.'); updateHUD(); } if (f.quest && !f.tomas) f.tomas = true; } },
  L: { name: 'Lía', roam: 0.8, top: 0xe07aa8, bottom: 0x5a4a6b, hair: 0xb5651d, acc: 0xffffff, hat: 'bun',
    after() { const f = S.flags; if (f.tomas && !f.lia) f.lia = true; } },
  mila: { name: 'Mila', still: true, top: 0x7c5cbf, bottom: 0x4a3b2a, hair: 0x2b1d14, acc: 0xffd23c, hat: 'bandana', apron: true, skin: 0xe8b98c, after: openShop },   // the vendor: not a map tile, she stands at the stall
  U: { name: 'Tula', roam: 0.6, build: buildTula,
    after() {
      if (S.flags.panuelo) return;
      S.flags.panuelo = true;
      for (const s of S.screens) if (s.clueMesh) { burst(s.clueMesh.userData.wx, 0.35, s.clueMesh.userData.wz, 0xffd23c, 12, 2.8); s.group.remove(s.clueMesh); s.clueMesh = null; }
      sfx.key(); toast('¡Recibiste el pañuelo de papá!', 3.2); saveGame();
    } },
  K: { name: 'Kadir', roam: 0.6, build: buildKadir,
    after() {
      if (S.flags.brujula) return;
      S.flags.brujula = true;
      for (const s of S.screens) if (s.clueMesh) { burst(s.clueMesh.userData.wx, 0.35, s.clueMesh.userData.wz, 0xffd23c, 12, 2.8); s.group.remove(s.clueMesh); s.clueMesh = null; }
      sfx.key(); toast('¡Recibiste la brújula de papá!', 3.2); saveGame();
    } },
};
const TALK = {
  M() {
    if (gemasEncendidas().length >= REGION_ORDER.length) return ['¡La fuente está entera! Mirá… ¡algo se está abriendo!'];
    if (S.flags.bossDead) return ['¡La primera gema! Ahora se abren los otros portales.', 'Podés ir por donde quieras.'];
    return S.flags.quest
      ? ['El portal verde está al norte. ¡Andá con cuidado!']
      : ['¡Pip! La fuente se apagó.', 'Tiene cuatro gemas, y cada una la cuida un Guardián.', 'Los Guardianes se despertaron de muy mal humor.', 'Con las cuatro gemas, la fuente va a estar entera.', 'Empezá por el portal verde, al norte. ¡Yo lo abro!'];
  },
  N() { const p = S.p, f = S.flags;
    if (f.quest && !f.encargoDone) {   // encargo: 30 monedas por un corazón
      const lines = p.coins >= 30
        ? ['¡Genial! Este corazón es para vos.']
        : [`Estoy juntando monedas. Traeme 30 y te doy un corazón. Tenés ${p.coins}.`];
      const rem = p.coins >= 30 ? p.coins - 30 : p.coins;
      if (p.lvl < 2 && rem >= 25) lines.push('Por 25 monedas te afilo la espada. ¡Va a pegar el doble!', '¡Mirá cómo brilla!');
      else if (p.lvl === 2 && f.ambar && rem >= 60) lines.push('Con ámbar de la pirámide y 60 monedas, queda mejor todavía.', '¡Mirá cómo brilla!');
      return lines;
    }
    if (p.lvl < 2) return p.coins >= 25 ? ['Por 25 monedas te afilo la espada. ¡Va a pegar el doble!', '¡Mirá cómo brilla!'] : ['Por 25 monedas te afilo la espada. ¡Va a pegar el doble!'];
    if (p.lvl === 2) return f.ambar && p.coins >= 60 ? ['Con ámbar de la pirámide y 60 monedas, queda mejor todavía.', '¡Mirá cómo brilla!'] : ['Con ámbar de la pirámide y 60 monedas, queda mejor todavía.'];
    return ['¡Mirá cómo brilla!']; },
  T() { return S.flags.garrote
    ? ['Cambiá entre espada y garrote cuando quieras.', 'Si hacés amigos a muchos, el Guardián va a querer charlar.']
    : ['Tomá este garrote. No lastima: hace dormir.', 'Si le das comida a un dormido, se despierta contento.', 'Y ya no te va a atacar. ¡Es tu amigo!']; },
  L() { return ['Mila vende comida para los bichos.', 'También crece en los árboles de pienso.']; },
  mila() { return ['¡Hola, Pip! Tengo ropa y comida para bichos.', 'La ropa con candado se abre cuando vencés a un Guardián.']; },
  O() { const p = S.p, f = S.flags; return f.odo2 ? ['¡Las seis! Sos increíble, Pip.']
    : !f.odo1 && p.acorns >= 6 ? ['¡Tres bellotas! Tomá tu corazón.', '¡Las seis! Sos increíble, Pip.']
    : f.odo1 && p.acorns >= 6 ? ['¡Las seis! Sos increíble, Pip.']
    : !f.odo1 && p.acorns >= 3 ? ['¡Tres bellotas! Tomá tu corazón.']
    : f.odo1 ? ['Junto bellotas doradas. ¡Hay seis escondidas!', `Traeme las que faltan y te doy otro corazón. Tenés ${p.acorns}.`]
    : ['Junto bellotas doradas. ¡Hay seis escondidas!', `Traeme tres y te doy un corazón. Tenés ${p.acorns}.`]; },
  U() {
    if (!S.flags.panuelo) return S.flags.bossDead
      ? ['¡Hola! Soy Tula, exploradora.', 'Vi pasar a tu papá. Se le cayó este pañuelo.']
      : ['¡Hola! Soy Tula, exploradora.', 'El Rey se despertó y su templo está lleno de bichos.', 'Vi pasar a tu papá. Se le cayó este pañuelo.'];
    return S.flags.bossDead
      ? ['¡Hola! Soy Tula, exploradora.']
      : ['¡Hola! Soy Tula, exploradora.', 'El Rey se despertó y su templo está lleno de bichos.'];
  },
  K() {
    if (!S.flags.brujula) return S.flags.escorpionDead
      ? ['Soy Kadir. Vendo cosas de aquí para allá.', 'Tu papá pasó por acá. Me pidió que te diera su brújula.']
      : ['Soy Kadir. Vendo cosas de aquí para allá.', 'El Escorpión no deja cruzar las dunas.', 'Tu papá pasó por acá. Me pidió que te diera su brújula.'];
    return S.flags.escorpionDead
      ? ['Soy Kadir. Vendo cosas de aquí para allá.']
      : ['Soy Kadir. Vendo cosas de aquí para allá.', 'El Escorpión no deja cruzar las dunas.'];
  },
};

const BASE_CH = new Set([...SOLID_CH, ...'.,PakSRX']);
const NPC_CH = new Set(['M', 'N', 'O', 'T', 'L', 'U', 'K']);
const BASE_PASS_CH = new Set(['.', ',', 'P', 'a', 'k', 'S', 'R', 'D', 'G', 'X']);   // what a border tile may face in the neighbouring screen
// Fails fast, before anything is built, so a broken screen shows up at boot instead of at runtime. Cada región se valida en su propia grilla.
function validateScreens() {
  const fail = (m) => { throw new Error(m); };
  const at = (x, z) => `fila ${z + 1}, columna ${x + 1}`;
  const VALID_CH = new Set([...BASE_CH, ...ENEMY_CH]), PASS_CH = new Set([...BASE_PASS_CH, ...ENEMY_CH]);   // enemy characters come from the enemy table
  const starts = [], portales = [];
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
      if (d.portal) portales.push(d.id + ' (' + r.id + ')');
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
  const centroPortales = portales.filter(p => p.endsWith('(centro)'));
  if (centroPortales.length !== 4) fail(`Tienen que haber exactamente 4 portales en el centro; hay ${centroPortales.length}${centroPortales.length ? ' (' + centroPortales.join(', ') + ')' : ''}`);
  for (const r of Object.values(REGIONS)) if (r.id !== 'centro' && r.screens.filter(d => d.portal).length > 1) fail(`La región ${r.id} tiene más de un portal`);
  for (const d of SCREENS.filter(x => x.portal)) if (!d.map.some(r => r.includes('O'))) fail(`Pantalla ${d.id}: tiene portal pero no tiene casilla O`);
  if (starts.length !== 1 || !starts[0].endsWith('(centro)')) fail(`Tiene que haber exactamente una casilla P en todo el mundo, en el centro; hay ${starts.length}${starts.length ? ' (' + starts.join(', ') + ')' : ''}`);
}

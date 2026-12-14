// ============================================================
//  CONSTANTS & HELPERS
// ============================================================
const SW = 20, SH = 15;                          // one screen = 20x15 tiles
let GW = 3 * SW, GH = 6 * SH;                      // grilla de la región armada (se recalcula al armarla: las grillas son por región)
const TILT = 56 * Math.PI / 180, FOV = 28;     // fixed tilted camera
const ZOOM_PLAY = 0.55, ZOOM_TALK = 0.68;     // how much closer the camera sits than the whole-screen fit (0 = none): in play, in a conversation
const EDGE = 0.8;                              // how far into a screen Pip walks before it becomes the current one (hysteresis)
const CHUNK = 5;                                // the static scenery is merged in blocks of this many tiles, so what the camera cannot see is culled
const TAU = Math.PI * 2, EPS = 1e-3;
const MUESTRA_ON = new URLSearchParams(location.search).has('muestra');   // galería de piezas: ?muestra
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const hyp = Math.hypot;
function rng(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function angDiff(a, b) { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; }
function turn(a, b, max) { return a + clamp(angDiff(b, a), -max, max); }


// ============================================================
//  CONSTANTS & HELPERS
// ============================================================
const SW = 20, SH = 15, GW = 60, GH = 60;      // one screen = 20x15 tiles; world = 3x4 screens
const TILT = 56 * Math.PI / 180, FOV = 28;     // fixed tilted camera
const ZOOM_IN = 0.55;                          // how much closer the camera gets during a conversation (0 = none)
const TAU = Math.PI * 2, EPS = 1e-3;
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const hyp = Math.hypot;
function rng(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function angDiff(a, b) { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; }
function turn(a, b, max) { return a + clamp(angDiff(b, a), -max, max); }


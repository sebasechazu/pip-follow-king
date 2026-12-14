// ============================================================
//  AUDIO (Web Audio API: synthesized music + sound effects)
// ============================================================
const Sound = (() => {
  let ctx = null, master, mus, fx, send, nbuf, muted = false, cur = null, curName = '', step = 0, nextT = 0, swap = 0;
  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const hz = (n) => { const m = /^([A-G])([#b]?)(-?\d)$/.exec(n); const v = NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (parseInt(m[3]) + 1) * 12; return 440 * Math.pow(2, (v - 69) / 12); };
  // one bar = 8 eighth-note tokens; "-" holds the previous note, "." is a rest
  const parse = (str) => {
    const ev = [], bars = str.split('|');
    bars.forEach((bar, bi) => { const tk = bar.trim().split(/\s+/); tk.forEach((t, i) => { if (t === '-' || t === '.') return; let d = 1; while (i + d < tk.length && tk[i + d] === '-') d++; ev.push({ s: bi * 8 + i, f: hz(t), d }); }); });
    return { ev, len: bars.length * 8 };
  };
  const SONGS = {
    village: { bpm: 126, hat: 1,
      lead: 'C5 E5 G5 E5 A5 G5 E5 -|D5 F5 A5 F5 G5 - - -|E5 G5 C6 G5 A5 G5 E5 G5|D5 - B4 - C5 - - -|C5 E5 G5 E5 A5 G5 E5 -|D5 F5 A5 F5 B5 A5 G5 -|E5 D5 C5 D5 E5 G5 C6 -|C6 - G5 - C5 - - -',
      bass: 'C3 - G3 - C3 - G3 -|D3 - A3 - G3 - D3 -|C3 - G3 - A3 - E3 -|F3 - G3 - C3 - G3 -|C3 - G3 - C3 - G3 -|D3 - A3 - G3 - D3 -|C3 - E3 - F3 - G3 -|C3 - G3 - C3 - - -' },
    forest: { bpm: 100, leadType: 'triangle',
      lead: 'A4 - C5 E5 D5 C5 A4 -|G4 - B4 D5 C5 B4 G4 -|A4 - C5 E5 G5 E5 D5 C5|D5 - - - B4 - G4 -|A4 - C5 E5 D5 C5 A4 -|G4 - B4 D5 E5 D5 B4 -|E5 - D5 C5 B4 C5 A4 -|A4 - - - E4 - - -',
      bass: 'A2 - E3 - A2 - E3 -|G2 - D3 - G2 - D3 -|A2 - E3 - C3 - G3 -|D3 - A3 - G2 - D3 -|A2 - E3 - A2 - E3 -|G2 - D3 - G2 - D3 -|C3 - G3 - E3 - G3 -|A2 - E3 - A2 - - -' },
    dungeon: { bpm: 84, leadType: 'triangle', echo: 0.5,
      lead: 'D4 - - F4 - - A4 -|- - G4 - F4 - E4 -|D4 - - F4 - - A4 -|- - Bb4 - A4 - - -|D5 - - C5 - - A4 -|- - Bb4 - A4 - F4 -|E4 - - G4 - - Bb4 -|A4 - - - - - - -',
      bass: 'D2 - - - A2 - - -|D2 - - - C3 - - -|D2 - - - A2 - - -|Bb2 - - - A2 - - -|D2 - - - A2 - - -|Bb2 - - - F2 - - -|E2 - - - G2 - - -|A2 - - - - - - -' },
    boss: { bpm: 152, hat: 1,
      lead: 'E5 E5 G5 E5 B5 A5 G5 E5|E5 E5 G5 E5 D5 E5 F#5 D5|E5 E5 G5 E5 B5 A5 G5 E5|B5 - A5 - G5 - F#5 -|C5 C5 E5 C5 G5 F5 E5 C5|C5 C5 E5 C5 B4 C5 D5 B4|D5 D5 F#5 D5 A5 G5 F#5 D5|B4 - D5 - F#5 - B5 -',
      bass: 'E2 E2 E3 E2 E2 E2 E3 E2|E2 E2 E3 E2 D2 D2 D3 D2|E2 E2 E3 E2 E2 E2 E3 E2|E2 E2 E3 E2 B2 B2 B3 B2|C2 C2 C3 C2 C2 C2 C3 C2|C2 C2 C3 C2 C2 C2 C3 C2|D2 D2 D3 D2 D2 D2 D3 D2|B2 B2 B3 B2 B2 B2 B3 B2' },
  };
  for (const k in SONGS) { SONGS[k].lead = parse(SONGS[k].lead); SONGS[k].bass = parse(SONGS[k].bass); }

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.9; master.connect(ctx.destination);
    mus = ctx.createGain(); mus.gain.value = 0.42; mus.connect(master);
    fx = ctx.createGain(); fx.gain.value = 0.6; fx.connect(master);
    send = ctx.createGain(); send.gain.value = 0;
    const dl = ctx.createDelay(1), fb = ctx.createGain(); dl.delayTime.value = 0.3; fb.gain.value = 0.4;
    mus.connect(send); send.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(master);
    nbuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    setInterval(tick, 60);
    if (curName) { const n = curName; curName = ''; play(n); }
  }
  function tone(freq, t0, dur, type, vol, dest, slide) {
    const t = ctx.currentTime + t0, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.03);
  }
  function noise(t0, dur, vol, fc, dest, slide) {
    const t = ctx.currentTime + t0, s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = nbuf; fl.type = 'bandpass'; fl.Q.value = 0.8; fl.frequency.setValueAtTime(fc, t);
    if (slide) fl.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(dest); s.start(t); s.stop(t + dur + 0.02);
  }
  function play(name) {
    if (!ctx) { curName = name; return; }
    if (name === curName) return;
    curName = name; clearTimeout(swap);
    const start = () => {
      const next = name ? SONGS[name] : null;
      if (next !== cur) { cur = next; step = 0; nextT = ctx.currentTime + 0.12; send.gain.value = cur ? (cur.echo || 0) : 0; }   // back before the swap: the song just carries on
      mus.gain.setTargetAtTime(0.42, ctx.currentTime, 0.25);
    };
    if (!name || !cur) { start(); return; }   // silence (death, win) and the first song are immediate
    mus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.2);   // one song into another: fade out, swap, fade in
    swap = setTimeout(start, 700);
  }
  function tick() {
    if (!ctx || !cur || muted || ctx.state !== 'running') return;
    if (nextT < ctx.currentTime) nextT = ctx.currentTime + 0.05;
    const spb = 60 / cur.bpm / 2;
    while (nextT < ctx.currentTime + 0.25) {
      const t0 = nextT - ctx.currentTime;
      for (const e of cur.lead.ev) if (e.s === step) tone(e.f, t0, e.d * spb * 0.95, cur.leadType || 'square', 0.17, mus);
      for (const e of cur.bass.ev) if (e.s === step) tone(e.f, t0, e.d * spb * 0.9, 'triangle', 0.42, mus);
      if (cur.hat && step % 2 === 1) noise(t0, 0.035, 0.05, 7000, mus);
      step = (step + 1) % cur.len; nextT += spb;
    }
  }
  function toggle() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.9; return muted; }
  const seq = (notes, stepT, dur, type, vol) => notes.forEach((f, i) => tone(f, i * stepT, dur, type, vol, fx));
  const sfx = {
    swing() { noise(0, 0.14, 0.25, 2400, fx, 700); },
    bonk() { tone(190, 0, 0.11, 'triangle', 0.28, fx, 110); noise(0, 0.05, 0.15, 700, fx); },
    sleep() { seq([659, 523, 440], 0.09, 0.18, 'sine', 0.22); },
    dash() { noise(0, 0.16, 0.28, 1600, fx, 3600); tone(320, 0, 0.14, 'triangle', 0.16, fx, 640); },
    hit() { tone(260, 0, 0.1, 'square', 0.25, fx, 90); noise(0, 0.07, 0.25, 1800, fx); },
    kill() { seq([520, 390, 260], 0.07, 0.12, 'square', 0.2); },
    hurt() { tone(330, 0, 0.25, 'sawtooth', 0.25, fx, 110); },
    clang() { tone(1250, 0, 0.09, 'square', 0.16, fx); tone(1870, 0, 0.14, 'square', 0.1, fx); },
    tink() { tone(2100, 0, 0.06, 'triangle', 0.3, fx); },
    coin() { tone(988, 0, 0.07, 'square', 0.15, fx); tone(1319, 0.07, 0.2, 'square', 0.15, fx); },
    heart() { seq([523, 659, 784], 0.07, 0.14, 'triangle', 0.3); },
    key() { seq([784, 988, 1175, 1568], 0.06, 0.14, 'square', 0.13); },
    acorn() { seq([659, 880, 1319], 0.07, 0.16, 'triangle', 0.28); },
    bush() { noise(0, 0.12, 0.25, 3500, fx, 1200); },
    push() { noise(0, 0.2, 0.2, 300, fx, 150); tone(90, 0, 0.15, 'triangle', 0.25, fx); },
    click() { tone(700, 0, 0.05, 'square', 0.2, fx); },
    gate() { noise(0, 0.7, 0.3, 200, fx, 90); tone(110, 0, 0.7, 'sawtooth', 0.1, fx, 220); },
    door() { seq([196, 262, 330], 0.12, 0.2, 'square', 0.18); },
    blip() { tone(860 + Math.random() * 140, 0, 0.035, 'square', 0.05, fx); },
    seal() { seq([392, 523, 659, 784, 1047, 1319], 0.08, 0.3, 'triangle', 0.25); },
    roar() { tone(140, 0, 0.8, 'sawtooth', 0.3, fx, 70); noise(0, 0.8, 0.25, 500, fx, 200); },
    slam() { tone(120, 0, 0.35, 'sine', 0.5, fx, 40); noise(0, 0.3, 0.4, 400, fx, 100); },
    jump() { tone(200, 0, 0.3, 'triangle', 0.2, fx, 600); },
    shoot() { tone(700, 0, 0.1, 'sine', 0.2, fx, 300); },
    windup() { tone(180, 0, 0.4, 'sawtooth', 0.1, fx, 420); },
    win() { seq([523, 659, 784, 1047, 784, 1047, 1319], 0.13, 0.22, 'square', 0.16); seq([1047, 1319, 1568], 0.93, 0.9, 'triangle', 0.26); },
    lose() { seq([392, 330, 262, 196], 0.22, 0.3, 'triangle', 0.3); },
  };
  for (const k in sfx) { const f = sfx[k]; sfx[k] = () => { if (ctx && !muted) f(); }; }
  return { init, play, toggle, sfx };
})();
const sfx = Sound.sfx;


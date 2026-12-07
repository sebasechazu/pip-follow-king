// ============================================================
//  MODELS (all built from primitives)
// ============================================================
function buildPerson(o) {
  const [mats, mm] = matsOf();
  const skin = mm(o.skin ?? 0xffd3ab), top = mm(o.top), bottom = mm(o.bottom ?? 0x6b4a2e), hair = mm(o.hair ?? 0x7a4a21), dark = mm(0x27303f), acc = mm(o.acc ?? 0xffc533),
    white = mm(0xffffff), blush = mm(0xff9a8a, { rough: 0.6 }), shoe = mm(0x3d2a1e);
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const flat = (m) => { m.rotation.x = Math.PI / 2; return m; };
  const legs = [];
  if (o.robe) body.add(mk(GEO.cone, top, 0, 0.36, 0, 0.3, 0.72, 0.3), flat(mk(GEO.tor, acc, 0, 0.06, 0, 0.29, 0.29, 0.16)));   // robe with a hem
  else for (const s of [-1, 1]) {   // legs hang from a hip pivot
    const l = new THREE.Group(); l.position.set(s * 0.1, 0.27, 0); body.add(l);
    l.add(mk(GEO.cap, bottom, 0, -0.11, 0, 0.085, 0.065, 0.085), mk(GEO.sph, shoe, 0, -0.2, 0.04, 0.09, 0.06, 0.12));
    legs.push(l);
  }
  body.add(mk(GEO.cap, top, 0, 0.45, 0, 0.2, 0.09, 0.17));
  if (!o.robe) body.add(mk(GEO.cone, top, 0, 0.34, 0, 0.25, 0.2, 0.21));   // shirt hem
  const head = new THREE.Group(); head.position.set(0, 0.87, 0); body.add(head);
  head.add(mk(GEO.sph, skin, 0, 0, 0, 0.29, 0.27, 0.28), mk(GEO.sph, dark, 0, -0.105, 0.26, 0.035, 0.013, 0.012));
  const eyes = new THREE.Group(); head.add(eyes);   // one group so the blink squashes both eyes
  for (const s of [-1, 1]) {
    eyes.add(mk(GEO.sph, dark, s * 0.1, 0, 0.255, 0.036, 0.052, 0.03), mk(GEO.sph, white, s * 0.088, 0.022, 0.282, 0.013, 0.013, 0.01));
    head.add(mk(GEO.sph, blush, s * 0.17, -0.075, 0.21, 0.05, 0.03, 0.02), mk(GEO.sph, skin, s * 0.285, -0.03, 0.02, 0.045, 0.06, 0.035));
  }
  if (o.hat === 'bun') head.add(mk(GEO.sph, hair, 0, 0.06, -0.05, 0.3, 0.27, 0.29), mk(GEO.sph, hair, 0, 0.33, -0.08, 0.13));
  else if (o.hat === 'cap') head.add(mk(GEO.sph, hair, 0, 0.02, -0.06, 0.295, 0.26, 0.28), mk(GEO.hemi, acc, 0, 0.07, 0, 0.305, 0.27, 0.305), mk(GEO.box, acc, 0, 0.09, 0.27, 0.34, 0.035, 0.2));
  else if (o.hat === 'bandana') head.add(mk(GEO.sph, hair, 0, 0.06, -0.05, 0.3, 0.26, 0.29), flat(mk(GEO.tor, acc, 0, 0.13, 0, 0.285, 0.285, 0.22)));
  else head.add(mk(GEO.sph, hair, 0, 0.05, -0.05, 0.3, 0.27, 0.29));
  const armL = new THREE.Group(), armR = new THREE.Group();
  armL.position.set(-0.26, 0.55, 0); armR.position.set(0.26, 0.55, 0); body.add(armL, armR);
  for (const a of [armL, armR]) a.add(mk(GEO.cap, top, 0, -0.1, 0, 0.07, 0.055, 0.07), flat(mk(GEO.tor, acc, 0, -0.16, 0, 0.06, 0.06, 0.1)), mk(GEO.sph, skin, 0, -0.21, 0, 0.07));
  if (o.apron) body.add(mk(GEO.box, acc, 0, 0.4, 0.165, 0.26, 0.36, 0.04));
  if (o.pack) body.add(mk(GEO.box, acc, 0, 0.5, -0.25, 0.36, 0.38, 0.2), mk(GEO.cyl, acc, 0, 0.72, -0.25, 0.09, 0.36, 0.09).rotateZ(Math.PI / 2));
  return { root, body, head, armL, armR, legs, eyes, mats };
}

function buildHero() {
  const [mats, mm] = matsOf();
  const skin = mm(0xffd3ab), tunic = mm(0x16b5a4), trim = mm(0x0e8f86), dark = mm(0x27303f), hat = mm(0xf2a23a), band = mm(0xb5651d), scarf = mm(0xffd23c),
    boot = mm(0x6b4a2e), hair = mm(0x7a4a21), white = mm(0xffffff), blush = mm(0xff9a8a, { rough: 0.6 }), red = mm(0xe5484d),
    blade = mm(0xe8eef5, { rough: 0.18, metal: 0.7 }), gold = mm(0xf5c542, { rough: 0.25, metal: 0.6 }), shieldM = mm(0x2f6fd6), shieldD = mm(0x1f4fa8), wood = mm(0x8a5a2b);
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const flat = (m) => { m.rotation.x = Math.PI / 2; return m; };   // ring or cylinder lying around the vertical axis

  // legs hang from a hip pivot, so the whole leg swings when running
  const mkLeg = (s) => {
    const g = new THREE.Group(); g.position.set(s * 0.1, 0.27, 0); body.add(g);
    g.add(mk(GEO.cap, boot, 0, -0.11, 0, 0.085, 0.065, 0.085), flat(mk(GEO.tor, trim, 0, -0.02, 0, 0.085, 0.085, 0.14)), mk(GEO.sph, boot, 0, -0.2, 0.045, 0.09, 0.06, 0.125));
    return g;
  };
  const legL = mkLeg(-1), legR = mkLeg(1);

  // torso: chest, tunic skirt, belt, scarf with two tails that trail behind
  body.add(mk(GEO.cap, tunic, 0, 0.45, 0, 0.2, 0.09, 0.17), mk(GEO.cone, tunic, 0, 0.34, 0, 0.27, 0.22, 0.23));
  body.add(flat(mk(GEO.tor, band, 0, 0.41, 0, 0.215, 0.185, 0.2)), mk(GEO.box, gold, 0, 0.41, 0.19, 0.07, 0.06, 0.03));
  body.add(flat(mk(GEO.tor, scarf, 0, 0.64, 0, 0.17, 0.17, 0.2)), mk(GEO.sph, scarf, 0, 0.63, -0.19, 0.06));
  const tails = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * 0.05, 0.62, -0.2); body.add(g);
    g.add(mk(GEO.cap, scarf, 0, -0.11, 0, 0.045, 0.075, 0.022));
    return g;
  });

  const head = new THREE.Group(); head.position.set(0, 0.87, 0); body.add(head);
  head.add(mk(GEO.sph, skin, 0, 0, 0, 0.29, 0.27, 0.28), mk(GEO.sph, hair, 0, 0.03, -0.05, 0.3, 0.27, 0.28), mk(GEO.sph, dark, 0, -0.105, 0.26, 0.035, 0.013, 0.012));
  const eyes = new THREE.Group(); head.add(eyes);   // one group so the blink squashes both eyes
  for (const s of [-1, 1]) {
    eyes.add(mk(GEO.sph, dark, s * 0.1, 0, 0.255, 0.036, 0.052, 0.03), mk(GEO.sph, white, s * 0.088, 0.022, 0.282, 0.013, 0.013, 0.01));
    head.add(mk(GEO.sph, blush, s * 0.17, -0.075, 0.21, 0.05, 0.03, 0.02), mk(GEO.sph, skin, s * 0.285, -0.03, 0.02, 0.045, 0.06, 0.035));
  }
  head.add(mk(GEO.cyl, hat, 0, 0.15, 0, 0.36, 0.035, 0.36), mk(GEO.hemi, hat, 0, 0.16, 0, 0.25, 0.23, 0.25), mk(GEO.cyl, band, 0, 0.2, 0, 0.258, 0.05, 0.258));
  const feather = mk(GEO.cone, red, 0.2, 0.36, -0.06, 0.035, 0.26, 0.015); feather.rotation.z = -0.6; head.add(feather);

  const mkArm = (s) => {
    const g = new THREE.Group(); g.position.set(s * 0.26, 0.55, 0); body.add(g);
    g.add(mk(GEO.hemi, trim, 0, 0.03, 0, 0.1, 0.08, 0.1), mk(GEO.cap, tunic, 0, -0.1, 0, 0.07, 0.055, 0.07), flat(mk(GEO.tor, trim, 0, -0.16, 0, 0.062, 0.062, 0.1)), mk(GEO.sph, skin, 0, -0.21, 0, 0.07));
    return g;
  };
  const armL = mkArm(-1), armR = mkArm(1);

  // sword: blade with a ridge and a pointed tip, guard, grip, pommel
  const sword = new THREE.Group(); sword.position.set(0, -0.21, 0.03); armR.add(sword);
  const tip = mk(GEO.cone, blade, 0, 0, 0.73, 0.04, 0.14, 0.015); tip.rotation.x = Math.PI / 2;
  sword.add(mk(GEO.box, blade, 0, 0, 0.38, 0.08, 0.03, 0.56), mk(GEO.box, blade, 0, 0, 0.36, 0.025, 0.05, 0.5), tip,
    mk(GEO.box, gold, 0, 0, 0.08, 0.24, 0.06, 0.05), mk(GEO.sph, gold, -0.12, 0, 0.08, 0.045), mk(GEO.sph, gold, 0.12, 0, 0.08, 0.045), mk(GEO.sph, gold, 0, 0, -0.1, 0.045),
    flat(mk(GEO.cyl, wood, 0, 0, -0.01, 0.03, 0.14, 0.03)));

  // shield: face, raised boss plate, metal rim, studs
  const shield = new THREE.Group(); body.add(shield);
  const face = mk(GEO.cyl, shieldM, 0, 0, 0, 0.23, 0.05, 0.23), plate = mk(GEO.cyl, shieldD, 0, 0, 0.012, 0.17, 0.05, 0.17);
  face.rotation.x = plate.rotation.x = Math.PI / 2;
  shield.add(face, plate, mk(GEO.tor, blade, 0, 0, 0, 0.23, 0.23, 0.12), mk(GEO.sph, gold, 0, 0, 0.045, 0.075, 0.075, 0.05));
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + Math.PI / 4; shield.add(mk(GEO.sph, gold, Math.sin(a) * 0.19, Math.cos(a) * 0.19, 0.03, 0.025, 0.025, 0.02)); }

  // white arc that flashes during a swing
  const slash = new THREE.Mesh(new THREE.RingGeometry(0.55, 1.4, 14, 1, -Math.PI / 2 - 1.15, 2.3), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
  slash.rotation.x = -Math.PI / 2; slash.position.y = 0.5; slash.visible = false; root.add(slash);
  return { root, body, head, armL, armR, legL, legR, sword, shield, slash, eyes, tails, mats, blade };
}

function buildBlob() {
  const [mats, mm] = matsOf();
  const body = mm(0x5fd35a, { rough: 0.12 }), belly = mm(0x9be890, { rough: 0.2 }), spot = mm(0x3fae46, { rough: 0.2 }), white = mm(0xffffff), dark = mm(0x1d2430), leaf = mm(0x2f9e44);
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  g.add(mk(GEO.sph, body, 0, 0.28, 0, 0.4, 0.33, 0.4), mk(GEO.sph, belly, 0, 0.2, 0.15, 0.27, 0.2, 0.27), mk(GEO.sph, spot, -0.26, 0.36, -0.12, 0.08, 0.05, 0.08), mk(GEO.sph, spot, 0.2, 0.44, -0.2, 0.07, 0.04, 0.07));
  const eyes = new THREE.Group(); g.add(eyes);
  for (const s of [-1, 1]) eyes.add(mk(GEO.sph, white, s * 0.14, 0.36, 0.29, 0.09, 0.1, 0.07), mk(GEO.sph, dark, s * 0.14, 0.36, 0.345, 0.045, 0.055, 0.03), mk(GEO.sph, white, s * 0.125, 0.385, 0.37, 0.016, 0.016, 0.01));
  const mouth = mk(GEO.sph, dark, 0, 0.23, 0.41, 0.07, 0.03, 0.03); g.add(mouth);
  const sprout = new THREE.Group(); sprout.position.set(0, 0.58, 0); g.add(sprout);   // two leaves that sway as it hops
  sprout.add(mk(GEO.cyl, leaf, 0, 0.05, 0, 0.02, 0.12, 0.02));
  for (const s of [-1, 1]) { const l = mk(GEO.sph, leaf, s * 0.1, 0.14, 0, 0.11, 0.03, 0.06); l.rotation.z = s * 0.5; sprout.add(l); }
  return { root, g, eyes, mouth, sprout, mats, color: 0x5fd35a };
}

function buildBeetle() {
  const [mats, mm] = matsOf();
  const shell = mm(0x7b4bc4), shellD = mm(0x5c3499), head = mm(0x3d2a63), spike = mm(0xffd23c), white = mm(0xffffff), dark = mm(0x1d2430);
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  g.add(mk(GEO.sph, shell, 0, 0.3, -0.04, 0.4, 0.3, 0.46), mk(GEO.sph, head, 0, 0.24, 0.4, 0.2, 0.17, 0.18), mk(GEO.box, shellD, 0, 0.5, -0.06, 0.04, 0.06, 0.7));   // shell ridge
  const eyes = new THREE.Group(); g.add(eyes);
  for (const s of [-1, 1]) eyes.add(mk(GEO.sph, white, s * 0.1, 0.3, 0.5, 0.06, 0.07, 0.05), mk(GEO.sph, dark, s * 0.1, 0.3, 0.54, 0.03, 0.04, 0.02), mk(GEO.sph, white, s * 0.09, 0.32, 0.56, 0.012, 0.012, 0.01));
  for (const [x, z] of [[0, 0.2], [0, -0.05], [0, -0.3], [-0.22, 0.05], [0.22, 0.05], [-0.2, -0.22], [0.2, -0.22]])
    g.add(mk(GEO.cone, spike, x, 0.62 - Math.abs(z + 0.04) * 0.25 - Math.abs(x) * 0.4, z, 0.07, 0.24, 0.07));
  const mand = [-1, 1].map((s) => { const m = mk(GEO.cone, spike, s * 0.09, 0.2, 0.6, 0.035, 0.16, 0.035); m.rotation.x = Math.PI / 2; m.rotation.z = -s * 0.35; g.add(m); return { m, s }; });   // mandibles that snap
  const legs = [];
  for (const z of [0.22, 0, -0.22]) for (const s of [-1, 1]) { const l = mk(GEO.cap, head, s * 0.37, 0.1, z, 0.04, 0.06, 0.04); l.rotation.z = s * 0.9; g.add(l); legs.push(l); }
  return { root, g, eyes, mand, legs, mats, color: 0x7b4bc4 };
}

function buildSpore() {
  const [mats, mm] = matsOf();
  const stem = mm(0xfff1d6), gill = mm(0xe9d3ad), cap = mm(0xe5484d), dot = mm(0xffffff), dark = mm(0x1d2430), blush = mm(0xffb3c1, { rough: 0.6 });
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  g.add(mk(GEO.cyl, stem, 0, 0.19, 0, 0.17, 0.38, 0.17));
  const capM = mk(GEO.hemi, cap, 0, 0.34, 0, 0.42, 0.36, 0.42); g.add(capM);
  for (const [x, y, z] of [[0, 0.6, 0.18], [-0.22, 0.52, 0.14], [0.24, 0.5, 0.1], [0, 0.62, -0.2], [-0.2, 0.5, -0.22], [0.22, 0.52, -0.2]])
    g.add(mk(GEO.sph, dot, x, y, z, 0.07, 0.05, 0.07));
  const ring = mk(GEO.tor, gill, 0, 0.31, 0, 0.21, 0.21, 0.2); ring.rotation.x = Math.PI / 2; g.add(ring);   // gills under the cap
  const eyes = new THREE.Group(); g.add(eyes);
  for (const s of [-1, 1]) {
    eyes.add(mk(GEO.sph, dark, s * 0.07, 0.22, 0.155, 0.03, 0.045, 0.02), mk(GEO.sph, dot, s * 0.06, 0.24, 0.172, 0.011, 0.011, 0.008));
    g.add(mk(GEO.sph, blush, s * 0.12, 0.15, 0.13, 0.035, 0.02, 0.02));
  }
  g.add(mk(GEO.sph, dark, 0, 0.12, 0.16, 0.03, 0.014, 0.012));
  return { root, g, capM, eyes, mats, color: 0xe5484d };
}

function buildBat() {
  const [mats, mm] = matsOf();
  const fur = mm(0x4b3f6b), wing = mm(0x7a66b0), ear = mm(0xff8fab), white = mm(0xffffff), dark = mm(0x1d2430), red = mm(0xff4d6d);
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  g.add(mk(GEO.sph, fur, 0, 0, 0, 0.2, 0.19, 0.22), mk(GEO.sph, fur, 0, 0.17, 0.05, 0.16, 0.15, 0.15));
  for (const s of [-1, 1]) g.add(mk(GEO.cone, ear, s * 0.1, 0.33, 0.03, 0.055, 0.14, 0.03));
  const eyes = new THREE.Group(); g.add(eyes);
  for (const s of [-1, 1]) eyes.add(mk(GEO.sph, white, s * 0.07, 0.19, 0.17, 0.045, 0.05, 0.03), mk(GEO.sph, red, s * 0.07, 0.19, 0.195, 0.022, 0.028, 0.015));
  g.add(mk(GEO.sph, dark, 0, 0.12, 0.2, 0.03, 0.02, 0.02));
  const wings = [-1, 1].map((s) => {   // each wing flaps around its shoulder
    const w = new THREE.Group(); w.position.set(s * 0.14, 0.06, 0); g.add(w);
    w.add(mk(GEO.box, wing, s * 0.26, 0, 0, 0.5, 0.03, 0.34), mk(GEO.box, wing, s * 0.5, 0, -0.08, 0.2, 0.03, 0.2));
    return w;
  });
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.3, depthWrite: false }));   // reads its height
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.08; root.add(shadow);
  return { root, g, eyes, wingL: wings[0], wingR: wings[1], mats, color: 0x4b3f6b };
}

function buildShielder() {
  const [mats, mm] = matsOf();
  const steel = mm(0x9aa5bd, { metal: 0.6, rough: 0.35 }), dark = mm(0x4a4f63, { metal: 0.5 }), gold = mm(0xf5c542, { rough: 0.25, metal: 0.6 }), white = mm(0xffffff), eye = mm(0x1d2430), plume = mm(0xe5484d);
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  g.add(mk(GEO.cap, steel, 0, 0.32, 0, 0.24, 0.16, 0.24), mk(GEO.sph, steel, 0, 0.64, 0, 0.2, 0.19, 0.2), mk(GEO.box, dark, 0, 0.63, 0.15, 0.26, 0.06, 0.1), mk(GEO.cone, plume, 0, 0.87, -0.02, 0.05, 0.18, 0.05));
  const eyes = new THREE.Group(); g.add(eyes);
  for (const s of [-1, 1]) eyes.add(mk(GEO.sph, white, s * 0.06, 0.63, 0.2, 0.03, 0.025, 0.02));
  const feet = [-1, 1].map((s) => mk(GEO.sph, dark, s * 0.13, 0.08, 0, 0.1, 0.08, 0.13)); g.add(...feet);
  const shield = new THREE.Group(); shield.position.set(0, 0.38, 0.3); g.add(shield);   // big shield held in front
  const face = mk(GEO.cyl, gold, 0, 0, 0, 0.33, 0.05, 0.33), plate = mk(GEO.cyl, dark, 0, 0, 0.02, 0.25, 0.05, 0.25);
  face.rotation.x = plate.rotation.x = Math.PI / 2;
  shield.add(face, plate, mk(GEO.sph, steel, 0, 0, 0.06, 0.09, 0.09, 0.05));
  return { root, g, eyes, footL: feet[0], footR: feet[1], mats, color: 0x9aa5bd };
}

function buildSlime(mini) {
  const [mats, mm] = matsOf();
  const s = mini ? 0.6 : 1;   // the halves of a split slime
  const body = mm(0x3bc9db, { rough: 0.12 }), belly = mm(0xa5e9f2, { rough: 0.2 }), white = mm(0xffffff), dark = mm(0x1d2430);
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  g.add(mk(GEO.sph, body, 0, 0.3 * s, 0, 0.46 * s, 0.38 * s, 0.46 * s), mk(GEO.sph, belly, 0, 0.22 * s, 0.17 * s, 0.3 * s, 0.22 * s, 0.3 * s),
    mk(GEO.sph, body, -0.17 * s, 0.62 * s, 0, 0.11 * s), mk(GEO.sph, body, 0.15 * s, 0.6 * s, 0.05 * s, 0.09 * s));   // twin blobs, so it is not a Gloop
  const eyes = new THREE.Group(); g.add(eyes);
  for (const q of [-1, 1]) eyes.add(mk(GEO.sph, white, q * 0.16 * s, 0.38 * s, 0.34 * s, 0.1 * s, 0.11 * s, 0.07 * s), mk(GEO.sph, dark, q * 0.16 * s, 0.38 * s, 0.4 * s, 0.05 * s, 0.06 * s, 0.03 * s));
  const mouth = mk(GEO.sph, dark, 0, 0.24 * s, 0.47 * s, 0.08 * s, 0.03 * s, 0.03 * s); g.add(mouth);
  return { root, g, eyes, mouth, mats, color: 0x3bc9db };
}

function buildBoss() {
  const [mats, mm] = matsOf();
  const stem = mm(0xf3e3c3), cap = mm(0x6a3fb0), spot = mm(0xff5fa2), gold = mm(0xffc93c, { rough: 0.25, metal: 0.6 }), white = mm(0xffffff), dark = mm(0x1d2430), cape = mm(0xb0305c), blush = mm(0xff9ab8, { rough: 0.6 });
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  g.add(mk(GEO.cyl, stem, 0, 0.5, 0, 0.62, 1.0, 0.62), mk(GEO.cyl, stem, 0, 0.06, 0, 0.7, 0.12, 0.7));   // body with a flared foot
  const capM = mk(GEO.hemi, cap, 0, 0.85, 0, 1.35, 1.05, 1.35); g.add(capM);
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; g.add(mk(GEO.sph, spot, Math.sin(a) * 0.9, 1.63, Math.cos(a) * 0.9, 0.2, 0.1, 0.2)); }
  const crown = new THREE.Group(); crown.position.y = 1.88; g.add(crown);
  const ring = mk(GEO.tor, gold, 0, 0, 0, 0.42, 0.42, 0.32); ring.rotation.x = Math.PI / 2; crown.add(ring);
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; crown.add(mk(GEO.cone, gold, Math.sin(a) * 0.42, 0.16, Math.cos(a) * 0.42, 0.11, 0.36, 0.11)); }
  crown.add(mk(GEO.sph, spot, 0, 0.02, 0.44, 0.07));   // jewel
  const eyes = new THREE.Group(); g.add(eyes);
  for (const s of [-1, 1]) {
    eyes.add(mk(GEO.sph, white, s * 0.24, 0.62, 0.55, 0.14, 0.16, 0.08), mk(GEO.sph, dark, s * 0.22, 0.6, 0.62, 0.06, 0.07, 0.03), mk(GEO.sph, white, s * 0.2, 0.63, 0.645, 0.025, 0.025, 0.015));
    const brow = mk(GEO.box, dark, s * 0.24, 0.82, 0.58, 0.28, 0.06, 0.06); brow.rotation.z = s * 0.45; g.add(brow);
    g.add(mk(GEO.sph, blush, s * 0.4, 0.42, 0.5, 0.1, 0.06, 0.04));
  }
  const mouth = mk(GEO.box, dark, 0, 0.3, 0.61, 0.32, 0.06, 0.04); g.add(mouth);
  const mkArm = (s) => { const a = new THREE.Group(); a.position.set(s * 0.66, 0.72, 0.1); g.add(a); a.add(mk(GEO.cap, stem, 0, -0.2, 0, 0.11, 0.14, 0.11), mk(GEO.sph, stem, 0, -0.4, 0, 0.14)); return a; };
  const armL = mkArm(-1), armR = mkArm(1);
  g.add(mk(GEO.box, cape, 0, 0.62, -0.64, 1.1, 1.0, 0.08));
  return { root, g, capM, crown, eyes, mouth, armL, armR, mats, color: 0x6a3fb0 };
}

// ---- props ----
const HEART_GEO = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, -0.35); s.bezierCurveTo(-0.55, 0.05, -0.3, 0.5, 0, 0.2); s.bezierCurveTo(0.3, 0.5, 0.55, 0.05, 0, -0.35);
  return new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2, curveSegments: 8 }).center();
})();
const RING_GEO = new THREE.RingGeometry(0.86, 1, 40);
const BUSH_GEOS = [   // round with berries, tall, flat with flowers
  new Builder().add(GEO.sph, 0x2f9e44, 0, 0.3, 0, 0.42, 0.34, 0.42).add(GEO.sph, 0x37b24d, 0.26, 0.24, 0.1, 0.3, 0.26, 0.3).add(GEO.sph, 0x2b8a3e, -0.24, 0.22, -0.08, 0.3, 0.25, 0.3)
    .add(GEO.sph, 0xe5484d, 0.1, 0.48, 0.25, 0.06).add(GEO.sph, 0xe5484d, -0.15, 0.42, 0.3, 0.06).add(GEO.sph, 0xe5484d, 0.3, 0.3, 0.3, 0.06).geometry(),
  new Builder().add(GEO.sph, 0x2b8a3e, 0, 0.42, 0, 0.38, 0.5, 0.38).add(GEO.sph, 0x37b24d, 0.2, 0.3, 0.12, 0.3, 0.3, 0.3).add(GEO.sph, 0x2f9e44, -0.2, 0.28, -0.1, 0.3, 0.28, 0.3)
    .add(GEO.sph, 0xffd23c, 0.08, 0.74, 0.2, 0.06).add(GEO.sph, 0xffd23c, -0.12, 0.6, 0.3, 0.06).geometry(),
  new Builder().add(GEO.sph, 0x37b24d, 0, 0.26, 0, 0.5, 0.26, 0.44).add(GEO.sph, 0x2f9e44, 0.3, 0.2, -0.1, 0.3, 0.2, 0.3).add(GEO.sph, 0x2b8a3e, -0.3, 0.2, 0.1, 0.28, 0.2, 0.28)
    .add(GEO.sph, 0xff6b9d, 0.12, 0.42, 0.26, 0.06).add(GEO.sph, 0xff6b9d, -0.2, 0.36, 0.22, 0.06).geometry(),
];
const IM = { gold: mat(0xffc93c, { metal: 0.55, rough: 0.25 }), cap: mat(0x8a5a2b), heart: mat(0xff3b5c, { rough: 0.2 }) };

function makeItemMesh(kind) {
  const g = new THREE.Group();
  if (kind === 'coin') { const m = mk(GEO.cyl, IM.gold, 0, 0, 0, 0.17, 0.05, 0.17); m.rotation.x = Math.PI / 2; g.add(m); }
  else if (kind === 'heart') g.add(mk(HEART_GEO, IM.heart, 0, 0, 0, 0.55));
  else if (kind === 'acorn') g.add(mk(GEO.sph, IM.gold, 0, 0, 0, 0.16, 0.2, 0.16), mk(GEO.hemi, IM.cap, 0, 0.06, 0, 0.175, 0.14, 0.175), mk(GEO.cyl, IM.cap, 0, 0.22, 0, 0.025, 0.08, 0.025));
  else if (kind === 'key') {
    g.add(mk(GEO.tor, IM.gold, 0, 0.16, 0, 0.1, 0.1, 0.16), mk(GEO.cyl, IM.gold, 0, -0.06, 0, 0.03, 0.3, 0.03), mk(GEO.box, IM.gold, 0.07, -0.16, 0, 0.1, 0.05, 0.03), mk(GEO.box, IM.gold, 0.06, -0.08, 0, 0.07, 0.04, 0.03));
    g.scale.setScalar(1.3);
  }
  return g;
}
function makeChest() {
  const g = new THREE.Group(), wood = mat(0x9a5b2c), gold = mat(0xf5c542, { metal: 0.6, rough: 0.3 });
  g.add(mk(GEO.box, wood, 0, 0.2, 0, 0.72, 0.4, 0.5), mk(GEO.box, gold, 0, 0.22, 0.255, 0.1, 0.14, 0.03));
  const lid = new THREE.Group(); lid.position.set(0, 0.4, -0.25); g.add(lid);
  const l = mk(GEO.cyl, wood, 0, 0, 0.25, 0.25, 0.72, 0.25); l.rotation.z = Math.PI / 2; lid.add(l);
  const band = mk(GEO.cyl, gold, 0, 0, 0.25, 0.262, 0.1, 0.262); band.rotation.z = Math.PI / 2; lid.add(band);
  g.userData.lid = lid;
  return g;
}
function makeSign() {
  const g = new THREE.Group(), wood = mat(0xb9834f), dark = mat(0x6b4a2e);
  g.add(mk(GEO.cyl, dark, 0, 0.35, 0, 0.05, 0.7, 0.05), mk(GEO.box, wood, 0, 0.78, 0, 0.74, 0.42, 0.08), mk(GEO.box, dark, 0, 0.84, 0.045, 0.5, 0.04, 0.02), mk(GEO.box, dark, 0, 0.72, 0.045, 0.5, 0.04, 0.02));
  return g;
}
function makeGate() {
  const g = new THREE.Group(), m = mat(0xd9a441, { metal: 0.5, rough: 0.3 });
  for (let i = -2; i <= 2; i++) g.add(mk(GEO.cyl, m, i * 0.19, 0.55, 0, 0.045, 1.1, 0.045));
  g.add(mk(GEO.box, m, 0, 1.05, 0, 0.95, 0.08, 0.1), mk(GEO.box, m, 0, 0.25, 0, 0.95, 0.06, 0.08));
  return g;
}
function makeDoor() {
  const g = new THREE.Group(), wood = mat(0x8a5a2b), iron = mat(0x4a4f63, { metal: 0.5 }), gold = mat(0xf5c542, { metal: 0.6, rough: 0.3 });
  g.add(mk(GEO.box, wood, 0, 0.7, 0, 0.96, 1.4, 0.2), mk(GEO.box, iron, 0, 1.1, 0.01, 0.98, 0.1, 0.22), mk(GEO.box, iron, 0, 0.35, 0.01, 0.98, 0.1, 0.22), mk(GEO.box, gold, 0, 0.72, 0.12, 0.2, 0.24, 0.06));
  return g;
}
function makeSeal() {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0xc9a6ff, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false });
  for (const r of [0, Math.PI / 2]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.5), m); p.position.y = 0.75; p.rotation.y = r; g.add(p); }
  g.userData.m = m;
  return g;
}
function makeBlock() {
  const g = new THREE.Group(), stone = mat(0x7f8bb3), light = mat(0xa9b4d6), dark = mat(0x56618a);
  g.add(mk(GEO.box, stone, 0, 0.45, 0, 0.9, 0.9, 0.9), mk(GEO.box, light, 0, 0.91, 0, 0.66, 0.04, 0.66), mk(GEO.box, dark, 0, 0.45, 0.455, 0.5, 0.5, 0.02), mk(GEO.box, dark, 0.455, 0.45, 0, 0.02, 0.5, 0.5), mk(GEO.box, dark, -0.455, 0.45, 0, 0.02, 0.5, 0.5));
  return g;
}


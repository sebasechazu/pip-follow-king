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
  const M = enemyMat({ rough: 0.15 }), mats = [M];
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  const body = 0x5fd35a, belly = 0xb4f5a4, spot = 0x2f9e44, shine = 0xf0fff0, leaf = 0x2f9e44, dark = 0x1d2430;
  g.add(piece(partGeo('blob', () => new Builder()
    .add(GEO.sph, body, 0, 0.3, 0, 0.42, 0.35, 0.42).add(GEO.sph, belly, 0, 0.22, 0.17, 0.29, 0.22, 0.29)
    .add(GEO.sph, spot, -0.25, 0.43, -0.15, 0.12, 0.07, 0.12).add(GEO.sph, spot, 0.21, 0.49, -0.2, 0.1, 0.06, 0.1).add(GEO.sph, spot, 0.06, 0.58, -0.06, 0.08, 0.05, 0.08)
    .add(GEO.sph, shine, -0.14, 0.57, 0.14, 0.12, 0.05, 0.07, 0, 0, 0.5).add(GEO.sph, shine, -0.28, 0.43, 0.2, 0.05, 0.035, 0.04)), M));
  const eyes = piece(partGeo('blobEyes', () => { const b = new Builder();
    for (const s of [-1, 1]) b.add(GEO.sph, 0xffffff, s * 0.15, 0, 0.3, 0.1, 0.115, 0.07).add(GEO.sph, dark, s * 0.15, -0.01, 0.355, 0.052, 0.062, 0.03).add(GEO.sph, 0xffffff, s * 0.132, 0.03, 0.38, 0.02, 0.02, 0.012);
    return b; }), M, 0, 0.36, 0);
  g.add(eyes);
  const mouth = piece(partGeo('unitDark', () => new Builder().add(GEO.sph, dark, 0, 0, 0, 1)), M, 0, 0.22, 0.42); mouth.scale.set(0.085, 0.03, 0.03); g.add(mouth);
  const sprout = piece(partGeo('blobSprout', () => new Builder()
    .add(GEO.cyl, leaf, 0, 0.07, 0, 0.03, 0.16, 0.03)
    .add(GEO.sph, 0x37b24d, 0.16, 0.22, 0, 0.2, 0.045, 0.11, 0, 0, 0.55).add(GEO.sph, 0x37b24d, -0.16, 0.22, 0, 0.2, 0.045, 0.11, 0, 0, -0.55)
    .add(GEO.sph, 0x8ce99a, 0.16, 0.25, 0, 0.12, 0.02, 0.04, 0, 0, 0.55).add(GEO.sph, 0x8ce99a, -0.16, 0.25, 0, 0.12, 0.02, 0.04, 0, 0, -0.55)), M, 0, 0.58, 0);
  g.add(sprout);   // two big leaves that sway as it hops
  return { root, g, eyes, mouth, sprout, mats, color: 0x5fd35a };
}

function buildBeetle() {
  const M = enemyMat({ rough: 0.35 }), mats = [M];
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  const shell = 0x8a5ad6, shellD = 0x5c3499, head = 0x3d2a63, spike = 0xffd23c, dark = 0x1d2430;
  g.add(piece(partGeo('beetle', () => new Builder()
    .add(GEO.sph, shell, 0, 0.31, 0.13, 0.4, 0.3, 0.29).add(GEO.sph, shellD, 0, 0.3, -0.05, 0.43, 0.32, 0.29).add(GEO.sph, shell, 0, 0.27, -0.25, 0.36, 0.27, 0.27)   // three shell segments
    .add(GEO.sph, 0x2b1d47, 0, 0.2, -0.45, 0.19, 0.13, 0.13)
    .add(GEO.sph, head, 0, 0.25, 0.42, 0.25, 0.2, 0.21)
    .add(GEO.cone, spike, -0.17, 0.45, 0.52, 0.075, 0.34, 0.075, 0, 0.75, 0.35).add(GEO.cone, spike, 0.17, 0.45, 0.52, 0.075, 0.34, 0.075, 0, 0.75, -0.35)   // horns
    .add(GEO.cone, spike, 0, 0.66, 0.1, 0.085, 0.28, 0.085).add(GEO.cone, spike, 0, 0.68, -0.16, 0.085, 0.28, 0.085)
    .add(GEO.cone, spike, -0.26, 0.5, -0.02, 0.075, 0.24, 0.075, 0, 0, 0.65).add(GEO.cone, spike, 0.26, 0.5, -0.02, 0.075, 0.24, 0.075, 0, 0, -0.65)
    .add(GEO.cone, spike, -0.21, 0.45, -0.3, 0.065, 0.2, 0.065, 0, 0, 0.65).add(GEO.cone, spike, 0.21, 0.45, -0.3, 0.065, 0.2, 0.065, 0, 0, -0.65)), M));
  const eyes = piece(partGeo('beetleEyes', () => { const b = new Builder();
    for (const s of [-1, 1]) b.add(GEO.sph, 0xffffff, s * 0.12, 0, 0.5, 0.075, 0.085, 0.05).add(GEO.sph, dark, s * 0.12, 0, 0.545, 0.04, 0.05, 0.025).add(GEO.sph, 0xffffff, s * 0.105, 0.025, 0.565, 0.015, 0.015, 0.01);
    return b; }), M, 0, 0.31, 0);
  g.add(eyes);
  const mand = [-1, 1].map((s) => { const m = piece(partGeo('beetleMand', () => new Builder().add(GEO.cone, spike, 0, 0, 0.08, 0.05, 0.22, 0.05, 0, Math.PI / 2, 0)), M, s * 0.11, 0.2, 0.55); g.add(m); return { m, s }; });   // mandibles that snap
  const legGeo = partGeo('beetleLeg', () => new Builder()   // femur, tibia and a claw, drawn for the right side and mirrored for the left
    .add(GEO.cap, head, 0.065, 0.025, 0, 0.04, 0.055, 0.04, 0, 0, -1.2).add(GEO.cap, 0x2b1d47, 0.165, -0.03, 0, 0.032, 0.07, 0.032, 0, 0, -2.73).add(GEO.sph, spike, 0.2, -0.11, 0, 0.045));
  const legs = [];
  for (const z of [0.22, 0, -0.22]) for (const s of [-1, 1]) { const l = piece(legGeo, M, s * 0.33, 0.16, z); l.scale.x = s; g.add(l); legs.push(l); }
  return { root, g, eyes, mand, legs, mats, color: 0x7b4bc4 };
}

function buildSpore() {
  const M = enemyMat({ rough: 0.4 }), mats = [M];
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  const stem = 0xfff1d6, gill = 0xd9bf94, cap = 0xe5484d, capD = 0xa82a38, dot = 0xffffff, dark = 0x1d2430, blush = 0xffb3c1, foot = 0x8a5a2b;
  g.add(piece(partGeo('spore', () => new Builder()
    .add(GEO.cyl, stem, 0, 0.2, 0, 0.19, 0.4, 0.19).add(GEO.sph, stem, 0, 0.08, 0, 0.24, 0.1, 0.24)
    .add(GEO.sph, 0xe9d3ad, 0, 0.35, 0, 0.22, 0.07, 0.22)
    .add(GEO.sph, foot, -0.17, 0.07, 0.3, 0.12, 0.08, 0.17).add(GEO.sph, foot, 0.17, 0.07, 0.3, 0.12, 0.08, 0.17)   // feet peeking out from under the cap
    .add(GEO.sph, blush, -0.15, 0.18, 0.13, 0.05, 0.03, 0.02).add(GEO.sph, blush, 0.15, 0.18, 0.13, 0.05, 0.03, 0.02)
    .add(GEO.sph, dark, 0, 0.13, 0.185, 0.04, 0.02, 0.012)), M));
  const capM = new THREE.Group(); capM.position.set(0, 0.34, 0); g.add(capM);   // squashes and wobbles as it lobs spores (scale.y is its height)
  capM.add(piece(partGeo('sporeCap', () => new Builder()
    .add(GEO.hemi, cap, 0, 0, 0, 0.47, 1, 0.47).add(GEO.cyl, capD, 0, -0.03, 0, 0.48, 0.1, 0.48)
    .add(GEO.tor, gill, 0, -0.07, 0, 0.3, 0.3, 0.3, 0, Math.PI / 2, 0)
    .add(GEO.sph, dot, 0, 0.96, 0, 0.1, 0.07, 0.1).add(GEO.sph, dot, 0, 0.66, 0.35, 0.1, 0.06, 0.1)
    .add(GEO.sph, dot, -0.36, 0.56, -0.12, 0.1, 0.06, 0.1).add(GEO.sph, dot, 0.36, 0.56, -0.12, 0.1, 0.06, 0.1).add(GEO.sph, dot, 0, 0.68, -0.34, 0.1, 0.06, 0.1)), M));
  const eyes = piece(partGeo('sporeEyes', () => { const b = new Builder();
    for (const s of [-1, 1]) b.add(GEO.sph, dark, s * 0.08, 0, 0.17, 0.038, 0.055, 0.02).add(GEO.sph, dot, s * 0.068, 0.02, 0.19, 0.014, 0.014, 0.008);
    return b; }), M, 0, 0.24, 0);
  g.add(eyes);
  return { root, g, capM, eyes, mats, color: 0xe5484d };
}

const BAT_SHADOW_GEO = new THREE.CircleGeometry(0.3, 20), BAT_SHADOW_MAT = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.3, depthWrite: false });
function buildBat() {
  const M = enemyMat({ rough: 0.5 }), mats = [M];
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  const fur = 0x4b3f6b, furL = 0x6f5f9c, wing = 0x8a72c8, bone = 0x2f2745, ear = 0xff8fab, white = 0xffffff, dark = 0x1d2430, red = 0xff4d6d;
  g.add(piece(partGeo('bat', () => new Builder()
    .add(GEO.sph, fur, 0, 0, 0, 0.21, 0.2, 0.23).add(GEO.sph, furL, 0, -0.03, 0.12, 0.14, 0.13, 0.13).add(GEO.sph, fur, 0, 0.19, 0.05, 0.19, 0.17, 0.18)
    .add(GEO.sph, fur, 0, -0.1, -0.2, 0.07, 0.07, 0.1)
    .add(GEO.cone, ear, -0.13, 0.39, 0.02, 0.08, 0.22, 0.05, 0, 0, 0.25).add(GEO.cone, ear, 0.13, 0.39, 0.02, 0.08, 0.22, 0.05, 0, 0, -0.25)   // ears
    .add(GEO.sph, 0xffc2d1, -0.13, 0.36, 0.045, 0.045, 0.08, 0.02).add(GEO.sph, 0xffc2d1, 0.13, 0.36, 0.045, 0.045, 0.08, 0.02)
    .add(GEO.sph, dark, 0, 0.14, 0.22, 0.04, 0.03, 0.03)
    .add(GEO.cone, white, -0.05, 0.06, 0.2, 0.025, 0.1, 0.025, 0, Math.PI, 0).add(GEO.cone, white, 0.05, 0.06, 0.2, 0.025, 0.1, 0.025, 0, Math.PI, 0)), M));   // fangs
  const eyes = piece(partGeo('batEyes', () => { const b = new Builder();
    for (const s of [-1, 1]) b.add(GEO.sph, white, s * 0.085, 0, 0.17, 0.06, 0.065, 0.035).add(GEO.sph, red, s * 0.085, 0, 0.2, 0.03, 0.036, 0.015).add(GEO.sph, white, s * 0.07, 0.02, 0.21, 0.012, 0.012, 0.008);
    return b; }), M, 0, 0.2, 0);
  g.add(eyes);
  const wingGeo = partGeo('batWing', () => {   // membrane with a pointed tip and scalloped edge, drawn for the right side
    const P = [[0, 0, 0.09], [0.3, 0, 0.19], [0.72, 0, 0.0], [0.52, 0, -0.22], [0.32, 0, -0.34], [0.13, 0, -0.27], [0, 0, -0.12]];
    return new Builder().add(fanGeo(P, [[0, 1, 5], [1, 2, 3], [1, 3, 4], [1, 4, 5], [0, 5, 6]]), wing, 0, 0, 0, 1, 1, 1)
      .add(GEO.cap, bone, 0.15, 0, 0.14, 0.032, 0.16, 0.032, -0.32, 0, -Math.PI / 2).add(GEO.cap, bone, 0.51, 0, 0.095, 0.026, 0.22, 0.026, 0.42, 0, -Math.PI / 2)
      .add(GEO.cap, bone, 0.41, 0, -0.02, 0.02, 0.13, 0.02, 1.0, 0, -Math.PI / 2).add(GEO.cap, bone, 0.22, 0, -0.08, 0.02, 0.14, 0.02, 1.25, 0, -Math.PI / 2);
  });
  const wings = [-1, 1].map((s) => {   // each wing flaps around its shoulder
    const w = new THREE.Group(); w.position.set(s * 0.14, 0.06, 0); g.add(w);
    const m = piece(wingGeo, M); m.scale.x = s; w.add(m);
    return w;
  });
  const shadow = new THREE.Mesh(BAT_SHADOW_GEO, BAT_SHADOW_MAT);   // reads its height
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.08; root.add(shadow);
  return { root, g, eyes, wingL: wings[0], wingR: wings[1], mats, color: 0x4b3f6b };
}

function buildShielder() {
  const M = enemyMat({ rough: 0.35, metal: 0.45 }), mats = [M];
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  const steel = 0xb4bfd6, dark = 0x4a4f63, gold = 0xf5c542, blue = 0x2f6fd6, plume = 0xe5484d, white = 0xffffff;
  const tilt = Math.PI / 2 - 0.45, ny = Math.sin(0.45), nz = Math.cos(0.45);   // the shield leans back so its face shows from above
  g.add(piece(partGeo('shielder', () => new Builder()
    .add(GEO.cap, steel, 0, 0.44, 0, 0.31, 0.2, 0.29).add(GEO.cyl, dark, 0, 0.3, 0, 0.3, 0.14, 0.28).add(GEO.tor, gold, 0, 0.36, 0, 0.31, 0.29, 0.2, 0, Math.PI / 2, 0)
    .add(GEO.sph, steel, -0.38, 0.66, 0, 0.19, 0.17, 0.19).add(GEO.sph, steel, 0.38, 0.66, 0, 0.19, 0.17, 0.19)   // pauldrons
    .add(GEO.cone, gold, -0.42, 0.84, 0, 0.06, 0.18, 0.06, 0, 0, 0.4).add(GEO.cone, gold, 0.42, 0.84, 0, 0.06, 0.18, 0.06, 0, 0, -0.4)
    .add(GEO.sph, steel, 0, 0.9, 0, 0.27, 0.26, 0.27).add(GEO.box, dark, 0, 0.89, 0.19, 0.34, 0.09, 0.16)   // helmet and visor
    .add(GEO.box, plume, 0, 1.14, -0.03, 0.09, 0.2, 0.46).add(GEO.cone, plume, 0, 1.26, -0.22, 0.07, 0.2, 0.07, 0, -0.9, 0)   // crest
    .add(GEO.cyl, blue, 0, 0.52, 0.46, 0.46, 0.06, 0.46, 0, tilt, 0).add(GEO.tor, gold, 0, 0.52, 0.46, 0.46, 0.46, 0.2, 0, -0.45, 0)   // shield
    .add(GEO.box, gold, 0, 0.52 + ny * 0.05, 0.46 + nz * 0.05, 0.62, 0.13, 0.04, 0, -0.45, 0).add(GEO.box, gold, 0, 0.52 + ny * 0.05, 0.46 + nz * 0.05, 0.13, 0.62, 0.04, 0, -0.45, 0)   // emblem
    .add(GEO.sph, plume, 0, 0.52 + ny * 0.08, 0.46 + nz * 0.08, 0.11, 0.11, 0.07)
    .add(GEO.box, 0xe8eef5, 0.5, 0.86, 0.06, 0.08, 0.62, 0.035, 0, 0.35, -0.25).add(GEO.box, gold, 0.44, 0.56, 0.02, 0.24, 0.06, 0.07, 0, 0.35, -0.25).add(GEO.sph, gold, 0.4, 0.48, -0.02, 0.055)), M));   // sword
  const eyes = piece(partGeo('shielderEyes', () => { const b = new Builder();
    for (const s of [-1, 1]) b.add(GEO.sph, white, s * 0.08, 0, 0.26, 0.04, 0.032, 0.02);
    return b; }), M, 0, 0.89, 0);
  g.add(eyes);
  const footGeo = partGeo('shielderFoot', () => new Builder().add(GEO.sph, dark, 0, 0, 0.03, 0.14, 0.1, 0.2).add(GEO.cap, steel, 0, 0.14, 0, 0.1, 0.08, 0.1));
  const feet = [-1, 1].map((s) => piece(footGeo, M, s * 0.17, 0.1, 0)); g.add(...feet);
  return { root, g, eyes, footL: feet[0], footR: feet[1], mats, color: 0x9aa5bd };
}

function buildSlime(mini) {
  const s = mini ? 0.6 : 1, k = mini ? 'm' : 'b';   // the halves of a split slime
  const jelly = enemyMat({ rough: 0.1, opacity: 0.6 }), core = enemyMat({ rough: 0.3 }), mats = [jelly, core];
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  g.add(piece(partGeo('slime' + k, () => new Builder()
    .add(GEO.sph, 0x3bc9db, 0, 0.3 * s, 0, 0.46 * s, 0.38 * s, 0.46 * s)
    .add(GEO.sph, 0x3bc9db, -0.17 * s, 0.62 * s, 0, 0.12 * s).add(GEO.sph, 0x3bc9db, 0.15 * s, 0.6 * s, 0.05 * s, 0.1 * s)), jelly));   // twin blobs, so it is not a Gloop
  g.add(piece(partGeo('slimeCore' + k, () => new Builder()
    .add(GEO.sph, 0xffd43b, 0, 0.3 * s, 0, 0.27 * s, 0.22 * s, 0.27 * s).add(GEO.sph, 0xfff6c2, -0.1 * s, 0.44 * s, 0.12 * s, 0.08 * s)
    .add(GEO.sph, 0xffffff, 0.2 * s, 0.42 * s, -0.14 * s, 0.05 * s).add(GEO.sph, 0xffffff, -0.24 * s, 0.26 * s, -0.16 * s, 0.04 * s)), core));   // the nucleus shows through the jelly
  const eyes = piece(partGeo('slimeEyes' + k, () => { const b = new Builder();
    for (const q of [-1, 1]) b.add(GEO.sph, 0xffffff, q * 0.16 * s, 0, 0.34 * s, 0.1 * s, 0.115 * s, 0.07 * s).add(GEO.sph, 0x1d2430, q * 0.16 * s, 0, 0.4 * s, 0.05 * s, 0.06 * s, 0.03 * s);
    return b; }), core, 0, 0.38 * s, 0);
  g.add(eyes);
  const mouth = piece(partGeo('unitDark', () => new Builder().add(GEO.sph, 0x1d2430, 0, 0, 0, 1)), core, 0, 0.24 * s, 0.47 * s); mouth.scale.set(0.085 * s, 0.03 * s, 0.03 * s); g.add(mouth);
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


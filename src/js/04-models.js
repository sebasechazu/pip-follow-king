// ============================================================
//  MODELS (all built from primitives)
// ============================================================
function buildPerson(o) {
  const M = enemyMat(), mats = [M];
  const skin = o.skin ?? 0xffd3ab, top = o.top, bottom = o.bottom ?? 0x6b4a2e, hair = o.hair ?? 0x7a4a21, dark = 0x27303f, acc = o.acc ?? 0xffc533,
    white = 0xffffff, blush = 0xff9a8a, shoe = 0x3d2a1e;
  const key = JSON.stringify(o);   // one cached geometry per look, shared by every instance with the same one
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const legs = [];
  if (o.robe) body.add(piece(partGeo('person-robe-' + key, () => new Builder().add(GEO.cone, top, 0, 0.36, 0, 0.3, 0.72, 0.3).add(GEO.tor, acc, 0, 0.06, 0, 0.29, 0.29, 0.16, 0, Math.PI / 2)), M));   // robe with a hem
  else for (const s of [-1, 1]) {   // legs hang from a hip pivot
    const l = new THREE.Group(); l.position.set(s * 0.1, 0.27, 0); body.add(l);
    l.add(piece(partGeo('person-leg-' + key, () => new Builder().add(GEO.cap, bottom, 0, -0.11, 0, 0.085, 0.065, 0.085).add(GEO.sph, shoe, 0, -0.2, 0.04, 0.09, 0.06, 0.12)), M));
    legs.push(l);
  }
  body.add(piece(partGeo('person-body-' + key, () => {
    const b = new Builder().add(GEO.cap, top, 0, 0.45, 0, 0.2, 0.09, 0.17);
    if (!o.robe) b.add(GEO.cone, top, 0, 0.34, 0, 0.25, 0.2, 0.21);   // shirt hem
    if (o.apron) b.add(GEO.box, acc, 0, 0.4, 0.165, 0.26, 0.36, 0.04);
    if (o.pack) b.add(GEO.box, acc, 0, 0.5, -0.25, 0.36, 0.38, 0.2).add(GEO.cyl, acc, 0, 0.72, -0.25, 0.09, 0.36, 0.09, 0, 0, Math.PI / 2);
    return b;
  }), M));
  const head = new THREE.Group(); head.position.set(0, 0.87, 0); body.add(head);
  head.add(piece(partGeo('person-head-' + key, () => {
    const b = new Builder().add(GEO.sph, skin, 0, 0, 0, 0.29, 0.27, 0.28).add(GEO.sph, dark, 0, -0.105, 0.26, 0.035, 0.013, 0.012);
    for (const s of [-1, 1]) b.add(GEO.sph, blush, s * 0.17, -0.075, 0.21, 0.05, 0.03, 0.02).add(GEO.sph, skin, s * 0.285, -0.03, 0.02, 0.045, 0.06, 0.035);
    if (o.hat === 'bun') b.add(GEO.sph, hair, 0, 0.06, -0.05, 0.3, 0.27, 0.29).add(GEO.sph, hair, 0, 0.33, -0.08, 0.13);
    else if (o.hat === 'cap') b.add(GEO.sph, hair, 0, 0.02, -0.06, 0.295, 0.26, 0.28).add(GEO.hemi, acc, 0, 0.07, 0, 0.305, 0.27, 0.305).add(GEO.box, acc, 0, 0.09, 0.27, 0.34, 0.035, 0.2);
    else if (o.hat === 'bandana') b.add(GEO.sph, hair, 0, 0.06, -0.05, 0.3, 0.26, 0.29).add(GEO.tor, acc, 0, 0.13, 0, 0.285, 0.285, 0.22, 0, Math.PI / 2);
    else if (o.hat === 'hood') b.add(GEO.sph, hair, 0, 0.03, -0.05, 0.32, 0.3, 0.31).add(GEO.cone, hair, 0, 0.3, -0.2, 0.15, 0.3, 0.15, 0, -0.7, 0);
    else b.add(GEO.sph, hair, 0, 0.05, -0.05, 0.3, 0.27, 0.29);
    return b;
  }), M));
  const eyes = new THREE.Group(); head.add(eyes);   // one group so the blink squashes both eyes
  eyes.add(piece(partGeo('person-eyes', () => { const b = new Builder();
    for (const s of [-1, 1]) b.add(GEO.sph, dark, s * 0.1, 0, 0.255, 0.036, 0.052, 0.03).add(GEO.sph, white, s * 0.088, 0.022, 0.282, 0.013, 0.013, 0.01);
    return b; }), M));
  const armL = new THREE.Group(), armR = new THREE.Group();
  armL.position.set(-0.26, 0.55, 0); armR.position.set(0.26, 0.55, 0); body.add(armL, armR);
  const armG = partGeo('person-arm-' + key, () => new Builder().add(GEO.cap, top, 0, -0.1, 0, 0.07, 0.055, 0.07).add(GEO.tor, acc, 0, -0.16, 0, 0.06, 0.06, 0.1, 0, Math.PI / 2).add(GEO.sph, skin, 0, -0.21, 0, 0.07));
  armL.add(piece(armG, M)); armR.add(piece(armG, M));
  return { root, body, head, armL, armR, legs, eyes, mats };
}

function buildHero() {
  const M = enemyMat(), metal = enemyMat({ metal: 0.6, rough: 0.25 }), blade = mat(0xe8eef5, { rough: 0.18, metal: 0.7 }), mats = [M, metal, blade];   // blade stays its own material: the upgrade recolours it
  const skin = 0xffd3ab, tunic = 0x16b5a4, trim = 0x0e8f86, dark = 0x27303f, hat = 0xf2a23a, band = 0xb5651d, scarf = 0xffd23c,
    boot = 0x6b4a2e, hair = 0x7a4a21, white = 0xffffff, blush = 0xff9a8a, red = 0xe5484d, gold = 0xf5c542, shieldM = 0x2f6fd6, shieldD = 0x1f4fa8, wood = 0x8a5a2b;
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);

  // legs hang from a hip pivot, so the whole leg swings when running
  const legG = partGeo('hero-leg', () => new Builder().add(GEO.cap, boot, 0, -0.11, 0, 0.085, 0.065, 0.085).add(GEO.tor, trim, 0, -0.02, 0, 0.085, 0.085, 0.14, 0, Math.PI / 2).add(GEO.sph, boot, 0, -0.2, 0.045, 0.09, 0.06, 0.125));
  const mkLeg = (s) => {
    const g = new THREE.Group(); g.position.set(s * 0.1, 0.27, 0); body.add(g);
    g.add(piece(legG, M));
    return g;
  };
  const legL = mkLeg(-1), legR = mkLeg(1);

  // torso: chest, tunic skirt, belt, scarf with two tails that trail behind
  body.add(piece(partGeo('hero-body', () => new Builder().add(GEO.cap, tunic, 0, 0.45, 0, 0.2, 0.09, 0.17).add(GEO.cone, tunic, 0, 0.34, 0, 0.27, 0.22, 0.23)
    .add(GEO.tor, band, 0, 0.41, 0, 0.215, 0.185, 0.2, 0, Math.PI / 2).add(GEO.tor, scarf, 0, 0.64, 0, 0.17, 0.17, 0.2, 0, Math.PI / 2).add(GEO.sph, scarf, 0, 0.63, -0.19, 0.06)), M));
  body.add(piece(partGeo('hero-buckle', () => new Builder().add(GEO.box, gold, 0, 0.41, 0.19, 0.07, 0.06, 0.03)), metal));
  const tailG = partGeo('hero-tail', () => new Builder().add(GEO.cap, scarf, 0, -0.11, 0, 0.045, 0.075, 0.022));
  const tails = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * 0.05, 0.62, -0.2); body.add(g);
    g.add(piece(tailG, M));
    return g;
  });

  const head = new THREE.Group(); head.position.set(0, 0.87, 0); body.add(head);
  head.add(piece(partGeo('hero-head', () => { const b = new Builder().add(GEO.sph, skin, 0, 0, 0, 0.29, 0.27, 0.28).add(GEO.sph, hair, 0, 0.03, -0.05, 0.3, 0.27, 0.28).add(GEO.sph, dark, 0, -0.105, 0.26, 0.035, 0.013, 0.012);
    for (const s of [-1, 1]) b.add(GEO.sph, blush, s * 0.17, -0.075, 0.21, 0.05, 0.03, 0.02).add(GEO.sph, skin, s * 0.285, -0.03, 0.02, 0.045, 0.06, 0.035);
    return b.add(GEO.cyl, hat, 0, 0.15, 0, 0.36, 0.035, 0.36).add(GEO.hemi, hat, 0, 0.16, 0, 0.25, 0.23, 0.25).add(GEO.cyl, band, 0, 0.2, 0, 0.258, 0.05, 0.258).add(GEO.cone, red, 0.2, 0.36, -0.06, 0.035, 0.26, 0.015, 0, 0, -0.6); }), M));
  const eyes = new THREE.Group(); head.add(eyes);   // one group so the blink squashes both eyes
  eyes.add(piece(partGeo('person-eyes', () => { const b = new Builder();
    for (const s of [-1, 1]) b.add(GEO.sph, dark, s * 0.1, 0, 0.255, 0.036, 0.052, 0.03).add(GEO.sph, white, s * 0.088, 0.022, 0.282, 0.013, 0.013, 0.01);
    return b; }), M));
  const armG = partGeo('hero-arm', () => new Builder().add(GEO.hemi, trim, 0, 0.03, 0, 0.1, 0.08, 0.1).add(GEO.cap, tunic, 0, -0.1, 0, 0.07, 0.055, 0.07).add(GEO.tor, trim, 0, -0.16, 0, 0.062, 0.062, 0.1, 0, Math.PI / 2).add(GEO.sph, skin, 0, -0.21, 0, 0.07));
  const mkArm = (s) => {
    const g = new THREE.Group(); g.position.set(s * 0.26, 0.55, 0); body.add(g);
    g.add(piece(armG, M));
    return g;
  };
  const armL = mkArm(-1), armR = mkArm(1);

  // sword: blade with a ridge and a pointed tip, guard, grip, pommel
  const sword = new THREE.Group(); sword.position.set(0, -0.21, 0.03); armR.add(sword);
  sword.add(piece(partGeo('hero-blade', () => new Builder().add(GEO.box, 0xffffff, 0, 0, 0.38, 0.08, 0.03, 0.56).add(GEO.box, 0xffffff, 0, 0, 0.36, 0.025, 0.05, 0.5).add(GEO.cone, 0xffffff, 0, 0, 0.73, 0.04, 0.14, 0.015, 0, Math.PI / 2)), blade));
  sword.add(piece(partGeo('hero-hilt', () => new Builder().add(GEO.box, gold, 0, 0, 0.08, 0.24, 0.06, 0.05).add(GEO.sph, gold, -0.12, 0, 0.08, 0.045).add(GEO.sph, gold, 0.12, 0, 0.08, 0.045).add(GEO.sph, gold, 0, 0, -0.1, 0.045)), metal));
  sword.add(piece(partGeo('hero-grip', () => new Builder().add(GEO.cyl, wood, 0, 0, -0.01, 0.03, 0.14, 0.03, 0, Math.PI / 2)), M));

  // shield: face, raised boss plate, metal rim, studs
  const shield = new THREE.Group(); body.add(shield);
  shield.add(piece(partGeo('hero-shield', () => new Builder().add(GEO.cyl, shieldM, 0, 0, 0, 0.23, 0.05, 0.23, 0, Math.PI / 2).add(GEO.cyl, shieldD, 0, 0, 0.012, 0.17, 0.05, 0.17, 0, Math.PI / 2)), M));
  shield.add(piece(partGeo('hero-shield-rim', () => new Builder().add(GEO.tor, 0xffffff, 0, 0, 0, 0.23, 0.23, 0.12)), blade));
  shield.add(piece(partGeo('hero-shield-studs', () => { const b = new Builder().add(GEO.sph, gold, 0, 0, 0.045, 0.075, 0.075, 0.05);
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + Math.PI / 4; b.add(GEO.sph, gold, Math.sin(a) * 0.19, Math.cos(a) * 0.19, 0.03, 0.025, 0.025, 0.02); }
    return b; }), metal));

  // white arc that flashes during a swing
  const slash = new THREE.Mesh(new THREE.RingGeometry(0.55, 1.4, 14, 1, -Math.PI / 2 - 1.15, 2.3), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
  slash.rotation.x = -Math.PI / 2; slash.position.y = 0.5; slash.visible = false; root.add(slash);
  return { root, body, head, armL, armR, legL, legR, sword, shield, slash, eyes, tails, mats, blade };
}

function buildToad() {   // a fat toad: wide flat body, warty back, bulging eyes on top, big hind legs that push off when it hops
  const M = enemyMat({ rough: 0.45 }), mats = [M];
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  const skin = 0x6f8f3c, skinD = 0x55732c, belly = 0xe3dba0, wart = 0x47612a, leg = 0x5d7a33, dark = 0x1d2430;
  g.add(piece(partGeo('toad', () => {
    const b = new Builder().add(GEO.sph, skin, 0, 0.27, -0.03, 0.42, 0.3, 0.45).add(GEO.sph, belly, 0, 0.18, 0.2, 0.3, 0.2, 0.27)
      .add(GEO.sph, skin, 0, 0.35, 0.27, 0.31, 0.21, 0.23)   // head
      .add(GEO.sph, skin, -0.22, 0.52, 0.27, 0.15, 0.13, 0.14).add(GEO.sph, skin, 0.22, 0.52, 0.27, 0.15, 0.13, 0.14)   // eye bumps
      .add(GEO.sph, dark, 0, 0.31, 0.45, 0.28, 0.035, 0.07);   // wide mouth
    for (const [x, y, z, r] of [[-0.2, 0.47, -0.2, 0.07], [0.16, 0.5, -0.12, 0.06], [0.02, 0.54, -0.28, 0.075], [-0.08, 0.46, 0.05, 0.05], [0.27, 0.4, -0.3, 0.06]]) b.add(GEO.sph, wart, x, y, z, r, r * 0.6, r);
    for (const s of [-1, 1]) b.add(GEO.cap, leg, s * 0.33, 0.14, 0.2, 0.07, 0.05, 0.07, 0, 0, 0.5);   // front legs
    return b;
  }), M));
  const eyes = piece(partGeo('toadEyes', () => { const b = new Builder();
    for (const s of [-1, 1]) b.add(GEO.sph, 0xf5d43b, s * 0.22, 0, 0.02, 0.115, 0.11, 0.1).add(GEO.sph, dark, s * 0.22, 0, 0.1, 0.055, 0.06, 0.035);
    return b; }), M, 0, 0.56, 0.32);
  g.add(eyes);
  const legs = piece(partGeo('toadLegs', () => { const b = new Builder();   // both hind legs, pivoting at the hips
    for (const s of [-1, 1]) b.add(GEO.sph, leg, s * 0.38, -0.03, -0.08, 0.17, 0.13, 0.22).add(GEO.sph, skinD, s * 0.55, -0.13, 0.1, 0.11, 0.04, 0.2).add(GEO.sph, skinD, s * 0.5, -0.13, -0.2, 0.09, 0.04, 0.14);   // folded legs splayed out to the sides
    return b; }), M, 0, 0.16, -0.1);
  g.add(legs);
  return { root, g, eyes, legs, mats, color: 0x6f8f3c };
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

function buildSpider(mini) {   // a big spider: two body segments, a bright mark on the back and eight jointed legs in four pairs that scuttle; the halves are its spiderlings
  const s = mini ? 0.6 : 1, k = mini ? 'm' : 'b';
  const M = enemyMat({ rough: 0.4 }), mats = [M];
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  const body = 0x3a2f4d, bodyD = 0x2a2138, mark = 0xe8590c, leg = 0x241c30, dark = 0x1d2430, white = 0xffffff, eye = 0xff4d6d;
  g.add(piece(partGeo('spider' + k, () => new Builder()
    .add(GEO.sph, body, 0, 0.36 * s, -0.22 * s, 0.36 * s, 0.3 * s, 0.42 * s)   // abdomen
    .add(GEO.sph, mark, 0, 0.62 * s, -0.24 * s, 0.13 * s, 0.05 * s, 0.2 * s)   // mark on the back: reads from above
    .add(GEO.sph, bodyD, 0, 0.32 * s, 0.2 * s, 0.25 * s, 0.21 * s, 0.26 * s)   // head
    .add(GEO.cone, leg, -0.08 * s, 0.22 * s, 0.44 * s, 0.045 * s, 0.14 * s, 0.045 * s, 0, Math.PI / 2, 0).add(GEO.cone, leg, 0.08 * s, 0.22 * s, 0.44 * s, 0.045 * s, 0.14 * s, 0.045 * s, 0, Math.PI / 2, 0)), M));   // fangs
  const eyes = piece(partGeo('spiderEyes' + k, () => { const b = new Builder();
    for (const q of [-1, 1]) b.add(GEO.sph, white, q * 0.1 * s, 0, 0.03 * s, 0.07 * s, 0.07 * s, 0.05 * s).add(GEO.sph, eye, q * 0.1 * s, 0, 0.07 * s, 0.035 * s, 0.04 * s, 0.02 * s).add(GEO.sph, eye, q * 0.19 * s, 0.02 * s, -0.01 * s, 0.03 * s);
    return b; }), M, 0, 0.42 * s, 0.4 * s);
  g.add(eyes);
  const addLeg = (b, a) => {   // one jointed leg: out and up to the knee, then down to the ground; a = yaw from straight out (negative = forward)
    const c = Math.cos(a), sn = Math.sin(a), p1 = 0.6, p2 = 1.15, L1 = 0.34 * s, L2 = 0.5 * s;
    const bx = c * 0.15 * s, bz = -sn * 0.15 * s;
    const kx = bx + c * L1 * Math.cos(p1), ky = L1 * Math.sin(p1), kz = bz - sn * L1 * Math.cos(p1);
    const fx = kx + c * L2 * Math.cos(p2), fy = ky - L2 * Math.sin(p2), fz = kz - sn * L2 * Math.cos(p2);
    b.add(GEO.cyl, leg, (bx + kx) / 2, ky / 2, (bz + kz) / 2, 0.04 * s, L1, 0.04 * s, a, 0, -(Math.PI / 2 - p1))
      .add(GEO.cyl, leg, (kx + fx) / 2, (ky + fy) / 2, (kz + fz) / 2, 0.032 * s, L2, 0.032 * s, a, 0, -(Math.PI / 2 + p2))
      .add(GEO.sph, leg, kx, ky, kz, 0.055 * s);
  };
  const legs = [[-0.8, -0.3], [Math.PI + 0.8, Math.PI + 0.3], [0.3, 0.8], [Math.PI - 0.3, Math.PI - 0.8]].map((l) => {   // right-front, left-front, right-back, left-back; each swings around the body
    const p = piece(partGeo('spiderLegs' + k + l.join(','), () => { const b = new Builder(); for (const a of l) addLeg(b, a); return b; }), M, 0, 0.3 * s, 0);
    g.add(p); return p;
  });
  return { root, g, eyes, legs, s, mats, color: 0x3a2f4d };
}

function buildArcher() {   // a hooded person with a quiver and a big canted bow: the bow arc and the arrow on the string read from above
  const p = buildPerson({ top: 0x4a5a3a, bottom: 0x2f2a26, acc: 0x8a2b2b, hair: 0x24332a, hat: 'hood', skin: 0xe0b48c });
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g); g.add(p.root);
  const M = p.mats[0], wood = 0x8a5a2b, cloak = 0x24332a, dark = 0x1d2430, white = 0xffffff, red = 0xc92a2a, shaft = 0xd9b382;
  p.body.add(piece(partGeo('archerGear', () => new Builder()
    .add(GEO.cone, cloak, 0, 0.42, -0.15, 0.31, 0.62, 0.2)   // cloak
    .add(GEO.cyl, 0x6b4a2e, 0.15, 0.52, -0.24, 0.07, 0.46, 0.07, 0, 0.4, 0.3)   // quiver slung across the back
    .add(GEO.box, white, 0.24, 0.78, -0.34, 0.05, 0.16, 0.02, 0, 0.4, 0.3).add(GEO.box, red, 0.28, 0.74, -0.36, 0.05, 0.12, 0.02, 0, 0.4, 0.3)), M));   // fletchings
  const bow = new THREE.Group(); bow.position.set(0, 0.5, 0.36); bow.rotation.z = 1.0; p.body.add(bow);   // canted, so the arc shows from above whatever way he faces
  bow.add(piece(partGeo('archerBow', () => {
    const b = new Builder(), R = 0.5, N = 8, A = 1.12, P = (a) => [R * Math.sin(a), -0.9 * R * (1 - Math.cos(a))];   // [y, z]: limbs curve back towards the archer
    for (let i = 0; i < N; i++) { const a0 = -A + i * 2 * A / N, a1 = a0 + 2 * A / N, [y0, z0] = P(a0), [y1, z1] = P(a1); b.add(GEO.cyl, wood, 0, (y0 + y1) / 2, (z0 + z1) / 2, 0.034, hyp(y1 - y0, z1 - z0), 0.034, 0, Math.atan2(z1 - z0, y1 - y0), 0); }
    const [ty, tz] = P(A); b.add(GEO.cyl, white, 0, 0, tz, 0.012, ty * 2, 0.012);   // string
    return b;
  }), M));
  const arrow = piece(ARROW_GEO, M);
  bow.add(arrow); arrow.visible = false;   // only while he draws
  return { root, g, eyes: p.eyes, legs: p.legs, armL: p.armL, armR: p.armR, bow, arrow, mats: p.mats, color: 0x4a5a3a };
}

const ARROW_GEO = partGeo('arrow', () => new Builder()   // also the projectile: shaft, head and fletching, pointing along +z
  .add(GEO.cyl, 0xd9b382, 0, 0, 0, 0.03, 0.7, 0.03, 0, Math.PI / 2, 0).add(GEO.cone, 0xe8eef5, 0, 0, 0.42, 0.075, 0.18, 0.075, 0, Math.PI / 2, 0)
  .add(GEO.box, 0xffffff, 0, 0, -0.29, 0.16, 0.02, 0.14).add(GEO.box, 0xffffff, 0, 0, -0.29, 0.02, 0.16, 0.14));

function buildRam() {   // woolly body on four legs, dark face and two big curled horns: reads as a ram from above
  const M = enemyMat({ rough: 0.55 }), mats = [M];
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  const wool = 0xf1e8d8, woolD = 0xd3c4a6, face = 0x4a3b34, hoof = 0x2b1f1a, horn = 0xe3b866, hornD = 0xa8793a, dark = 0x1d2430, white = 0xffffff;
  g.add(piece(partGeo('ram', () => {
    const b = new Builder().add(GEO.sph, wool, 0, 0.42, -0.06, 0.31, 0.27, 0.42)   // fleece
      .add(GEO.sph, woolD, 0, 0.46, 0.2, 0.27, 0.24, 0.22).add(GEO.sph, wool, 0, 0.4, -0.4, 0.24, 0.22, 0.2)   // chest and rump
      .add(GEO.sph, wool, -0.2, 0.5, -0.12, 0.18, 0.16, 0.2).add(GEO.sph, wool, 0.2, 0.5, -0.12, 0.18, 0.16, 0.2)   // shoulder fluff
      .add(GEO.sph, face, 0, 0.47, 0.42, 0.19, 0.18, 0.21).add(GEO.sph, hoof, 0, 0.4, 0.6, 0.09, 0.07, 0.06)   // head and muzzle
      .add(GEO.sph, wool, 0, 0.63, 0.36, 0.15, 0.1, 0.14).add(GEO.sph, woolD, 0, 0.45, -0.6, 0.09, 0.09, 0.1);   // forelock and tail
    for (const s of [-1, 1]) b.add(GEO.tor, horn, s * 0.23, 0.5, 0.36, 0.2, 0.2, 0.2, Math.PI / 2, 0, 0).add(GEO.tor, hornD, s * 0.25, 0.5, 0.32, 0.11, 0.11, 0.11, Math.PI / 2, 0, 0);   // horns curling back beside the head
    return b;
  }), M));
  const eyes = piece(partGeo('ramEyes', () => { const b = new Builder();
    for (const s of [-1, 1]) b.add(GEO.sph, white, s * 0.12, 0, 0, 0.055, 0.065, 0.04).add(GEO.sph, dark, s * 0.12, -0.005, 0.035, 0.03, 0.038, 0.02);
    return b; }), M, 0, 0.55, 0.55);
  g.add(eyes);
  const legGeo = partGeo('ramLeg', () => new Builder().add(GEO.cap, face, 0, -0.1, 0, 0.06, 0.06, 0.06).add(GEO.cyl, hoof, 0, -0.21, 0, 0.07, 0.06, 0.07));
  const legs = [];
  for (const z of [0.22, -0.3]) for (const s of [-1, 1]) { const l = piece(legGeo, M, s * 0.17, 0.26, z); g.add(l); legs.push(l); }   // front-left, front-right, back-left, back-right
  return { root, g, eyes, legs, mats, color: 0xf1e8d8 };
}

// Ram horn: an open spiral that leaves the head thick, thins out and ends pointing forward. Built once for the right side; the left horn is its mirror image.
const HORN_GEO = (() => {
  const N = 24, M = 8, pos = [], idx = [];
  const u = new THREE.Vector3(0.35, 0.25, -0.9).normalize(), v = new THREE.Vector3(0.75, -0.6, 0.1).normalize(), w = new THREE.Vector3().crossVectors(u, v).normalize();   // plane of the curl: back and up, then out and down
  const c = new THREE.Vector3(), t = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i <= N; i++) {
    const k = i / N, a = k * 3.5, R = 0.55 * (1 - 0.3 * k), r = 0.23 * (1 - k) + 0.01;   // the curl tightens and the horn thins toward the tip
    c.set(0, 0, 0).addScaledVector(u, R * Math.sin(a)).addScaledVector(v, 0.55 - R * Math.cos(a));
    t.set(0, 0, 0).addScaledVector(u, Math.cos(a)).addScaledVector(v, Math.sin(a)).normalize();
    n.crossVectors(w, t);
    for (let j = 0; j < M; j++) { const b = j / M * TAU, cs = Math.cos(b) * r, sn = Math.sin(b) * r; pos.push(c.x + n.x * cs + w.x * sn, c.y + n.y * cs + w.y * sn, c.z + n.z * cs + w.z * sn); }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + (j + 1) % M; idx.push(a, b, a + M, b, b + M, a + M); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
})();

function buildBoss(o = {}) {   // o: other colours and horns instead of a crown (the Baron)
  const [mats, mm] = matsOf();
  const stem = mm(o.stem ?? 0xf3e3c3), cap = mm(o.cap ?? 0x6a3fb0), spot = mm(o.spot ?? 0xff5fa2), gold = mm(o.gold ?? 0xffc93c, { rough: 0.25, metal: 0.6 }), white = mm(0xffffff), dark = mm(0x1d2430), cape = mm(o.cape ?? 0xb0305c), blush = mm(o.blush ?? 0xff9ab8, { rough: 0.6 });
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  g.add(mk(GEO.cyl, stem, 0, 0.5, 0, 0.62, 1.0, 0.62), mk(GEO.cyl, stem, 0, 0.06, 0, 0.7, 0.12, 0.7));   // body with a flared foot
  const capM = mk(GEO.hemi, cap, 0, 0.85, 0, 1.35, 1.05, 1.35); g.add(capM);
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; g.add(mk(GEO.sph, spot, Math.sin(a) * 0.9, 1.63, Math.cos(a) * 0.9, 0.2, 0.1, 0.2)); }
  const crown = new THREE.Group(); crown.position.y = 1.88; g.add(crown);
  if (o.horns) {   // the Baron: bone ram horns, plus a snout and heavy brows that stick out of the cap, so his facing reads from above
    const horn = mm(0xdccfae, { rough: 0.75 });
    for (const s of [-1, 1]) crown.add(mk(HORN_GEO, horn, s * 0.9, -0.4, -0.1, s, 1, 1));   // scale.x = -1 mirrors the right horn
    g.add(mk(GEO.sph, stem, 0, 0.55, 1.22, 0.42, 0.32, 0.52));   // snout
    for (const s of [-1, 1]) {
      g.add(mk(GEO.sph, dark, s * 0.14, 0.68, 1.66, 0.06, 0.05, 0.05));   // nostrils
      const brow = mk(GEO.box, dark, s * 0.42, 1.14, 1.3, 0.52, 0.1, 0.22); brow.rotation.z = s * 0.42; g.add(brow);
    }
  } else {
    const ring = mk(GEO.tor, gold, 0, 0, 0, 0.42, 0.42, 0.32); ring.rotation.x = Math.PI / 2; crown.add(ring);
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; crown.add(mk(GEO.cone, gold, Math.sin(a) * 0.42, 0.16, Math.cos(a) * 0.42, 0.11, 0.36, 0.11)); }
    crown.add(mk(GEO.sph, spot, 0, 0.02, 0.44, 0.07));   // jewel
  }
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
  return { root, g, capM, crown, eyes, mouth, armL, armR, mats, color: o.cap ?? 0x6a3fb0 };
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
const ITEM_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, metalness: 0.45, envMapIntensity: 0.9 });   // one material for every pickup
const HEART_MAT = mat(0xff3b5c, { rough: 0.2, env: 0.9 });
const ITEM_RING_GEO = new THREE.RingGeometry(0.7, 1, 40).rotateX(-Math.PI / 2);   // bright ring on the ground under a pickup: it reads on grass, path and dungeon floor
const ITEM_RING_MAT = new THREE.MeshBasicMaterial({ color: 0xffe680, transparent: true, opacity: 0.92, depthWrite: false, side: THREE.DoubleSide });
const ITEM_SCALE = 0.8;   // about half of Pip: the contour and the ground ring make a pickup stand out, not its size
const OUTLINE_MAT = new THREE.MeshBasicMaterial({ color: 0x1b1208, side: THREE.BackSide });   // inverted hull: crisp dark contour
const OUTLINE_GEOS = new Map();
function outlineGeo(key, geo) {   // the same geometry pushed out along its normals, drawn back-faces only
  let g = OUTLINE_GEOS.get(key);
  if (!g) { g = geo.clone(); const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * 0.035, p.getY(i) + n.getY(i) * 0.035, p.getZ(i) + n.getZ(i) * 0.035); OUTLINE_GEOS.set(key, g); }
  return g;
}
let GLINT_MAT = null;
const glintMat = () => GLINT_MAT || (GLINT_MAT = new THREE.SpriteMaterial({ map: GLOW_TEX, color: 0xffffff, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
// Each kind is one merged, vertex-coloured geometry shared by every instance (like the enemy parts).
const ITEM_GEO = {
  coin: () => new Builder().add(GEO.cyl, 0xffc93c, 0, 0, 0, 0.27, 0.12, 0.27, 0, Math.PI / 2).add(GEO.tor, 0x5c3200, 0, 0, 0, 0.27).add(GEO.cyl, 0xffdc5c, 0, 0, 0, 0.14, 0.18, 0.14, 0, Math.PI / 2),   // thick disc, dark rim, pale centre; it always faces the camera
  acorn: () => new Builder().add(GEO.sph, 0xffc93c, 0, -0.05, 0, 0.2, 0.26, 0.2).add(GEO.hemi, 0x8a5a2b, 0, 0.07, 0, 0.25, 0.2, 0.25).add(GEO.tor, 0x5c3a1e, 0, 0.08, 0, 0.24, 0.24, 0.16, 0, Math.PI / 2).add(GEO.cyl, 0x5c3a1e, 0, 0.31, 0, 0.045, 0.14, 0.045),
  key: () => new Builder().add(GEO.tor, 0xffc93c, 0, 0.22, 0, 0.17).add(GEO.sph, 0xe5484d, 0, 0.22, 0, 0.075).add(GEO.cyl, 0xffc93c, 0, -0.12, 0, 0.045, 0.42, 0.045).add(GEO.box, 0xffe680, 0.11, -0.27, 0, 0.17, 0.075, 0.07).add(GEO.box, 0xffe680, 0.09, -0.14, 0, 0.12, 0.065, 0.07),
};

function makeItemMesh(kind) {
  const g = new THREE.Group(), ring = new THREE.Mesh(ITEM_RING_GEO, ITEM_RING_MAT);   // ring stays on the ground, the body floats above it
  ring.position.y = 0.03; g.add(ring);
  const geo = kind === 'heart' ? HEART_GEO : partGeo('item-' + kind, ITEM_GEO[kind]), body = piece(geo, kind === 'heart' ? HEART_MAT : ITEM_MAT);
  body.scale.setScalar(kind === 'heart' ? 0.7 : ITEM_SCALE);
  body.add(new THREE.Mesh(outlineGeo(kind, geo), OUTLINE_MAT));
  const glint = new THREE.Sprite(glintMat()); glint.position.set(0.12, 0.55, 0.1); glint.visible = false;   // only drawn during its short flash
  g.add(body, glint);
  g.userData = { body, glint, ring };
  return g;
}
// Media caña: eje a lo largo de X, radio 1 en el plano YZ (y = sin t, z = cos t), largo 1. `inside` invierte el sentido para que se vea el hueco.
function barrelGeo(t0 = 0, t1 = Math.PI, seg = 12, inside = false) {
  const pos = [], nor = [], idx = [], s = inside ? -1 : 1;
  for (let i = 0; i <= seg; i++) {
    const t = t0 + (t1 - t0) * i / seg, y = Math.sin(t), z = Math.cos(t);
    pos.push(-0.5, y, z, 0.5, y, z); nor.push(0, y * s, z * s, 0, y * s, z * s);
    if (i < seg) { const a = i * 2; inside ? idx.push(a, a + 3, a + 1, a, a + 2, a + 3) : idx.push(a, a + 1, a + 3, a, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  return g;
}
// Testeros planos semicirculares en x = ±0.5 (misma convención que barrelGeo).
function halfEndsGeo(inside = false) {
  const pos = [], nor = [], idx = [], seg = 12;
  for (const sx of [-1, 1]) {
    const c = pos.length / 3;
    pos.push(sx * 0.5, 0, 0); nor.push(sx, 0, 0);
    for (let i = 0; i <= seg; i++) { const t = Math.PI * i / seg; pos.push(sx * 0.5, Math.sin(t), Math.cos(t)); nor.push(sx, 0, 0); }
    for (let i = 0; i < seg; i++) { const a = c + 1 + i; (sx > 0) !== inside ? idx.push(c, a + 1, a) : idx.push(c, a, a + 1); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  return g;
}
function makeChest() {   // treasure chest: hollow planked body with iron corners, gold straps and a big lock; half-barrel lid on a rear hinge; glint while closed
  const g = new THREE.Group(), wood = [0x9a5b2c, 0x8a5227], dark = 0x4a2a12, iron = 0x4a4f63, gold = 0xf5c542, R = 0.25, top = 0.42;
  const pile = (x, z) => 0.17 + 0.13 * Math.sqrt(Math.max(0, 1 - (x / 0.33) ** 2 - (z / 0.19) ** 2));   // height of the coin mound
  g.add(piece(partGeo('chestBase', () => {
    const b = new Builder().add(GEO.box, dark, 0, 0.03, 0, 0.86, 0.06, 0.56);   // plinth
    b.add(GEO.box, dark, 0, 0.08, 0, 0.8, 0.04, 0.5);   // floor
    for (const s of [-1, 1]) b.add(GEO.box, dark, 0, 0.24, s * 0.235, 0.8, 0.36, 0.03).add(GEO.box, dark, s * 0.385, 0.24, 0, 0.03, 0.36, 0.44);   // hollow walls
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) b.add(GEO.box, wood[i % 2], 0, 0.12 + i * 0.12, s * 0.256, 0.8, 0.108, 0.014).add(GEO.box, wood[i % 2], s * 0.406, 0.12 + i * 0.12, 0, 0.014, 0.108, 0.5);   // planks with dark joints
    for (const s of [-1, 1]) b.add(GEO.box, 0x2a1808, 0, top, s * 0.255, 0.82, 0.03, 0.02).add(GEO.box, 0x2a1808, s * 0.405, top, 0, 0.02, 0.03, 0.52);   // dark lip between body and lid
    for (const s of [-1, 1]) {
      b.add(GEO.box, gold, s * 0.26, 0.24, 0.266, 0.09, 0.36, 0.012).add(GEO.box, gold, s * 0.26, 0.24, -0.266, 0.09, 0.36, 0.012);   // straps
      b.add(GEO.sph, 0xffe680, s * 0.26, 0.36, 0.272, 0.03).add(GEO.sph, 0xffe680, s * 0.26, 0.12, 0.272, 0.03);   // rivets
      for (const t of [-1, 1]) b.add(GEO.box, iron, s * 0.4, 0.24, t * 0.25, 0.05, 0.37, 0.05);   // iron corners
    }
    b.add(GEO.box, iron, 0, 0.4, 0.274, 0.26, 0.24, 0.02).add(GEO.box, gold, 0, 0.4, 0.284, 0.18, 0.18, 0.02)   // lock straddling the seam
      .add(GEO.sph, 0x1d2430, 0, 0.425, 0.294, 0.03, 0.035, 0.02).add(GEO.box, 0x1d2430, 0, 0.385, 0.294, 0.022, 0.05, 0.02);   // keyhole
    b.add(GEO.sph, gold, 0, 0.17, 0, 0.33, 0.13, 0.19);   // treasure heaped inside, seen from above once it is open
    for (const [x, z] of [[-0.18, 0.08], [0.12, -0.05], [0.02, 0.06], [0.2, 0.1], [-0.08, -0.1], [-0.24, -0.04], [0.22, -0.1]]) b.add(GEO.cyl, 0xffdc5c, x, pile(x, z) + 0.012, z, 0.05, 0.02, 0.05);
    for (const [x, z, c] of [[-0.05, 0.1, 0xe5484d], [0.15, -0.12, 0x37b24d], [0.05, -0.02, 0x4dabf7]]) b.add(GEO.sph, c, x, pile(x, z) + 0.03, z, 0.045);
    return b;
  }), MAT.static));
  const lid = new THREE.Group(); lid.position.set(0, top, -R); g.add(lid);   // hinge on the rear edge
  lid.add(piece(partGeo('chestLid', () => {
    const b = new Builder().add(barrelGeo(), dark, 0, 0, R, 0.8, R * 0.985, R * 0.985).add(halfEndsGeo(), 0x7a4a22, 0, 0, R, 0.8, R, R);
    for (let i = 0; i < 6; i++) b.add(barrelGeo(i * Math.PI / 6 + 0.02, (i + 1) * Math.PI / 6 - 0.02, 3), wood[i % 2], 0, 0, R, 0.8, R, R);   // planks along the curve
    for (const s of [-1, 1]) b.add(barrelGeo(), gold, s * 0.26, 0, R, 0.09, R * 1.035, R * 1.035).add(barrelGeo(), gold, s * 0.375, 0, R, 0.05, R * 1.035, R * 1.035);   // straps following the curve
    b.add(barrelGeo(0, Math.PI, 10, true), 0x2e1a0c, 0, 0, R, 0.72, R * 0.84, R * 0.84).add(halfEndsGeo(true), 0x2e1a0c, 0, 0, R, 0.72, R * 0.84, R * 0.84);   // hollow underside
    b.add(GEO.box, 0x5c3317, 0, 0.012, 0.48, 0.8, 0.024, 0.04).add(GEO.box, 0x5c3317, 0, 0.012, 0.02, 0.8, 0.024, 0.04).add(GEO.box, 0x5c3317, 0.38, 0.012, R, 0.04, 0.024, 0.5).add(GEO.box, 0x5c3317, -0.38, 0.012, R, 0.04, 0.024, 0.5);   // rim
    return b;
  }), MAT.static));
  const glint = new THREE.Sprite(glintMat()); glint.position.set(0.26, 0.6, 0.16); glint.scale.setScalar(0.26); g.add(glint);
  g.userData = { lid, glint };
  return g;
}
function makeSign() {   // framed notice board with three lines and brass nails: reads as something to read
  return piece(partGeo('sign', () => new Builder()
    .add(GEO.cyl, 0x6b4a2e, 0, 0.42, 0, 0.065, 0.84, 0.065).add(GEO.cyl, 0x5c3317, 0, 0.04, 0, 0.16, 0.08, 0.16)
    .add(GEO.box, 0x8a5a2b, 0, 0.9, 0, 1.0, 0.64, 0.08).add(GEO.box, 0xe0b072, 0, 0.9, 0.02, 0.86, 0.5, 0.1)
    .add(GEO.box, 0x6b4a2e, 0, 1.02, 0.075, 0.62, 0.055, 0.02).add(GEO.box, 0x6b4a2e, 0, 0.9, 0.075, 0.62, 0.055, 0.02).add(GEO.box, 0x6b4a2e, -0.1, 0.78, 0.075, 0.42, 0.055, 0.02)
    .add(GEO.sph, 0xf5c542, -0.43, 1.15, 0.05, 0.04).add(GEO.sph, 0xf5c542, 0.43, 1.15, 0.05, 0.04)), MAT.static);
}
function makeGate() {
  const g = new THREE.Group(), m = mat(0xd9a441, { metal: 0.5, rough: 0.3 });
  for (let i = -2; i <= 2; i++) g.add(mk(GEO.cyl, m, i * 0.19, 0.55, 0, 0.045, 1.1, 0.045));
  g.add(mk(GEO.box, m, 0, 1.05, 0, 0.95, 0.08, 0.1), mk(GEO.box, m, 0, 0.25, 0, 0.95, 0.06, 0.08));
  return g;
}
function makeDoor() {   // iron-banded door with a big lock plate and keyhole
  return piece(partGeo('door', () => new Builder()
    .add(GEO.box, 0x8a5a2b, 0, 0.7, 0, 0.96, 1.4, 0.2)
    .add(GEO.box, 0x4a4f63, 0, 1.1, 0.01, 0.98, 0.1, 0.22).add(GEO.box, 0x4a4f63, 0, 0.35, 0.01, 0.98, 0.1, 0.22)
    .add(GEO.sph, 0xb4bfd6, -0.38, 1.1, 0.12, 0.045).add(GEO.sph, 0xb4bfd6, 0.38, 1.1, 0.12, 0.045).add(GEO.sph, 0xb4bfd6, -0.38, 0.35, 0.12, 0.045).add(GEO.sph, 0xb4bfd6, 0.38, 0.35, 0.12, 0.045)
    .add(GEO.box, 0xf5c542, 0, 0.72, 0.12, 0.24, 0.28, 0.06).add(GEO.sph, 0x1d2430, 0, 0.75, 0.15, 0.04, 0.055, 0.02)), MAT.static);
}
function makeSeal() {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0xc9a6ff, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false });
  for (const r of [0, Math.PI / 2]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.5), m); p.position.y = 0.75; p.rotation.y = r; g.add(p); }
  g.userData.m = m;
  return g;
}
function makeBlock() {   // carved block with a golden diamond and corner studs: it is the one you can push
  return piece(partGeo('block', () => new Builder()
    .add(GEO.box, 0x7f8bb3, 0, 0.45, 0, 0.9, 0.9, 0.9).add(GEO.box, 0xa9b4d6, 0, 0.91, 0, 0.7, 0.04, 0.7)
    .add(GEO.box, 0x56618a, 0, 0.45, 0.455, 0.56, 0.56, 0.02).add(GEO.box, 0x56618a, 0.455, 0.45, 0, 0.02, 0.56, 0.56).add(GEO.box, 0x56618a, -0.455, 0.45, 0, 0.02, 0.56, 0.56)
    .add(GEO.box, 0xffd23c, 0, 0.935, 0, 0.3, 0.03, 0.3, Math.PI / 4)
    .add(GEO.sph, 0xffd23c, 0.4, 0.9, 0.4, 0.06).add(GEO.sph, 0xffd23c, -0.4, 0.9, 0.4, 0.06).add(GEO.sph, 0xffd23c, 0.4, 0.9, -0.4, 0.06).add(GEO.sph, 0xffd23c, -0.4, 0.9, -0.4, 0.06)), MAT.static);
}


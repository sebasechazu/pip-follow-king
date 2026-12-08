// ============================================================
//  RENDERER, SCENE, CAMERA, TILT-SHIFT POST PASS
// ============================================================
const canvas = $('c'), stage = $('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.info.autoReset = false;
const maxPixelRatio = Math.min(window.devicePixelRatio || 1, 2);   // the ceiling: the automatic drop may go below it and climb back to it
let pixelRatio = maxPixelRatio;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x10131c);
const camera = new THREE.PerspectiveCamera(FOV, 4 / 3, 1, 400);
const timeU = { value: 0 };   // shared shader clock (grass sway, water)

// Procedural "photo studio" environment so the plastic materials get soft glossy highlights.
(function makeEnvironment() {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20), new THREE.MeshBasicMaterial({ color: 0x8fa3c4, side: THREE.BackSide })));
  const panel = (r, g, b, x, y, z, w) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  panel(3, 3, 3, 0, 9, 0, 10);          // overhead soft box
  panel(4, 3.6, 2.8, -8, 3, 6, 6);      // warm key
  panel(1.6, 2.2, 3.2, 8, 2, -5, 6);    // cool fill
  panel(0.35, 0.45, 0.3, 0, -9, 0, 14); // ground bounce
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(s, 0.03).texture;
  pm.dispose();
})();

const hemi = new THREE.HemisphereLight(0xffffff, 0x9bbf6b, 1.0);
const sun = new THREE.DirectionalLight(0xfff0d8, 2.6);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 12, bottom: -12, near: 1, far: 60 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: 0x4fae3c, roughness: 0.9 }));
ground.rotation.x = -Math.PI / 2; ground.position.y = -0.05; ground.receiveShadow = true;
scene.add(hemi, sun, sun.target, ground);

// Render the scene to an off-screen target, then blur the top and bottom bands (tilt-shift).
const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
const postMat = new THREE.ShaderMaterial({
  uniforms: { tD: { value: rt.texture }, uPx: { value: new THREE.Vector2(1, 1) }, uMax: { value: 8 }, uBand: { value: 0.3 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    uniform sampler2D tD; uniform vec2 uPx; uniform float uMax; uniform float uBand; varying vec2 vUv;
    void main(){
      float d = abs(vUv.y - 0.5) * 2.0;
      float rad = smoothstep(uBand, 1.0, d) * uMax;
      vec4 c = vec4(0.0);
      for (int i = 0; i < 16; i++) {
        float fi = float(i);
        float a = fi * 2.39996323;
        c += texture2D(tD, vUv + vec2(cos(a), sin(a)) * sqrt((fi + 0.5) / 16.0) * rad * uPx);
      }
      c /= 16.0;
      float l = dot(c.rgb, vec3(0.299, 0.587, 0.114));
      c.rgb = mix(vec3(l), c.rgb, 1.18);
      vec2 q = (vUv - 0.5) * vec2(1.0, 1.15);
      c.rgb *= 1.0 - 0.32 * smoothstep(0.55, 1.0, length(q));
      gl_FragColor = vec4(c.rgb, 1.0);
      #include <colorspace_fragment>
    }`,
  depthTest: false, depthWrite: false,
});
const postScene = new THREE.Scene();
postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat));
const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

// Smallest camera distance that keeps one whole screen (plus its back wall) in view.
let camDist = 40;
(function fitCamera() {
  const dir = new THREE.Vector3(0, Math.sin(TILT), Math.cos(TILT)), center = new THREE.Vector3(SW / 2, 0, SH / 2);
  const pts = [[0, 0, 0], [SW, 0, 0], [0, 0, SH + 0.15], [SW, 0, SH + 0.15], [0, 1.5, 0], [SW, 1.5, 0]].map(p => new THREE.Vector3(...p));
  const c = camera.clone(); c.aspect = 4 / 3; c.updateProjectionMatrix(); let lo = 5, hi = 300;   // the fit stays 4:3: a wider view only adds scenery on the sides
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2;
    c.position.copy(dir).multiplyScalar(mid).add(center); c.lookAt(center); c.updateMatrixWorld();
    const ok = pts.every(p => { const v = p.clone().project(c); return Math.abs(v.x) < 0.995 && Math.abs(v.y) < 0.995; });
    if (ok) hi = mid; else lo = mid;
  }
  camDist = hi;
})();


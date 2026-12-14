// ============================================================
//  TIENDA DE MILA: catálogo por categoría, panel, vista previa 3D y ropa de Pip (solo estética)
// ============================================================
const SHOP = [   // una categoría por pestaña del panel; el primer artículo de cada una es el original, siempre gratis
  { key: 'tunic', name: 'Túnica', items: [
    { id: 'tunica-turquesa', name: 'Turquesa', color: 0x16b5a4, trim: 0x0e8f86, free: true },
    { id: 'tunica-roja', name: 'Roja', color: 0xd64545, trim: 0x9c2f2f },
    { id: 'tunica-violeta', name: 'Violeta', color: 0x8b5cf6, trim: 0x5f3fb5 },
    { id: 'tunica-blanca', name: 'Blanca', color: 0xf1ede4, trim: 0xb5ae9f } ] },
  { key: 'scarf', name: 'Bufanda', items: [
    { id: 'bufanda-amarilla', name: 'Amarilla', color: 0xffd23c, free: true },
    { id: 'bufanda-azul', name: 'Azul', color: 0x3b82f6 },
    { id: 'bufanda-rosa', name: 'Rosa', color: 0xff6b9d },
    { id: 'bufanda-verde', name: 'Verde', color: 0x4cd964 } ] },
  { key: 'hat', name: 'Sombrero', items: [
    { id: 'sombrero-original', name: 'Original', color: 0xf2a23a, free: true },
    { id: 'gorra', name: 'Gorra', color: 0x3b82f6, price: 10 },
    { id: 'capucha', name: 'Capucha', color: 0x2f8f4e, price: 10 },
    { id: 'corona', name: 'Corona', color: 0xf5c542, price: 20, need: 'bossDead', jefe: 'al Rey Gloomcrown' },
    { id: 'turbante', name: 'Turbante', color: 0xf6eedc, price: 20, need: 'escorpionDead', jefe: 'al Escorpión' },
    { id: 'gorro-piel', name: 'Gorro de piel', color: 0x8a6a4a, price: 20, need: 'osoDead', jefe: 'al Oso' },
    { id: 'sombrero-capitan', name: 'Sombrero de capitán', color: 0x1f4fa8, price: 20, need: 'cangrejoDead', jefe: 'al Cangrejo' },
    { id: 'corona-hojas', name: 'Corona de hojas', color: 0x3f8a3a, price: 0, need: 'pacificoSelva', region: 'de la selva' },
    { id: 'tocado-plumas', name: 'Tocado de plumas', color: 0xf5c542, price: 0, need: 'pacificoDesierto', region: 'del desierto' },
    { id: 'capucha-astas', name: 'Capucha con astas', color: 0x8a6a4a, price: 0, need: 'pacificoNieve', region: 'de la nieve' },
    { id: 'diadema-coral', name: 'Diadema de coral', color: 0xff6f61, price: 0, need: 'pacificoCosta', region: 'de la costa' } ] },
  { key: 'cape', name: 'Capa', items: [
    { id: 'sin-capa', name: 'Sin capa', color: 0x30364c, free: true },
    { id: 'capa-roja', name: 'Roja', color: 0xd64545, price: 30, need: 'bossDead', jefe: 'al Rey Gloomcrown' },
    { id: 'capa-arena', name: 'Arena', color: 0xe3bd74, price: 30, need: 'escorpionDead', jefe: 'al Escorpión' },
    { id: 'capa-blanca', name: 'Blanca', color: 0xf4f6fa, price: 30, need: 'osoDead', jefe: 'al Oso' },
    { id: 'capa-azul', name: 'Azul', color: 0x2f6fd6, price: 30, need: 'cangrejoDead', jefe: 'al Cangrejo' },
    { id: 'capa-hojas', name: 'De hojas', color: 0x3f8a3a, price: 0, need: 'pacificoSelva', region: 'de la selva' },
    { id: 'capa-bordada', name: 'Bordada', color: 0x9e3350, price: 0, need: 'pacificoDesierto', region: 'del desierto' },
    { id: 'capa-celeste', name: 'Celeste', color: 0x8fc7e8, price: 0, need: 'pacificoNieve', region: 'de la nieve' },
    { id: 'capa-agua', name: 'Agua', color: 0x35bfa6, price: 0, need: 'pacificoCosta', region: 'de la costa' } ] },
];
const priceOf = (it) => it.price ?? 5;   // colores 5, gorra/capucha 10, sombrero de jefe 20, capa de jefe 30
const shopItem = (id) => SHOP.flatMap(c => c.items).find(i => i.id === id);
const isShopLocked = (it) => !!(it.need && !S.flags[it.need] && !S.p.owned.includes(it.id));   // lo comprado antes se conserva aunque el jefe no esté vencido
const defaultWear = () => Object.fromEntries(SHOP.map(c => [c.key, c.items[0].id]));
function heroColors(wear) { const t = shopItem(wear.tunic), s = shopItem(wear.scarf); return { tunic: t.color, trim: t.trim, scarf: s.color, hat: wear.hat, cape: wear.cape }; }
function dressOutfit(h, wear) {   // instant: it only swaps in the geometry already cached for that colour set
  const c = heroColors(wear);
  for (const o of h.outfit) { o.mesh.geometry = heroGeo(o.name, o.build, c); if (o.name === 'cape' || o.name === 'clasp') o.mesh.visible = c.cape !== 'sin-capa'; }
}
function applyOutfit() { dressOutfit(S.p, S.p.wear); }

// ---- vista previa: Pip solo en un estudio chico, dibujado por el mismo renderer dentro del cuadro #shopview ----
const shopScene = new THREE.Scene();
shopScene.environment = scene.environment;
shopScene.add(new THREE.HemisphereLight(0xffffff, 0x9bbf6b, 1.1));
const shopSun = new THREE.DirectionalLight(0xfff0d8, 2.4); shopSun.position.set(-2, 4, 3); shopScene.add(shopSun);
const shopCam = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
const shopHero = buildHero();   // built once: its geometries are the cached ones the real Pip already uses
shopScene.add(shopHero.root);
function renderShopView() {
  const r = $('shopview').getBoundingClientRect(), c = canvas.getBoundingClientRect(), w = Math.max(1, r.width), h = Math.max(1, r.height), t = Math.tan(THREE.MathUtils.degToRad(shopCam.fov / 2));
  const x = r.left - c.left, y = c.bottom - r.bottom;
  shopCam.aspect = w / h; shopCam.updateProjectionMatrix();
  idlePose(shopHero, timeU.value);   // the same guard pose as in the game, sword and shield in his hands
  shopCam.position.set(0, 0.8, Math.max(0.72 / t, 0.66 / (t * shopCam.aspect))); shopCam.lookAt(0, 0.63, 0);   // just far enough for the whole body with sword and shield, whatever the box shape
  renderer.setRenderTarget(null);
  renderer.setScissorTest(false); renderer.setViewport(0, 0, c.width, c.height);
  renderer.setClearColor(0x10142b, 1); renderer.clear();
  renderer.setViewport(x, y, w, h); renderer.setScissor(x, y, w, h); renderer.setScissorTest(true);
  renderer.render(shopScene, shopCam);
  renderer.setScissorTest(false); renderer.setViewport(0, 0, c.width, c.height);
}

const PIENSO_TAB = SHOP.length;
const PIENSO_ITEM = { id: 'pienso', name: 'Comida para bichos', color: 0xb9834f, price: 2 };
let shopTab = 0, shopRows = [], shopTry = null;   // shopTry = { key, it }: only the preview wears it until shopConfirm()
function openShop() {   // the game stays in 'shop' mode: nothing moves, nothing can hurt
  S.mode = 'shop'; keys.clear(); pressed.clear(); tj.x = tj.z = 0; tj.b = false;
  shopTab = 0; shopTry = null;
  dressOutfit(shopHero, S.p.wear);
  $('shopmsg').textContent = '';
  const tabs = [...SHOP.map(c => c.name), 'Pienso'];
  $('shoptabs').replaceChildren(...tabs.map((name, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = name;
    b.addEventListener('click', () => { shopTab = i; shopTry = null; $('shopmsg').textContent = ''; buildShopRows(); refreshShop(); });
    return b;
  }));
  buildShopRows(); refreshShop();
  $('shop').classList.remove('hidden');
}
function buildShopRows() {   // one button per article of the current tab; rebuilt only when the tab changes, so the focused row survives a pick
  const list = shopTab === PIENSO_TAB ? [PIENSO_ITEM] : SHOP[shopTab].items;
  const key = shopTab === PIENSO_TAB ? 'pienso' : SHOP[shopTab].key;
  shopRows = list.map((it) => {
    const row = document.createElement('button'); row.type = 'button'; row.className = 'shopitem';
    const sw = document.createElement('i'); sw.className = 'swatch'; sw.style.background = '#' + it.color.toString(16).padStart(6, '0');
    const name = document.createElement('span'); name.textContent = it.name;
    const st = document.createElement('em');
    row.append(sw, name, st);
    row.addEventListener('click', () => shopPick(key, it));
    return { it, row, st };
  });
  $('shopitems').replaceChildren(...shopRows.map(r => r.row));
  if (shopTab === PIENSO_TAB) shopTry = { key: 'pienso', it: PIENSO_ITEM };
}
function refreshShop() {
  const p = S.p, go = $('shopgo');
  $('shopcoins').textContent = p.coins;
  $('shoptabs').childNodes.forEach((b, i) => b.classList.toggle('on', i === shopTab));
  if (shopTab === PIENSO_TAB) {
    const r = shopRows[0], full = p.pienso >= PIENSO_MAX, falta = PIENSO_ITEM.price - p.coins;
    if (r) { r.st.textContent = String(PIENSO_ITEM.price); r.row.classList.remove('worn', 'locked'); r.row.classList.add('sel'); }
    $('shopmsg').textContent = full ? `Ya llevás el máximo (${PIENSO_MAX}).` : `Comida para bichos: ${PIENSO_ITEM.price} monedas. Tenés ${p.pienso}.`;
    go.textContent = full ? `Lleno (${PIENSO_MAX})` : falta > 0 ? 'Te faltan ' + falta : 'Comprar ' + PIENSO_ITEM.price;
    go.disabled = full || falta > 0;
    return;
  }
  const cat = SHOP[shopTab];
  for (const r of shopRows) {
    const worn = p.wear[cat.key] === r.it.id, own = r.it.free || p.owned.includes(r.it.id), locked = isShopLocked(r.it);
    r.st.textContent = worn ? 'En uso' : own ? 'Tuyo' : locked ? '🔒' : priceOf(r.it) ? String(priceOf(r.it)) : 'Gratis';
    r.row.classList.toggle('worn', worn);
    r.row.classList.toggle('locked', locked);
    r.row.classList.toggle('sel', !!shopTry && shopTry.it === r.it);
  }
  const t = shopTry && shopTry.it, locked = t && isShopLocked(t), own = t && (t.free || p.owned.includes(t.id)), worn = t && p.wear[shopTry.key] === t.id, falta = t ? priceOf(t) - p.coins : 0;
  go.textContent = !t ? 'Elegí un artículo' : locked ? 'Bloqueado' : worn ? 'En uso' : (own || !priceOf(t)) ? 'Usar' : falta > 0 ? 'Te faltan ' + falta : 'Comprar ' + priceOf(t);
  go.disabled = !t || locked || worn || (!own && falta > 0);
  if (locked) $('shopmsg').textContent = t.region ? 'Hacete amigo ' + t.region + ' para tenerlo.' : 'Vencé ' + t.jefe + ' para tenerlo.';
}
function shopPick(key, it) {   // try it on: only the preview changes, nothing is spent and nothing is saved
  shopTry = { key, it };
  if (key !== 'pienso') dressOutfit(shopHero, { ...S.p.wear, [key]: it.id });
  sfx.blip(); $('shopmsg').textContent = '';
  refreshShop();
}
function shopConfirm() {   // the only place that spends, dresses Pip and saves
  const p = S.p, t = shopTry && shopTry.it;
  if (!t) return;
  if (shopTry.key === 'pienso') {
    if (p.pienso >= PIENSO_MAX || p.coins < PIENSO_ITEM.price) return;
    p.coins -= PIENSO_ITEM.price; p.pienso += 1; sfx.coin(); updateHUD(); saveGame(); refreshShop();
    return;
  }
  if (isShopLocked(t)) return;
  const own = t.free || p.owned.includes(t.id);
  if (!own) {
    const pr = priceOf(t);
    if (pr > 0) { if (p.coins < pr) return; p.coins -= pr; sfx.coin(); $('shopmsg').textContent = '¡Compraste ' + t.name.toLowerCase() + '!'; }
    else { sfx.blip(); $('shopmsg').textContent = ''; }
    p.owned.push(t.id);
  } else { sfx.blip(); $('shopmsg').textContent = ''; }
  p.wear[shopTry.key] = t.id; applyOutfit(); saveGame();
  refreshShop();
}
function closeShop() { if (S.mode !== 'shop') return; shopTry = null; $('shop').classList.add('hidden'); S.mode = 'play'; pressed.clear(); }

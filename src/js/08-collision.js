// ---- collision: entities are axis-aligned boxes on the tile grid ----
const solidTile = (x, z) => x < 0 || z < 0 || x >= GW || z >= GH || S.solid[z * GW + x] === 1;
// Solids that already overlapped the entity before the move are ignored, so nothing gets stuck inside a wall.
function moveEnt(e, dx, dz) {
  if (dx) {
    const ox = e.x; e.x += dx;
    for (let z = Math.floor(e.z - e.r); z <= Math.floor(e.z + e.r); z++) for (let x = Math.floor(e.x - e.r); x <= Math.floor(e.x + e.r); x++)
      if (solidTile(x, z) && !(Math.abs(ox - x - 0.5) < e.r + 0.5 && Math.abs(e.z - z - 0.5) < e.r + 0.5))
        e.x = dx > 0 ? Math.min(e.x, x - e.r - EPS) : Math.max(e.x, x + 1 + e.r + EPS);
    for (const s of S.solids)
      if (s !== e && Math.abs(e.x - s.x) < e.r + s.hx && Math.abs(e.z - s.z) < e.r + s.hz && !(Math.abs(ox - s.x) < e.r + s.hx && Math.abs(e.z - s.z) < e.r + s.hz))
        e.x = dx > 0 ? Math.min(e.x, s.x - s.hx - e.r - EPS) : Math.max(e.x, s.x + s.hx + e.r + EPS);
  }
  if (dz) {
    const oz = e.z; e.z += dz;
    for (let z = Math.floor(e.z - e.r); z <= Math.floor(e.z + e.r); z++) for (let x = Math.floor(e.x - e.r); x <= Math.floor(e.x + e.r); x++)
      if (solidTile(x, z) && !(Math.abs(e.x - x - 0.5) < e.r + 0.5 && Math.abs(oz - z - 0.5) < e.r + 0.5))
        e.z = dz > 0 ? Math.min(e.z, z - e.r - EPS) : Math.max(e.z, z + 1 + e.r + EPS);
    for (const s of S.solids)
      if (s !== e && Math.abs(e.x - s.x) < e.r + s.hx && Math.abs(e.z - s.z) < e.r + s.hz && !(Math.abs(e.x - s.x) < e.r + s.hx && Math.abs(oz - s.z) < e.r + s.hz))
        e.z = dz > 0 ? Math.min(e.z, s.z - s.hz - e.r - EPS) : Math.max(e.z, s.z + s.hz + e.r + EPS);
  }
}

function freeAt(x, z, r) {
  for (let tz = Math.floor(z - r); tz <= Math.floor(z + r); tz++) for (let tx = Math.floor(x - r); tx <= Math.floor(x + r); tx++) if (solidTile(tx, tz)) return false;
  for (const s of S.solids) if (Math.abs(x - s.x) < r + s.hx && Math.abs(z - s.z) < r + s.hz) return false;
  return true;
}


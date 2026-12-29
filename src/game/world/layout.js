import { SITES } from '../../data/sites.js'
// Deterministic procedural placement of ordinary (non-landmark) buildings, trees and lamps.
import { ROADS, ROAD_HALF, PAVE, RIVER, BOUNDS, onRoad } from '../../data/map.js'
import { districtAt } from '../../data/districts.js'
import { PLAYABLE } from '../../data/metro.js'

let seed = 7
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

// Areas kept clear for landmarks: [minX, maxX, minZ, maxZ]
export const RESERVED = [
  [-565, -459, -135, 80], // Imambara complex
  [-441, -385, 20, 75], // clock tower square
  [-222, -108, 238, 330], // Charbagh station
  [-400, -285, 408, 475], // bus terminal
  [315, 450, 15, 110], // Ambedkar memorial
  [310, 448, -148, -12], // park
  [315, 448, -218, -172], // riverfront
  [-75, 75, -440, -352], // university
  [125, 285, -440, -352], // IET
  [-222, -110, 408, 420], [-440, -238, 385, 390],
  [-216, -114, -146, -14], // Residency
  [116, 284, -146, -14], // zoo
  [116, 284, 244, 386], // mall
  [316, 444, 244, 386], // stadium
]
const hit = (x, z, hw, hd) => RESERVED.some(([a, b, c, d]) => x + hw > a && x - hw < b && z + hd > c && z - hd < d)

export const COLORS = {
  ganj: ['#e8d3b0', '#efe1c6', '#d9a58a', '#e3c49c', '#f0e6d2'],
  bazaar: ['#c98f6b', '#b9a28a', '#d6b37a', '#8fa3a0', '#c77f72', '#d8cbb2'],
  old: ['#c9a678', '#b88a62', '#d8bd93', '#a98468', '#cdb294'],
  station: ['#c9785c', '#d9b99a', '#b7a996'],
  transit: ['#c2bfb7', '#d2b48c', '#9fb0bd', '#c99b7a'],
  modern: ['#cfd8de', '#9fb6c6', '#e6e3dc', '#b8c4c9'],
  campus: ['#c76f55', '#e2d4bd', '#d8a48a'],
}

export const BUILDINGS = []
export const TREES = []
export const LAMPS = []

const occupied = []
const overlaps = (x, z, hw, hd) => occupied.some((o) => Math.abs(o.x - x) < o.hw + hw && Math.abs(o.z - z) < o.hd + hd)

for (const r of ROADS) {
  for (const side of [-1, 1]) {
    let t = r.a + 12
    while (t < r.b - 8) {
      const along = 9 + rnd() * 6
      const depth = 10 + rnd() * 5
      const set = ROAD_HALF + PAVE + 2.5 + depth / 2
      const cx = r.axis === 'x' ? t + along / 2 : r.c + side * set
      const cz = r.axis === 'x' ? r.c + side * set : t + along / 2
      t += along + 0.6 + (rnd() < 0.08 ? 10 : 0)
      const hw = (r.axis === 'x' ? along : depth) / 2
      const hd = (r.axis === 'x' ? depth : along) / 2
      const d = districtAt(cx, cz)
      if (hit(cx, cz, hw, hd) || overlaps(cx, cz, hw, hd)) continue
      if (Math.abs(cz - RIVER.z) < RIVER.half + hd + 16) continue
      if (cx < BOUNDS.minX + 10 || cx > BOUNDS.maxX - 10) continue
      if ([[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd], [0, 0]].some(([dx, dz]) => onRoad(cx + dx, cz + dz, PAVE))) continue
      if (cx < -385 && cz > 418) continue // airport
      if (SITES.some((s) => Math.abs(cx - s.x) < s.w / 2 + 8 && Math.abs(cz - s.z) < s.d / 2 + 8)) continue
      if (PLAYABLE.some((p) => Math.abs(p.door[0] - cx) < hw + 6 && Math.abs(p.door[1] - cz) < hd + 6)) continue
      if (!d && rnd() < 0.55) { TREES.push([cx, cz, 1 + rnd() * 0.5]); continue }
      const style = d?.style || 'bazaar'
      const floors = style === 'modern' ? 3 + Math.floor(rnd() * 6) : style === 'ganj' ? 3 : style === 'campus' ? 2 + Math.floor(rnd() * 2) : 2 + Math.floor(rnd() * 3)
      const palette = COLORS[style]
      occupied.push({ x: cx, z: cz, hw: hw - 0.3, hd: hd - 0.3 })
      // face = direction from building towards its road
      BUILDINGS.push({ x: cx, z: cz, w: hw * 2, d: hd * 2, floors, h: floors * 3.6, style, district: d?.id || 'between', color: palette[Math.floor(rnd() * palette.length)], face: r.axis === 'x' ? [0, -side] : [-side, 0], along })
    }
  }
  // street trees and lamps on the pavements
  for (let t = r.a + 18; t < r.b - 10; t += 26) {
    for (const side of [-1, 1]) {
      const off = r.c + side * (ROAD_HALF + 1)
      const x = r.axis === 'x' ? t : off
      const z = r.axis === 'x' ? off : t
      if (ROADS.some((o) => o !== r && o.axis !== r.axis && Math.abs(t - o.c) < 14)) continue
      if (side === 1) LAMPS.push([x, z, Math.atan2(r.axis === 'x' ? 0 : -side, r.axis === 'x' ? -side : 0)])
      else if (rnd() < 0.75 && Math.abs(z - RIVER.z) > RIVER.half + 3) TREES.push([x, z, 0.7 + rnd() * 0.3])
    }
  }
}
for (let i = 0; i < 90; i++) {
  const x = 318 + rnd() * 128, z = -145 + rnd() * 130
  if (Math.hypot(x - 380, z + 75) > 34) TREES.push([x, z, 0.9 + rnd() * 0.8])
}

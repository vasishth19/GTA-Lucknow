import { nearestRoadPoint, ROADS, ROAD_HALF, RIVER } from './map.js'
// A clear plot beside the nearest road, turned to face it.
function plot(id, x, z, w, d) {
  const p = nearestRoadPoint(x, z), alongX = p.road.axis === 'x'
  const make = (side) => {
    const off = p.road.c + side * (ROAD_HALF + 6 + d / 2)
    return { id, x: alongX ? p.x : off, z: alongX ? off : p.z, ry: alongX ? (side < 0 ? 0 : Math.PI) : (side < 0 ? Math.PI / 2 : -Math.PI / 2), w: alongX ? w : d, d: alongX ? d : w }
  }
  const clear = (s) => Math.abs(s.z - RIVER.z) > RIVER.half + s.d / 2 && !ROADS.some((r) => {
    const [a, ha, c, hc] = r.axis === 'x' ? [s.x, s.w / 2, s.z, s.d / 2] : [s.z, s.d / 2, s.x, s.w / 2]
    return a + ha > r.a && a - ha < r.b && Math.abs(c - r.c) < hc + ROAD_HALF
  })
  // slide along the road until one side has room
  for (const shift of [0, 20, -20, 40, -40, 60, -60, 90, -90]) {
    const found = [make(-1), make(1)].map((s) => (alongX ? { ...s, x: s.x + shift } : { ...s, z: s.z + shift })).find(clear)
    if (found) return found
  }
}
export const SITES = [plot('phoenix', 455, 370, 50, 20), plot('mankameshwar', -130, -250, 16, 12), plot('chandrika', -540, -440, 16, 12)].filter(Boolean)

// Compressed, stylised Lucknow. 1 unit = 1 metre in-game. North is -z, east is +x.
// Relative positions follow the real city; distances are deliberately much shorter.
export const BOUNDS = { minX: -570, maxX: 570, minZ: -480, maxZ: 480 }
export const ROAD_HALF = 8 // carriageway half width
export const PAVE = 4 // pavement width

export const ROADS = [
  { name: 'University Road', axis: 'x', c: -340, a: -230, b: 460 },
  { name: 'Riverside Road', axis: 'x', c: -160, a: -450, b: 460 },
  { name: 'Mahatma Gandhi Marg', axis: 'x', c: 0, a: -450, b: 460 },
  { name: 'Aminabad Road', axis: 'x', c: 120, a: -450, b: 460 },
  { name: 'Station Road', axis: 'x', c: 230, a: -450, b: 460 },
  { name: 'Kanpur Road · Shaheed Path', axis: 'x', c: 400, a: -450, b: 460 },
  { name: 'Husainabad Road', axis: 'z', c: -450, a: -160, b: 400 },
  { name: 'Chowk Road', axis: 'z', c: -230, a: -340, b: 400 },
  { name: 'Vidhan Sabha Marg', axis: 'z', c: -100, a: -440, b: 400 },
  { name: 'Ashok Marg', axis: 'z', c: 100, a: -440, b: 400 },
  { name: 'Gomti Nagar Link', axis: 'z', c: 300, a: -340, b: 400 },
  { name: 'Lohia Path', axis: 'z', c: 460, a: -340, b: 400 },
]

export const RIVER = { z: -250, half: 30 }
export const BRIDGES = ROADS.filter((r) => r.axis === 'z' && r.a < RIVER.z - RIVER.half && r.b > RIVER.z + RIVER.half).map((r) => r.c)

// Intersections of the road grid, used by traffic, signals and rules.
export const NODES = []
for (const h of ROADS.filter((r) => r.axis === 'x'))
  for (const v of ROADS.filter((r) => r.axis === 'z'))
    if (v.c >= h.a && v.c <= h.b && h.c >= v.a && h.c <= v.b)
      NODES.push({ id: NODES.length, x: v.c, z: h.c, links: [] })

for (const r of ROADS) {
  const k = r.axis === 'x' ? 'z' : 'x'
  const along = r.axis
  const list = NODES.filter((n) => n[k] === r.c && n[along] >= r.a && n[along] <= r.b)
  // dead ends become nodes too, so traffic can turn around there
  for (const end of [r.a, r.b])
    if (!list.some((n) => n[along] === end)) {
      const n = { id: NODES.length, x: along === 'x' ? end : r.c, z: along === 'z' ? end : r.c, links: [] }
      NODES.push(n)
      list.push(n)
    }
  list.sort((p, q) => p[along] - q[along])
  for (let i = 0; i < list.length - 1; i++) {
    list[i].links.push(list[i + 1].id)
    list[i + 1].links.push(list[i].id)
  }
}

export const isSignal = (n) => n.links.length >= 3

// Signal cycle: east-west green, amber, north-south green, amber.
export function signalState(t, axis) {
  const p = t % 24
  const ew = p < 10 ? 'green' : p < 12 ? 'amber' : 'red'
  const ns = p < 12 ? 'red' : p < 22 ? 'green' : 'amber'
  return axis === 'x' ? ew : ns
}

export function onRoad(x, z, margin = 0) {
  return ROADS.some((r) => {
    const along = r.axis === 'x' ? x : z
    const across = r.axis === 'x' ? z : x
    return along >= r.a - margin && along <= r.b + margin && Math.abs(across - r.c) <= ROAD_HALF + margin
  })
}

export function nearestRoadPoint(x, z) {
  let best = null
  for (const r of ROADS) {
    const along = Math.max(r.a + 6, Math.min(r.b - 6, r.axis === 'x' ? x : z))
    const p = r.axis === 'x' ? { x: along, z: r.c - 4 } : { x: r.c + 4, z: along }
    const d = Math.hypot(p.x - x, p.z - z)
    if (!best || d < best.d) best = { ...p, d, yaw: r.axis === 'x' ? -Math.PI / 2 : 0, road: r }
  }
  return best
}

// Shortest path along the road network (Dijkstra), used for the GPS line.
import { NODES, ROADS } from './map.js'

function snap(x, z) {
  let best = null
  for (const n of NODES) for (const id of n.links) {
    if (id < n.id) continue
    const m = NODES[id]
    const dx = m.x - n.x, dz = m.z - n.z
    const t = Math.max(0, Math.min(1, ((x - n.x) * dx + (z - n.z) * dz) / (dx * dx + dz * dz)))
    const p = { x: n.x + dx * t, z: n.z + dz * t }
    const d = Math.hypot(p.x - x, p.z - z)
    if (!best || d < best.d) best = { d, p, a: n.id, b: id }
  }
  return best
}
const len = (p, q) => Math.hypot(p.x - q.x, p.z - q.z)

export function findRoute(from, to) {
  if (!ROADS.length) return []
  const s = snap(from[0], from[1]), e = snap(to[0], to[1])
  if ((s.a === e.a && s.b === e.b) || len(s.p, e.p) < 2) return [from, [s.p.x, s.p.z], [e.p.x, e.p.z], to]
  const dist = new Array(NODES.length).fill(Infinity), prev = new Array(NODES.length).fill(-1), seen = new Set()
  dist[s.a] = len(s.p, NODES[s.a]); dist[s.b] = len(s.p, NODES[s.b])
  while (seen.size < NODES.length) {
    let u = -1
    for (let i = 0; i < NODES.length; i++) if (!seen.has(i) && (u < 0 || dist[i] < dist[u])) u = i
    if (dist[u] === Infinity) break
    seen.add(u)
    for (const v of NODES[u].links) {
      const d = dist[u] + len(NODES[u], NODES[v])
      if (d < dist[v]) { dist[v] = d; prev[v] = u }
    }
  }
  let end = dist[e.a] + len(NODES[e.a], e.p) < dist[e.b] + len(NODES[e.b], e.p) ? e.a : e.b
  const path = [[e.p.x, e.p.z], to]
  while (end >= 0) { path.unshift([NODES[end].x, NODES[end].z]); end = prev[end] }
  path.unshift(from, [s.p.x, s.p.z])
  // drop a first/last hop that doubles back on itself
  for (const i of [1, path.length - 3]) {
    const a = path[i - 1], b = path[i], c = path[i + 1]
    if (a && b && c && (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]) < 0 && Math.abs((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])) < 1) path.splice(i, 1)
  }
  return path
}

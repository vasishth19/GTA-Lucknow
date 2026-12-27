import { useEffect, useRef } from 'react'
import { ROADS, RIVER, BOUNDS, ROAD_HALF } from '../data/map.js'
import { LANDMARKS } from '../data/landmarks.js'
import { DISTRICTS } from '../data/districts.js'
import { PLAYABLE } from '../data/metro.js'
import { targets, gps } from '../game/missions/MissionMarker.jsx'
import { COINS } from '../data/progress.js'
import { useGame } from '../store/gameStore.js'
import { live } from '../game/live.js'

function draw(g, W, H, full) {
  const p = live.player, st = useGame.getState()
  const scale = full ? Math.min(W / (BOUNDS.maxX - BOUNDS.minX), H / (BOUNDS.maxZ - BOUNDS.minZ)) : 1.1
  const cx = full ? 0 : p.x, cz = full ? 0 : p.z
  const X = (x) => W / 2 + (x - cx) * scale, Z = (z) => H / 2 + (z - cz) * scale
  g.fillStyle = '#1b2029'; g.fillRect(0, 0, W, H)
  g.fillStyle = '#1f5568'; g.fillRect(X(BOUNDS.minX), Z(RIVER.z - RIVER.half), (BOUNDS.maxX - BOUNDS.minX) * scale, RIVER.half * 2 * scale)
  g.strokeStyle = '#8b93a3'; g.lineWidth = Math.max(2.5, ROAD_HALF * 2 * scale * 0.8)
  for (const r of ROADS) {
    g.beginPath()
    if (r.axis === 'x') { g.moveTo(X(r.a), Z(r.c)); g.lineTo(X(r.b), Z(r.c)) }
    else { g.moveTo(X(r.c), Z(r.a)); g.lineTo(X(r.c), Z(r.b)) }
    g.stroke()
  }
  const dot = (x, z, color, r) => { g.fillStyle = color; g.beginPath(); g.arc(X(x), Z(z), r, 0, 7); g.fill() }
  for (const s of PLAYABLE) { dot(s.door[0], s.door[1], '#e0414d', full ? 5 : 6); g.fillStyle = '#fff'; g.font = 'bold 8px sans-serif'; g.textAlign = 'center'; g.fillText('M', X(s.door[0]), Z(s.door[1]) + 3) }
  for (const l of LANDMARKS) dot(l.pos[0], l.pos[1], '#d9a86a', full ? 4 : 4)
  if (full) {
    g.textAlign = 'center'
    g.font = '11px sans-serif'; g.fillStyle = '#e7d7ba'
    for (const l of LANDMARKS) if (!['ganj', 'aminabad'].includes(l.id)) g.fillText(l.name, X(l.pos[0]), Z(l.pos[1]) - 7)
    g.font = 'bold 15px sans-serif'; g.fillStyle = '#ffffff'
    for (const d of DISTRICTS) g.fillText(d.name.toUpperCase(), X(d.x), Z(d.z) + 24)
  }
  if (gps.path.length > 1) {
    g.strokeStyle = '#37d6ff'; g.lineWidth = full ? 3 : 4; g.lineJoin = 'round'
    g.beginPath()
    gps.path.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))))
    g.stroke()
  }
  if (!full) COINS.forEach(([x, z], i) => { if (!st.coins.includes(i) && Math.hypot(x - p.x, z - p.z) < 70) dot(x, z, '#ffcb3d', 3) })
  const list = targets(st).map((t) => t.pos)
  for (const t of st.waypoint ? [...list, st.waypoint] : list) {
    let x = X(t[0]), y = Z(t[1])
    if (!full) { // pin off-screen goals to the rim
      const dx = x - W / 2, dy = y - H / 2, d = Math.hypot(dx, dy), max = W / 2 - 9
      if (d > max) { x = W / 2 + (dx / d) * max; y = H / 2 + (dy / d) * max }
    }
    g.fillStyle = t === st.waypoint ? '#37d6ff' : '#ffd23f'; g.strokeStyle = '#000'; g.lineWidth = 2
    g.beginPath(); g.arc(x, y, 6.5, 0, 7); g.fill(); g.stroke()
  }
  if (p.x < 1500) {
    g.save(); g.translate(X(p.x), Z(p.z)); g.rotate(Math.PI - p.yaw)
    g.fillStyle = '#3df08a'; g.strokeStyle = '#000'; g.lineWidth = 1.5
    g.beginPath(); g.moveTo(0, -10); g.lineTo(7, 8); g.lineTo(0, 4); g.lineTo(-7, 8); g.closePath(); g.fill(); g.stroke()
    g.restore()
  }
  return { X, scale }
}

export default function MiniMap({ full }) {
  const ref = useRef()
  useEffect(() => {
    const c = ref.current
    let id
    const loop = () => { draw(c.getContext('2d'), c.width, c.height, full); id = setTimeout(loop, full ? 200 : 60) }
    loop()
    return () => clearTimeout(id)
  }, [full])
  const click = (e) => {
    const r = ref.current.getBoundingClientRect()
    const scale = Math.min(r.width / (BOUNDS.maxX - BOUNDS.minX), r.height / (BOUNDS.maxZ - BOUNDS.minZ))
    useGame.getState().set({ waypoint: [(e.clientX - r.left - r.width / 2) / scale, (e.clientY - r.top - r.height / 2) / scale], panel: null })
  }
  return full
    ? <canvas ref={ref} width={1000} height={844} className="fullmap" onClick={click} />
    : <canvas ref={ref} width={200} height={200} className="minimap" />
}

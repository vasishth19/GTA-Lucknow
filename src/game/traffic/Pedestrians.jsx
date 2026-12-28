// A pooled crowd. Each district has its own mix of roles; size changes with time and weather.
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import Character from '../player/Character.jsx'
import VehicleMesh from '../vehicles/VehicleMesh.jsx'
import { Kit, vmat } from '../world/shapes.js'
import { ROADS, ROAD_HALF, onRoad } from '../../data/map.js'
import { BUILDINGS } from '../world/layout.js'
import { districtAt } from '../../data/districts.js'
import { ROLE_LINES, DISTRICT_LINES, TIME_LINES, period } from '../../data/dialogue.js'
import { live } from '../live.js'
import { useGame } from '../../store/gameStore.js'
import { speak, drum } from '../audio/audio.js'

export const NPC_COUNT = 56
const MIXES = {
  hazratganj: ['local', 'office', 'student', 'shop', 'tourist', 'vendor', 'local', 'police', 'delivery'],
  charbagh: ['passenger', 'passenger', 'auto', 'passenger', 'vendor', 'erickshaw', 'police', 'conductor', 'local'],
  alambagh: ['passenger', 'conductor', 'auto', 'passenger', 'erickshaw', 'vendor', 'office', 'local'],
  aminabad: ['shop', 'local', 'vendor', 'local', 'shop', 'tourist', 'delivery', 'erickshaw'],
  oldcity: ['tourist', 'vendor', 'local', 'shop', 'tourist', 'local', 'student'],
  university: ['student', 'student', 'student', 'vendor', 'student', 'local', 'delivery'],
  gomti: ['office', 'local', 'student', 'tourist', 'delivery', 'local'],
  between: ['local', 'office', 'local', 'delivery'],
  kaiserbagh: ['tourist', 'local', 'tourist', 'student', 'vendor'],
  narhi: ['local', 'vendor', 'tourist', 'student', 'local', 'shop'],
  ekana: ['student', 'local', 'office', 'tourist', 'vendor', 'delivery', 'police'],
}
const LOOK = { local: [1, 3, 4, 7], office: [1, 3], student: [2, 2, 3], shop: [8], vendor: [4, 8], police: [5], auto: [6], erickshaw: [6], passenger: [1, 3, 4, 7, 2], tourist: [3, 2, 7], conductor: [6], delivery: [9], player_cricket: [2, 1] }
const STILL = { shop: 'chat', vendor: 'serve', auto: 'wave', erickshaw: 'wave', conductor: 'wave', police: 'idle', tourist: 'photo', passenger: 'idle', student: 'chat', player_cricket: 'bat' }

export const crowdAt = (h, weather) => (h >= 17 && h < 22 ? 1 : h >= 8 && h < 17 ? 0.8 : h >= 6 && h < 8 ? 0.45 : h >= 22 && h < 24 ? 0.3 : 0.12) * (weather === 'rain' ? 0.6 : 1)

const pick = (a) => a[Math.floor(Math.random() * a.length)]
const blocked = (x, z) => BUILDINGS.some((b) => Math.abs(b.x - x) < b.w / 2 + 0.4 && Math.abs(b.z - z) < b.d / 2 + 0.4)
const open = [ // plazas where groups gather: [x, z, radius]
  [-165, 252, 34], [-343, 417, 30], [-475, 45, 8], [-420, 62, 12], [385, 108, 20], [385, -196, 24], [200, -25, 14], [-175, -25, 14], [200, 250, 26], [380, 250, 26], [0, -362, 18], [200, -362, 18], [-495, -90, 14],
]

function spawn(n, c) {
  for (let t = 0; t < 14; t++) {
    let x, z, axis = 'x', road = false
    const plaza = open.filter((o) => Math.hypot(o[0] - c.x, o[1] - c.z) < 90)
    if (plaza.length && Math.random() < 0.45) {
      const o = pick(plaza)
      x = o[0] + (Math.random() - 0.5) * o[2] * 2
      z = o[1] + (Math.random() - 0.5) * 9
    } else {
      const r = pick(ROADS)
      const side = Math.random() < 0.5 ? -1 : 1
      const along = (r.axis === 'x' ? c.x : c.z) + (Math.random() - 0.5) * 130
      if (along < r.a || along > r.b) continue
      const off = r.c + side * (ROAD_HALF + 1.6 + Math.random() * 2)
      x = r.axis === 'x' ? along : off
      z = r.axis === 'x' ? off : along
      axis = r.axis; road = true
    }
    const d = Math.hypot(x - c.x, z - c.z)
    if (d > 85 || d < 4 || blocked(x, z) || (road && onRoad(x, z))) continue
    const district = districtAt(x, z)?.id || 'between'
    const role = pick(MIXES[district])
    const walker = Math.random() < 0.55 && !['shop', 'vendor', 'auto', 'police', 'conductor'].includes(role)
    Object.assign(n, { x, z, role, district, look: pick(LOOK[role]), walker, axis, dir: Math.random() < 0.5 ? -1 : 1, speed: 0.8 + Math.random() * 0.9, yaw: Math.random() * 6.28, cross: 0, on: true, say: null })
    return
  }
  n.on = false
}

export default function Pedestrians() {
  const npcs = useMemo(() => Array.from({ length: NPC_COUNT }, (_, i) => ({ i, look: [1, 2, 3, 4, 6, 7, 8][i % 7], role: 'local', on: false, x: 0, z: 0, yaw: 0, phase: Math.random() * 9, say: null })), [])
  const groups = useRef([]), anims = useRef([]), bubble = useRef(), bubbleText = useRef(), chatter = useRef(4)
  const cart = useMemo(() => new Kit().box(1.6, 0.7, 0.9, '#2f6d8c', 0, 0.85, 0).box(1.8, 0.08, 1.1, '#d9d2c2', 0, 1.24, 0).cyl(0.35, 0.35, 0.1, '#222', -0.6, 0.35, 0.5, 10, Math.PI / 2).cyl(0.35, 0.35, 0.1, '#222', 0.6, 0.35, 0.5, 10, Math.PI / 2).cyl(0.03, 0.03, 1.4, '#999', -0.75, 1.9, 0).cyl(0.03, 0.03, 1.4, '#999', 0.75, 1.9, 0).cone(1.35, 0.5, '#c23b2e', 0, 2.8, 0, 8).cyl(0.28, 0.2, 0.25, '#b8b8b8', -0.4, 1.4, 0).sphere(0.1, '#c98a2e', 0.2, 1.36, 0.1, 6).sphere(0.1, '#c98a2e', 0.45, 1.36, -0.1, 6).build(), [])
  const carts = useRef([])
  const extra = useRef([])

  useFrame((_, dt) => {
    const g = useGame.getState()
    live.npcs = npcs
    const c = g.screen === 'menu' ? { x: -450, z: -10 } : live.player
    const active = Math.round(NPC_COUNT * crowdAt(g.hour, g.weather))
    const t = live.clock
    for (const n of npcs) {
      const grp = groups.current[n.i]
      if (!grp) continue
      if (n.i >= active) { if (!n.on || Math.hypot(n.x - c.x, n.z - c.z) > 45) n.on = false }
      else if (!n.on || Math.hypot(n.x - c.x, n.z - c.z) > 100) {
        const before = n.look
        spawn(n, c)
        // appearance is fixed per pool slot; use the slot's look so no re-render is needed
        n.look = before
        const fixed = { 1: 'office', 2: 'student', 3: 'local', 4: 'local', 6: 'auto', 7: 'tourist', 8: 'vendor' }
        if (n.on && !LOOK[n.role].includes(n.look)) n.role = fixed[n.look]
      }
      grp.visible = n.on
      if (carts.current[n.i]) carts.current[n.i].visible = n.on && n.role === 'vendor'
      if (!n.on) continue
      let state = STILL[n.role] || 'chat'
      const down = n.down > t
      if (down) state = 'idle'
      else if (n.angry > t) {
        n.yaw = Math.atan2(live.player.x - n.x, live.player.z - n.z)
        state = Math.sin(t * 10) > 0 ? 'punch' : 'punch2'
      } else if (n.walker && !g.paused) {
        state = 'walk'
        if (n.cross) { // crossing the road
          const nx = n.x + (n.axis === 'z' ? n.cross * dt * 1.6 : 0), nz = n.z + (n.axis === 'x' ? n.cross * dt * 1.6 : 0)
          n.x = nx; n.z = nz
          n.yaw = n.axis === 'x' ? (n.cross > 0 ? 0 : Math.PI) : (n.cross > 0 ? Math.PI / 2 : -Math.PI / 2)
          if ((n.left -= dt * 1.6) <= 0) n.cross = 0
        } else {
          const nx = n.x + (n.axis === 'x' ? n.dir * n.speed * dt : 0), nz = n.z + (n.axis === 'z' ? n.dir * n.speed * dt : 0)
          if (blocked(nx, nz) || (onRoad(nx + (n.axis === 'x' ? n.dir : 0), nz + (n.axis === 'z' ? n.dir : 0)) && !onRoad(n.x, n.z))) n.dir *= -1
          else { n.x = nx; n.z = nz }
          n.yaw = n.axis === 'x' ? (n.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (n.dir > 0 ? 0 : Math.PI)
          if (Math.random() < dt * 0.025) {
            const road = ROADS.find((r) => r.axis === n.axis && Math.abs((r.axis === 'x' ? n.z : n.x) - r.c) < ROAD_HALF + 5)
            if (road) { n.cross = Math.sign(road.c - (road.axis === 'x' ? n.z : n.x)); n.left = 2 * Math.abs(road.c - (road.axis === 'x' ? n.z : n.x)) }
          }
        }
      }
      // step away from a fast vehicle (nobody is run over)
      const dx = n.x - live.player.x, dz = n.z - live.player.z, dist = Math.hypot(dx, dz)
      if (live.vehicle && dist < 4.5 && Math.abs(live.speed) > 6) {
        n.x += (dx / dist) * dt * 9; n.z += (dz / dist) * dt * 9
        state = 'run'
        if (!n.say) n.say = { text: 'Arre! Dekh ke chalao, bhaiya!', until: t + 2 }
      } else if (dist < 3.5 && !n.walker) n.yaw = Math.atan2(-dx, -dz)
      grp.position.set(n.x, 0.1, n.z)
      grp.rotation.set(down ? -1.5 : 0, n.yaw, 0, 'YXZ')
      if (dist < 70) anims.current[n.i]?.pose(state, t * (0.9 + (n.i % 5) * 0.06) + n.phase, dt)
      if (n.say && t > n.say.until) n.say = null
    }
    // background chatter: one bubble at a time from someone nearby
    chatter.current -= dt
    if (chatter.current <= 0 && g.screen === 'play' && !g.paused && !g.panel) {
      chatter.current = 1
      const near = npcs.filter((n) => n.on && Math.hypot(n.x - c.x, n.z - c.z) < 6 && !(n.spoke > t - 45))
      if (near.length) {
        const n = pick(near), roll = Math.random()
        n.spoke = t; chatter.current = { quiet: 22, some: 9, all: 3 }[useGame.getState().settings.talk]
        const lines = roll < 0.6 ? ROLE_LINES[n.role] : roll < 0.8 ? DISTRICT_LINES[n.district] || ROLE_LINES.local : TIME_LINES[g.weather === 'rain' ? 'rain' : period(g.hour)]
        n.say = { text: pick(lines), until: t + 3 }
        speak(n.say.text, n.i)
      }
    }
    const talker = npcs.filter((n) => n.on && n.say).sort((a, b) => b.say.until - a.say.until)[0]
    if (bubble.current && bubbleText.current) {
      bubble.current.position.set(talker?.x ?? 0, talker ? 2.35 : -50, talker?.z ?? 0)
      bubbleText.current.textContent = talker?.say.text || ''
      bubbleText.current.style.display = talker && g.screen === 'play' ? 'block' : 'none'
    }
    extra.current.forEach((fn) => fn?.(t, dt, g))
  })

  return (
    <group>
      {npcs.map((n) => (
        <group key={n.i} ref={(r) => (groups.current[n.i] = r)} visible={false}>
          <Character ref={(r) => (anims.current[n.i] = r)} look={n.look} />
          {n.look === 8 && <mesh ref={(r) => (carts.current[n.i] = r)} geometry={cart} material={vmat} position={[0, 0, 0.9]} />}
        </group>
      ))}
      <group ref={bubble}>
        <Html center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}><div ref={bubbleText} className="bubble" /></Html>
      </group>
      <Cricket register={(fn) => (extra.current[0] = fn)} />
      <Baraat register={(fn) => (extra.current[1] = fn)} />
    </group>
  )
}

// Local cricket in the park
function Cricket({ register }) {
  const refs = useRef([]), ball = useRef(), root = useRef()
  const spots = [[380, -83.5, 0], [380, -66.5, Math.PI], [368, -70, 2], [394, -80, -2], [384, -58, 3.1]]
  register((t, dt, g) => {
    root.current.visible = g.hour > 6 && g.hour < 19 && g.weather !== 'rain' && Math.hypot(live.player.x - 380, live.player.z + 75) < 160
    if (!root.current.visible) return
    refs.current.forEach((r, i) => r?.pose(i === 0 ? 'bat' : i === 1 ? 'wave' : 'idle', t + i, dt))
    const k = (t % 2.4) / 2.4
    ball.current.position.set(380 + (k > 0.6 ? (k - 0.6) * 30 : 0), 1 + Math.abs(Math.sin(k * 9)) * 0.8, -67 - Math.min(k, 0.6) * 27 + (k > 0.6 ? (k - 0.6) * 25 : 0))
  })
  return (
    <group ref={root}>
      {spots.map(([x, z, r], i) => <group key={i} position={[x, 0.1, z]} rotation-y={r}><Character ref={(c) => (refs.current[i] = c)} look={[2, 1, 2, 4, 1][i]} /></group>)}
      <mesh ref={ball}><sphereGeometry args={[0.14, 8, 6]} /><meshStandardMaterial color="#b3261e" /></mesh>
    </group>
  )
}

// Wedding procession on Aminabad Road footpath, evenings only
function Baraat({ register }) {
  const root = useRef(), refs = useRef([]), beat = useRef(0)
  register((t, dt, g) => {
    const on = g.hour >= 19 && g.hour < 23 && g.weather !== 'rain'
    root.current.visible = on
    if (!on) return
    root.current.position.x = -300 + ((t * 0.6) % 55)
    refs.current.forEach((r, i) => r?.pose(i % 3 ? 'dance' : 'walk', t + i * 0.7, dt))
    if ((beat.current -= dt) < 0 && !g.paused && Math.hypot(live.player.x - root.current.position.x, live.player.z - 130) < 60) { beat.current = 1; drum() }
  })
  return (
    <group ref={root} position={[-300, 0.1, 130]}>
      {Array.from({ length: 9 }, (_, i) => (
        <group key={i} position={[(i % 3) * 1.6 + (i % 2) * 0.4, 0, Math.floor(i / 3) * 1.2 - 1]} rotation-y={Math.PI / 2}>
          <Character ref={(c) => (refs.current[i] = c)} look={[7, 8, 3, 1, 9, 2, 7, 6, 4][i]} />
        </group>
      ))}
      <group position={[7, 0, 0]} rotation-y={Math.PI / 2}><VehicleMesh driver type="suv" color="#e8e8e6" /></group>
    </group>
  )
}

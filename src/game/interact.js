import { targets } from './missions/MissionMarker.jsx'
import { PLANE, HELI } from './world/Airport.jsx'
import { PLACES, kindOf } from '../data/places.js'
// Decides what "E" would do right now, and does it.
import { live, goTo } from './live.js'
import { useGame } from '../store/gameStore.js'
import { PLAYABLE, metroFare } from '../data/metro.js'
import { TYPES } from './vehicles/models.js'
import { ROLE_LINES, DISTRICT_LINES } from '../data/dialogue.js'
import { HALL, platform } from './metro/Metro.jsx'
import { speak, chime, tone } from './audio/audio.js'

export function currentAction() {
  const g = useGame.getState()
  const p = live.player
  if (g.metro?.phase === 'platform') {
    if (platform.doorsOpen && p.z < HALL.z - 1.5) return { type: 'board', label: `Board train to ${g.metro.dest}` }
    if (p.z > HALL.z + 6) return { type: 'leave', label: `Exit ${g.metro.station} station` }
    return { type: 'none', label: platform.doorsOpen ? 'Walk to the yellow line to board' : `Train arriving in ${platform.secondsToTrain}s — wait at the yellow line` }
  }
  if (live.flying) return { type: 'land', label: live.flying.y < 0.5 && live.flying.v < 8 ? 'Leave the plane' : 'Land and slow down to get out' }
  if (live.vehicle) return { type: 'exit', label: Math.abs(live.speed) > 12 ? 'Slow down to get out' : 'Exit vehicle' }
  const lift = RIDES.find((r) => Math.hypot(r.from[0] - p.x, r.from[2] - p.z) < 4 && Math.abs(r.from[1] - p.y) < 2.5)
  if (lift) return { type: 'ride', ride: lift, label: lift.label }
  if (p.y > 4) for (const s of PLAYABLE) {
    const [x, z] = s.door
    if (Math.abs(p.x - x) > 7.5 || p.z < z - 0.5 || p.z > z + 10.5) continue
    for (const [dx, dz, isLift] of [[5.5, 6, false], [-5.5, 2, true]])
      if (Math.hypot(x + dx - p.x, z + dz - p.z) < 3) return { type: 'ride', label: `${isLift ? 'Lift' : 'Escalator'} down`, ride: { from: [x + dx, 7, z + dz], to: [x + dx, 1.2, isLift ? z - 1.5 : z - 2], lift: isLift } }
    return { type: 'metro', station: s.name, label: `Go to the ${s.name} platform` }
  }
  for (const s of PLAYABLE) for (const [dx, dz, up, isLift] of [[5.5, -1, 7, false], [-5.5, 2, 2, true]]) {
    const x = s.door[0] + dx, z = s.door[1] + dz
    if (Math.hypot(x - p.x, z - p.z) < 3) return { type: 'up', station: s.name, label: `${isLift ? 'Lift' : 'Escalator'} up to ${s.name} platform`, ride: { from: [x, 1.2, z], to: [x, 7, z + (isLift ? 0 : up)], lift: isLift } }
  }
  if (Math.hypot(p.x - HELI[0], p.z - HELI[1]) < 7) return { type: 'heli', label: 'Fly the helicopter' }
  if (Math.hypot(p.x - PLANE[0], p.z - PLANE[1]) < 9) return { type: 'fly', label: 'Fly the aeroplane' }
  let best = null
  for (const [id, v] of live.vehicles) {
    const t = v.body.translation()
    const d = Math.hypot(t.x - p.x, t.z - p.z) - v.size[2]
    if (d < 1.8 && (!best || d < best.d)) best = { d, type: 'enter', id, label: `Drive ${TYPES[v.type].name}` }
  }
  if (best) return best
  if (p.x > 2000) return Math.hypot(p.x - 2500, p.z - 2514) < 3.5 ? { type: 'mallexit', label: 'Leave the building' } : null
  const car = live.traffic.find((c) => c.z < 1999 && Math.hypot(c.x - p.x, c.z - p.z) - c.len < 2.5)
  if (car) return { type: 'jack', car, label: `Snatch this ${TYPES[car.type].name}` }
  const st = PLAYABLE.find((s) => Math.hypot(s.door[0] - p.x, s.door[1] + 1.5 - p.z) < 4.5)
  if (st) return { type: 'metro', station: st.name, label: `Enter ${st.name} metro station` }
  const mall = PLACES.find((m) => kindOf(m) && (Math.hypot(m.spot[0] - p.x, m.spot[1] - p.z) < 10 || (m.pos && Math.hypot(m.pos[0] - p.x, m.pos[1] - p.z) < (kindOf(m) === 'rail' ? 40 : 48))))
  if (mall) return { type: 'mall', mall, label: `Enter ${mall.name}` }
  let npc = null
  for (const n of live.npcs) {
    if (!n.on) continue
    const d = Math.hypot(n.x - p.x, n.z - p.z)
    if (d < 3 && (!npc || d < npc.d)) npc = { d, n }
  }
  if (npc) return { type: 'talk', npc: npc.n, label: `Talk to ${ROLE_NAMES[npc.n.role] || 'local'}` }
  return null
}

export const ROLE_NAMES = { auto: 'auto driver', erickshaw: 'e-rickshaw driver', shop: 'shopkeeper', vendor: 'food vendor', student: 'student', passenger: 'passenger', police: 'traffic police', office: 'office worker', tourist: 'tourist', local: 'local resident', conductor: 'bus conductor', delivery: 'delivery rider' }

export function interact() {
  const g = useGame.getState()
  if (g.panel === 'talk') return g.set({ panel: null, talk: null })
  if (g.panel || g.paused) return
  const a = currentAction()
  if (!a) return
  if (a.type === 'heli') {
    live.flying = { heli: true, x: HELI[0], y: 0, z: HELI[1], yaw: Math.PI / 2, v: 0 }
    live.camYaw = Math.PI / 2
    g.toast('Space up, Shift down, W/S forward and back, A/D turn', 'mission')
  } else if (a.type === 'fly') {
    live.flying = { x: PLANE[0], y: 0, z: PLANE[1], yaw: Math.PI / 2, v: 0 }
    live.camYaw = Math.PI / 2
    g.toast('W throttle, S brake, A/D turn, Space climb, Shift descend', 'mission')
  } else if (a.type === 'land') {
    const f = live.flying
    if (f.y < 0.5 && f.v < 8) { live.flying = null; goTo(f.x, f.z + 7) }
  } else if (a.type === 'up') {
    live.ride = { ...a.ride, t: 0, done: () => g.set({ panel: 'metro', metro: { station: a.station, phase: 'ticket' } }) }
  } else if (a.type === 'mall') {
    live.mallDoor = a.mall.spot
    g.set({ indoor: kindOf(a.mall), indoorName: a.mall.name })
    goTo(2500, 2511, Math.PI)
    g.toast(`Welcome to ${a.mall.name}. Press B at a counter.`, 'mission')
  } else if (a.type === 'mallexit') {
    goTo(...live.mallDoor)
  } else if (a.type === 'ride') {
    live.ride = { ...a.ride, t: 0 }
  } else if (a.type === 'jack') {
    const c = a.car, id = 'x' + Date.now()
    live.spawn({ id, type: c.type, x: c.x, z: c.z, yaw: c.yaw })
    c.x = 0; c.z = 2000
    live.vehicle = id
    live.speed = 0
    live.camYaw = c.yaw
    speak('Arre meri gaadi! Chor! Chor!', 4, true)
    g.crime(400, 'Gaadi chheenna (carjacking)')
  } else if (a.type === 'enter') {
    live.vehicle = a.id
    live.speed = 0
    const v = live.vehicles.get(a.id)
    const r = v.body.rotation()
    live.camYaw = Math.atan2(2 * (r.w * r.y), 1 - 2 * r.y * r.y)
    tone(140, 0.3, 'sawtooth', 0.08)
  } else if (a.type === 'exit') {
    if (Math.abs(live.speed) <= 12) { live.vehicle = null; live.speed = 0 }
  } else if (a.type === 'metro') {
    g.set({ panel: 'metro', metro: { station: a.station, phase: 'ticket' } })
  } else if (a.type === 'board') {
    g.set({ panel: 'ride', metro: { ...g.metro, phase: 'ride' } })
  } else if (a.type === 'leave') {
    leaveStation(g.metro.station)
  } else if (a.type === 'talk') {
    const n = a.npc
    const lines = [...(ROLE_LINES[n.role] || ROLE_LINES.local), ...(DISTRICT_LINES[n.district] || [])]
    const line = lines[Math.floor(Math.random() * lines.length)]
    n.say = { text: line, until: live.clock + 3 }
    speak(line, n.i)
    g.set({ panel: 'talk', talk: { role: n.role, line, price: n.role === 'shop' ? 450 : null, seed: n.i } })
  }
}

export function startRide(dest) {
  const g = useGame.getState()
  const fare = metroFare(g.metro.station, dest)
  if (g.money < fare) return g.toast('Not enough money for a ticket', 'warn')
  g.set({ money: g.money - fare, panel: null, metro: { station: g.metro.station, dest, phase: 'platform' } })
  goTo(HALL.x, HALL.z + 5, Math.PI)
  chime()
  speak('Metro mein aapka swagat hai.', 2)
  g.toast(`Metro mein aapka swagat hai. Ticket ₹${fare}`)
}

export function leaveStation(name) {
  const s = PLAYABLE.find((x) => x.name === name)
  useGame.getState().set({ metro: null, panel: null })
  goTo(s.door[0], s.door[1] - 3, Math.PI)
  live.camPitch = 0.28
}

export function punch() {
  const g = useGame.getState(), p = live.player
  if (g.panel || g.paused || live.vehicle || live.clock < (live.punch || 0) + 0.3) return
  live.punch = live.clock + 0.35
  live.gun = false
  live.hand = !live.hand
  const n = live.npcs.find((x) => x.on && !(x.down > live.clock) && Math.hypot(x.x - p.x, x.z - p.z) < 2.4)
  if (!n) return
  tone(95, 0.15, 'square', 0.15)
  n.hits = (n.hits || 0) + 1
  const out = n.hits >= 3
  if (out) { n.down = live.clock + 6; n.hits = 0 }
  const line = out ? 'Hai daiya! Bachao!' : ['Abe maar kyun rahe ho!', 'Ama yaar, haath mat uthao!', 'Ruko, abhi batate hain!'][n.i % 3]
  n.angry = out ? 0 : live.clock + 2.5
  n.say = { text: line, until: live.clock + 2.5 }
  speak(line, n.i, true)
  if (!out) g.set({ health: Math.max(10, g.health - 4) })
  g.crime(out ? 300 : 100, 'Maar-peet (fighting)')
}

export const RIDES = [
  { label: 'Take escalator up', from: [-380, 1.2, 429], to: [-380, 6.9, 442] },
  { label: 'Take escalator down', from: [-380, 6.9, 442], to: [-380, 1.2, 428] },
  { label: 'Take lift up', from: [-306, 1.2, 437], to: [-306, 6.9, 442], lift: true },
  { label: 'Take lift down', from: [-306, 6.9, 442], to: [-306, 1.2, 436], lift: true },
]

// auto-aims at whatever is closest in front of the player
export function shoot() {
  const g = useGame.getState(), p = live.player
  if (g.panel || g.paused || g.metro || (live.flying && !live.flying.heli) || live.clock < (live.punch || 0)) return
  live.punch = live.clock + 0.4
  live.gun = true
  tone(70, 0.18, 'sawtooth', 0.22)
  const aim = (o) => {
    const dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz)
    return d < (live.flying ? 90 : 35) && (dx * Math.sin(p.yaw) + dz * Math.cos(p.yaw)) / d > 0.8 ? d : Infinity
  }
  let hit = null, best = Infinity
  for (const n of live.npcs) if (n.on && !(n.down > live.clock) && aim(n) < best) { best = aim(n); hit = { n } }
  for (const c of live.traffic) if (c.z < 1999 && aim(c) < best) { best = aim(c); hit = { c } }
  const t = hit?.n || hit?.c || { x: p.x + Math.sin(p.yaw) * 40, z: p.z + Math.cos(p.yaw) * 40 }
  if (live.flying) live.tracer = { a: [p.x, p.y, p.z], b: [t.x, 1.2, t.z], until: live.clock + 0.15 }
  const mark = live.flying && targets(g).find((m) => m.fire && aim({ x: m.pos[0], z: m.pos[1] }) < Infinity)
  if (mark) {
    live.tracer = { a: [p.x, p.y, p.z], b: [mark.pos[0], 2.6, mark.pos[1]], until: live.clock + 0.2 }
    g.advanceMission(mark.i)
    g.toast('Balloon burst!', 'mission')
    return
  }
  if (hit?.n) {
    hit.n.down = live.clock + 10
    hit.n.angry = 0
    hit.n.say = { text: 'Hai daiya! Bachao!', until: live.clock + 2 }
    speak('Hai daiya! Bachao!', hit.n.i, true)
  } else if (hit?.c) hit.c.dead = live.clock + 10
  g.crime(hit ? 600 : 100, 'Goli chalana (firing a gun)')
}

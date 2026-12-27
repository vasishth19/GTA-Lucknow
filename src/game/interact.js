// Decides what "E" would do right now, and does it.
import { live, goTo } from './live.js'
import { useGame } from '../store/gameStore.js'
import { PLAYABLE } from '../data/metro.js'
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
  if (live.vehicle) return { type: 'exit', label: Math.abs(live.speed) > 12 ? 'Slow down to get out' : 'Exit vehicle' }
  let best = null
  for (const [id, v] of live.vehicles) {
    const t = v.body.translation()
    const d = Math.hypot(t.x - p.x, t.z - p.z) - v.size[2]
    if (d < 1.8 && (!best || d < best.d)) best = { d, type: 'enter', id, label: `Drive ${TYPES[v.type].name}` }
  }
  if (best) return best
  const st = PLAYABLE.find((s) => Math.hypot(s.door[0] - p.x, s.door[1] + 1.5 - p.z) < 4.5)
  if (st) return { type: 'metro', station: st.name, label: `Enter ${st.name} metro station` }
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
  if (a.type === 'enter') {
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
  const fare = 20
  if (g.money < fare) return g.toast('Not enough money for a ticket', 'warn')
  g.set({ money: g.money - fare, panel: null, metro: { station: g.metro.station, dest, phase: 'platform' } })
  goTo(HALL.x, HALL.z + 5, Math.PI)
  chime()
  speak('Metro mein aapka swagat hai.', 2)
  g.toast('Metro mein aapka swagat hai. Ticket ₹20 (game fare)')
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
  const n = live.npcs.find((x) => x.on && !(x.down > live.clock) && Math.hypot(x.x - p.x, x.z - p.z) < 2.4)
  if (!n) return
  tone(95, 0.15, 'square', 0.15)
  n.hits = (n.hits || 0) + 1
  const out = n.hits >= 3
  if (out) { n.down = live.clock + 6; n.hits = 0 }
  const line = out ? 'Hai daiya! Bachao!' : ['Abe maar kyun rahe ho!', 'Ama yaar, haath mat uthao!', 'Ruko, abhi batate hain!'][n.i % 3]
  n.say = { text: line, until: live.clock + 2.5 }
  speak(line, n.i, true)
  if (!out) g.set({ health: Math.max(10, g.health - 4) })
  g.crime(out ? 300 : 100, 'Maar-peet (fighting)')
}

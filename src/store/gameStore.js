import { create } from 'zustand'
import { MISSIONS } from '../game/missions/MissionData.js'
import { live, goTo } from '../game/live.js'
import { rankOf, PLACES_FOR_FARES, COINS } from '../data/progress.js'
import { byId } from '../data/landmarks.js'
import { nearestRoadPoint } from '../data/map.js'
import { speak, success } from '../game/audio/audio.js'
import { MISSIONS as ALL } from '../game/missions/MissionData.js'

const KEY = 'gta-lucknow-save-v1'
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null } }

const fresh = () => ({ money: 200, health: 100, stamina: 100, done: [], mission: null, xp: 0, coins: [], trips: 0, job: null, hour: 17.5, weather: 'clear', bag: [], wanted: null })

export const useGame = create((set, get) => ({
  screen: 'menu', // menu | loading | play
  paused: false,
  panel: null, // missions | map | settings | garage | talk | metro | ride
  ...fresh(),
  settings: { touch: 'ontouchstart' in window, quality: 'ontouchstart' in window ? 'low' : 'high', volume: 0.6, voices: true, timeScale: 1, talk: 'some', sens: 1 },
  district: null,
  prompt: null,
  toasts: [],
  talk: null,
  metro: null, // {station, dest, phase}
  waypoint: null,
  geo: null,
  hasSave: !!read(),

  set,
  addXp(n) {
    const xp = get().xp + n
    if (rankOf(xp) !== rankOf(get().xp)) get().toast(`New rank: ${rankOf(xp)}!`, 'mission')
    set({ xp })
  },
  collect(i) {
    const { coins, money } = get()
    if (coins.includes(i)) return
    set({ coins: [...coins, i], money: money + 50 })
    get().toast(`Tehzeeb sikka ${coins.length + 1}/${COINS.length} (+₹50)`, 'mission')
    get().addXp(40)
    get().save()
  },
  // auto-driver job: endless pick-up and drop fares
  nextFare(streak = 0) {
    const places = PLACES_FOR_FARES.map((id) => ({ name: byId[id].name, p: nearestRoadPoint(...byId[id].spot) }))
    const here = live.player
    const near = places.map((x) => ({ ...x, d: Math.hypot(x.p.x - here.x, x.p.z - here.z) })).filter((x) => x.d > 30).sort((a, b) => a.d - b.d)
    const from = near[Math.floor(Math.random() * Math.min(3, near.length))]
    const others = places.filter((x) => x.name !== from.name)
    const to = others[Math.floor(Math.random() * others.length)]
    const km = Math.hypot(to.p.x - from.p.x, to.p.z - from.p.z)
    set({ job: { stage: 'pickup', from: { name: from.name, pos: [from.p.x, from.p.z] }, to: { name: to.name, pos: [to.p.x, to.p.z] }, fare: Math.round((30 + km * 0.6) / 5) * 5, rating: 5, streak }, mission: null, waypoint: null })
  },
  buy(p) {
    const { money, bag, mission } = get()
    if (money < p.price) return
    set({ money: money - p.price, bag: [...bag, p.item] })
    success()
    get().toast(`Bought ${p.item}`, 'mission')
    if (mission && !mission.result) {
      const m = ALL.find((x) => x.id === mission.id)
      const i = m.anyOrder ? mission.remaining.find((k) => m.steps[k].buy === p.item) : mission.remaining[0]
      if (m.steps[i]?.buy === p.item) get().advanceMission(i)
    }
    get().save()
  },
  crime(fine, reason) {
    const old = get().wanted
    set({ wanted: { fine: Math.min(2000, (old?.fine || 0) + fine), reason } })
    if (!old) get().toast(`Police is after you: ${reason}`, 'warn')
  },
  settle(slogan) {
    const { wanted, money } = get()
    const free = slogan && Math.random() < 0.5
    const due = free ? 0 : wanted.fine * (slogan ? 2 : 1)
    const line = free ? 'Arre vidhayak ji ke bhatije! Jaiye, is baar chhod rahe hain.' : slogan ? 'Chacha vidhayak hain? Toh challan bhi double bharenge!' : 'Aage se dhyaan rakhiyega, janaab.'
    speak(line, 5, true)
    set({ money: Math.max(0, money - due), wanted: null, panel: null })
    get().toast(`${line} ${due ? `(−₹${due})` : ''}`, free ? 'mission' : 'warn')
    get().save()
  },
  toggleJob() {
    if (get().job) { set({ job: null }); return get().toast('You are off duty') }
    if (!live.vehicle) return get().toast('Get into a vehicle first, then press G', 'warn')
    get().nextFare()
    get().toast('On duty. Follow the blue line to your passenger.', 'mission')
  },
  complain() {
    const j = get().job
    if (j?.stage === 'drop') set({ job: { ...j, rating: Math.max(1, j.rating - 0.5) } })
  },
  reachFare() {
    const j = get().job
    if (j.stage === 'pickup') {
      set({ job: { ...j, stage: 'drop' } })
      return get().toast(`“${j.to.name} chaliye, bhaiya!”`, 'mission')
    }
    const type = live.vehicles.get(live.vehicle)?.type
    const auto = type === 'auto' || type === 'erickshaw'
    const tip = Math.round((j.rating - 3) * 10) + j.streak * 5
    const pay = Math.round(j.fare * (auto ? 1.5 : 1)) + Math.max(0, tip)
    set({ money: get().money + pay, trips: get().trips + 1 })
    get().toast(`Fare ₹${pay} · ★${j.rating.toFixed(1)} · streak ${j.streak + 1}${auto ? ' · auto bonus' : ''}`, 'mission')
    get().addXp(Math.round(j.rating * 20))
    get().nextFare(j.rating >= 4 ? j.streak + 1 : 0)
    get().save()
  },
  toast(text, kind = 'info') {
    const id = Math.random()
    set((s) => ({ toasts: [...s.toasts.slice(-3), { id, text, kind }] }))
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 4200)
  },

  newGame() {
    try { localStorage.removeItem(KEY) } catch { /* storage unavailable */ }
    live.vehicle = null
    set({ ...fresh(), screen: 'loading', paused: false, panel: null, metro: null, talk: null, waypoint: null })
    goTo(6, 11, Math.PI / 2)
  },
  continueGame() {
    const s = read()
    if (!s) return get().newGame()
    set({ ...fresh(), ...s.state, screen: 'loading', paused: false, panel: null, mission: null, job: null, metro: null })
    goTo(s.pos.x, s.pos.z, s.pos.yaw)
  },
  save() {
    const { money, health, stamina, done, hour, weather, metro, xp, coins, trips, bag } = get()
    const p = metro ? { x: 6, z: 11, yaw: 0 } : { x: live.player.x, z: live.player.z, yaw: live.player.yaw }
    try {
      localStorage.setItem(KEY, JSON.stringify({ state: { money, health, stamina, done, hour, weather, xp, coins, trips, bag }, pos: p }))
      set({ hasSave: true })
    } catch { /* storage unavailable */ }
  },

  startMission(id) {
    const m = MISSIONS.find((x) => x.id === id)
    set({ job: null, mission: { id, step: 0, left: m.time || null, remaining: m.steps.map((_, i) => i), violations: 0, result: null }, panel: null, paused: false })
    get().toast(`Mission: ${m.title}`, 'mission')
  },
  failMission(reason) {
    const mi = get().mission
    if (mi) set({ mission: { ...mi, result: { ok: false, reason } } })
  },
  advanceMission(index) {
    const { mission, money, done } = get()
    const m = MISSIONS.find((x) => x.id === mission.id)
    const remaining = mission.remaining.filter((i) => i !== index)
    if (!remaining.length) {
      set({ mission: { ...mission, remaining, result: { ok: true, reward: m.reward } }, money: money + m.reward, done: done.includes(m.id) ? done : [...done, m.id] })
      get().addXp(Math.round(m.reward / 2))
      get().save()
    } else {
      set({ mission: { ...mission, remaining, step: remaining[0] } })
      get().toast(`${m.steps[index].label} ✓`, 'mission')
    }
  },
}))

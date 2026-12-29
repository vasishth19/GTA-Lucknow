import { useState } from 'react'
import { useGame } from '../store/gameStore.js'
import { PLACES, placeNear, COUNTERS, LABELS } from '../data/places.js'
import { live } from '../game/live.js'
import { findRoute } from '../data/route.js'

// The game map is squeezed: 1 in-game metre stands for roughly 9 real metres.
const KM_SCALE = 9
const roadKm = (to) => {
  const path = findRoute([live.player.x, live.player.z], to)
  const metres = path.slice(1).reduce((sum, [x, z], i) => sum + Math.hypot(x - path[i][0], z - path[i][1]), 0)
  return ((metres * KM_SCALE) / 1000).toFixed(1)
}

export function Search() {
  const [q, setQ] = useState('')
  const { set, toast } = useGame.getState()
  const list = PLACES.filter((p) => p.name.toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <div className="card wide">
      <h3>Search Lucknow <em>{PLACES.length} places</em></h3>
      <input autoFocus className="find" placeholder="Type a place, e.g. Zoo" value={q} onChange={(e) => setQ(e.target.value)} />
      <ul className="list">
        {list.map((p) => (
          <li key={p.id}>
            <div><b>{p.name}</b><small>≈ {roadKm(p.spot)} km by road · sells {p.item}</small></div>
            <button onClick={() => { set({ waypoint: p.spot, panel: null }); toast(`Follow the blue arrows to ${p.name}`, 'mission') }}>Go</button>
          </li>
        ))}
        {!list.length && <li>No place matches. Try a shorter word.</li>}
      </ul>
      <button onClick={() => set({ panel: null })}>Close (Esc)</button>
    </div>
  )
}

export function Shop() {
  const { bag, money, buy, set } = useGame()
  const found = placeNear(live.player.x, live.player.z)
  const indoor = useGame((s) => s.indoor)
  const slot = live.player.x > 2000 && found ? COUNTERS.findIndex((c) => c.item === found.item) : -1
  const p = slot >= 0 ? { ...found, item: LABELS[indoor || 'mall'][slot], name: LABELS[indoor || 'mall'][slot] + ' counter' } : found
  if (!p) return null
  return (
    <div className="card">
      <h3>{p.name}</h3>
      <button onClick={() => buy(p)} disabled={money < p.price}>Buy {p.item} · ₹{p.price}</button>
      <small>Your bag: {bag.join(', ') || 'empty'}</small>
      <button onClick={() => set({ panel: null })}>Close (Esc)</button>
    </div>
  )
}

export function Arrest() {
  const { wanted, settle } = useGame()
  if (!wanted) return null
  return (
    <div className="card">
      <h3>पुलिस ने पकड़ लिया</h3>
      <p>“Ruko bhaiya! {wanted.reason}. ₹{wanted.fine} ka challan katega.”</p>
      <button onClick={() => settle(false)}>Pay fine ₹{wanted.fine}</button>
      <button onClick={() => settle(true)}>अमा यार जानते नहीं हो, चचा विधायक हैं यहाँ के!</button>
      <small>Risky: he may let you go, or double the fine.</small>
    </div>
  )
}

import { useState } from 'react'
import MiniMap from './MiniMap.jsx'
import { useGame } from '../store/gameStore.js'
import { PLAYABLE } from '../data/metro.js'
import { PLACES } from '../data/places.js'
import { live } from '../game/live.js'

const dist = (p, x, z) => Math.hypot(p.spot[0] - x, p.spot[1] - z)
const nearest = (x, z) => PLACES.reduce((a, b) => (dist(b, x, z) < dist(a, x, z) ? b : a))

export default function MapPanel() {
  const { waypoint, set } = useGame()
  const [tab, setTab] = useState('game')
  const at = live.player.x > 2000 ? live.mallDoor : [live.player.x, live.player.z]
  const here = `${nearest(...at).name}, Lucknow`
  const to = waypoint && `${nearest(...waypoint).name}, Lucknow`
  const q = encodeURIComponent
  const embed = to ? `https://maps.google.com/maps?saddr=${q(here)}&daddr=${q(to)}&output=embed` : `https://maps.google.com/maps?q=${q(here)}&z=15&output=embed`
  const link = to ? `https://www.google.com/maps/dir/?api=1&origin=${q(here)}&destination=${q(to)}` : `https://www.google.com/maps/search/?api=1&query=${q(here)}`
  return (
    <div className="mapfull">
      <div className="maptabs">
        <button onClick={() => setTab('game')}>Game map</button>
        <button onClick={() => setTab('google')}>Google Maps</button>
        <button onClick={() => setTab('metro')}>Metro stations</button>
        <button onClick={() => set({ panel: null })}>✕ Close</button>
      </div>
      {tab === 'metro' ? <ol className="gmap">{PLAYABLE.map((s) => <li key={s.name}>Ⓜ {s.name} <button onClick={() => set({ waypoint: s.door, panel: null })}>Go</button></li>)}</ol> : tab === 'game' ? <MiniMap full /> : <iframe className="gmap" title="Google Maps" src={embed} loading="lazy" />}
      <p>You are near <b>{here}</b>{to && <> · going to <b>{to}</b></>} · <a href={link} target="_blank" rel="noreferrer">Open in Google Maps</a></p>
    </div>
  )
}

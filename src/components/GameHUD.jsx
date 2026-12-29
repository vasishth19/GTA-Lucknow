import MetroDrive from './MetroDrive.jsx'
import MapPanel from './MapPanel.jsx'
import { useEffect, useState } from 'react'
import { useGame } from '../store/gameStore.js'
import { live } from '../game/live.js'
import { DISTRICTS } from '../data/districts.js'
import MiniMap from './MiniMap.jsx'
import MissionPanel from './MissionPanel.jsx'
import { Settings, Controls, Missions, Garage, Phrasebook, OsmImport } from './Panels.jsx'
import { Talk, Ticket, Ride } from './Dialogs.jsx'
import { world } from './GameCanvas.jsx'
import AssetPanel from './AssetPanel.jsx'
import PhotoMode from './PhotoMode.jsx'
import { Search, Shop, Arrest } from './Extras.jsx'
import TouchControls from './TouchControls.jsx'
import { rankOf, nextRank, COINS } from '../data/progress.js'

const clock = (h) => {
  const hh = Math.floor(h), mm = Math.floor((h % 1) * 60)
  return `${((hh + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${hh < 12 ? 'AM' : 'PM'}`
}

function Speed() {
  const [v, set] = useState({ speed: 0, on: false, fps: 0 })
  useEffect(() => {
    const id = setInterval(() => set({ speed: Math.round(Math.abs(live.speed)), on: !!live.vehicle, fps: world.fps }), 100)
    return () => clearInterval(id)
  }, [])
  return (
    <>
      <div className="fps">{v.fps} FPS</div>
      {v.on && <div className="speedo" style={{ '--p': Math.min(1, v.speed / 120) }}><b>{v.speed}</b><span>KM/H</span></div>}
    </>
  )
}

function Pause() {
  const { set, save, toast } = useGame()
  const [tab, setTab] = useState('controls')
  const open = (panel) => set({ paused: false, panel })
  return (
    <div className="screen pause">
      <nav>
        <h2>Paused</h2>
        <button onClick={() => set({ paused: false })}>Resume</button>
        <button onClick={() => open('missions')}>Missions</button>
        <button onClick={() => open('garage')}>Vehicles</button>
        <button onClick={() => open('map')}>Map</button>
        {['controls', 'settings', 'phrasebook', 'real map', 'my assets'].map((t) => <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t[0].toUpperCase() + t.slice(1)}</button>)}
        <button onClick={() => { save(); toast('Game saved') }}>Save</button>
        <button onClick={() => { save(); set({ screen: 'menu', paused: false, panel: null }) }}>Main menu</button>
      </nav>
      <div className="card">{{ controls: <Controls />, settings: <Settings />, phrasebook: <Phrasebook />, 'real map': <OsmImport />, 'my assets': <AssetPanel /> }[tab]}</div>
    </div>
  )
}

function Job() {
  const { job, toggleJob } = useGame()
  if (!job) return null
  return (
    <div className="objective">
      <small>Auto-driver duty · streak {job.streak}</small>
      <b>{job.stage === 'pickup' ? `Pick up at ${job.from.name}` : `Drop at ${job.to.name}`}</b>
      <span>Fare ₹{job.fare} · ★ {job.rating.toFixed(1)} · slow down at the marker</span>
      <button onClick={toggleJob}>Go off duty (G)</button>
    </div>
  )
}

export default function GameHUD() {
  const { xp, coins, settings } = useGame()
  const { money, health, stamina, hour, weather, district, prompt, toasts, panel, paused, set, metro } = useGame()
  const d = DISTRICTS.find((x) => x.id === district)
  if (panel === 'photo') return <PhotoMode />
  const next = nextRank(xp)
  return (
    <div className="hud">
      <div className="status">
        <div className="money">₹{money.toLocaleString('en-IN')}</div>
        <div className="time">{clock(hour)} · {weather}</div>
        <div className="rank">{rankOf(xp)} · {xp}{next ? `/${next[0]}` : ''} XP · 🪙 {coins.length}/{COINS.length}</div>
        <div className="meter hp"><i style={{ width: health + '%' }} /><span>Health</span></div>
        <div className="meter st"><i style={{ width: stamina + '%' }} /><span>Stamina</span></div>
      </div>
      <div className="place">{metro ? `${metro.station} Metro` : d ? <><b>{d.hindi}</b><span>{d.name}</span></> : <span>Lucknow</span>}</div>
      <div className="mapwrap"><button className="maptap" aria-label="Open map" onClick={() => set({ panel: 'map' })}><MiniMap /></button><button className="findbtn" onClick={() => set({ panel: 'search' })}>Search places (L)</button><small>B buy · X punch · M map · J missions · Esc menu</small></div>
      <MissionPanel />
      <Job />
      <div className="toasts">{toasts.map((t) => <div key={t.id} className={'toast ' + t.kind}>{t.text}</div>)}</div>
      {prompt && !panel && !paused && <div className="prompt">{prompt}</div>}
      <Speed />
      {panel === 'missions' && <Missions />}
      {panel === 'garage' && <Garage />}
      {panel === 'search' && <Search />}
      {panel === 'shop' && <Shop />}
      {panel === 'arrest' && <Arrest />}
      {panel === 'map' && <MapPanel />}
      {panel === 'talk' && <Talk />}
      {panel === 'metro' && <><Ticket /><button className="drivebtn" onClick={() => set({ panel: 'drive' })}>🚇 Drive the metro yourself</button></>}
      {panel === 'drive' && <MetroDrive />}
      {panel === 'ride' && <Ride />}
      {paused && <Pause />}
      {settings.touch && !panel && !paused && <TouchControls />}
    </div>
  )
}

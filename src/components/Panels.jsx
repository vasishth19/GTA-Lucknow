import { useState } from 'react'
import { useGame } from '../store/gameStore.js'
import { MISSIONS } from '../game/missions/MissionData.js'
import { TYPES } from '../game/vehicles/models.js'
import { convertGeoJSON } from '../game/world/geojson.js'
import { geoSpawn } from '../game/world/GeoArea.jsx'
import { goTo, live } from '../game/live.js'
import { PHRASES } from '../data/dialogue.js'
import { summon } from './GameCanvas.jsx'

const KEYS = [['W A S D / arrows', 'Walk · drive'], ['Shift', 'Run'], ['Space', 'Jump · handbrake'], ['Drag mouse / wheel', 'Look · zoom'], ['E', 'Enter vehicle · talk · metro'], ['C', 'Change camera'], ['H', 'Horn'], ['L', 'Search places'], ['B', 'Buy at a place'], ['X', 'Punch'], ['K', 'Shoot'], ['E', 'Snatch a car, use lift or escalator'], ['M', 'Full map'], ['J', 'Missions'], ['V', 'Call a vehicle'], ['G', 'Auto-driver job (in a vehicle)'], ['T', 'Car radio'], ['O', 'Photo mode'], ['R', 'Return to nearest road'], ['Esc / P', 'Pause'], ['Arrows (flying)', 'Forward · back · turn (plane: faster · slower)'], ['Space / Shift (flying)', 'Climb · descend'], ['Z (flying)', 'Auto land'], ['K (helicopter)', 'Fire']]
export const Controls = () => (
  <div><h3>Controls</h3><dl>{KEYS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>
)

export function Settings() {
  const { settings, hour, weather, set } = useGame()
  const [tab, setTab] = useState('Game')
  const put = (patch) => set({ settings: { ...settings, ...patch } })
  const row = (label, value, options, pick) => (
    <label key={label}>{label}<span>{options.map(([v, name]) => <button key={name} className={value === v ? 'on' : ''} onClick={() => pick(v)}>{name}</button>)}</span></label>
  )
  const opt = (label, key, options) => row(label, settings[key], options, (v) => put({ [key]: v }))
  const onOff = [[true, 'On'], [false, 'Off']]
  return (
    <div className="settings">
      <h3>Settings</h3>
      <div className="tabs">{['Game', 'Graphics', 'Sound', 'Camera', 'Screen'].map((t) => <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>)}</div>
      {tab === 'Game' && <>
        {opt('Street talk', 'talk', [['quiet', 'Quiet'], ['some', 'Some'], ['all', 'Everybody']])}
        {row('Time of day', Math.floor(hour), [[8, 'Morning'], [13, 'Noon'], [18, 'Evening'], [22, 'Night']], (v) => set({ hour: v }))}
        {row('Weather', weather, [['clear', 'Clear'], ['haze', 'Fog'], ['rain', 'Rain']], (v) => set({ weather: v }))}
        {opt('Clock', 'timeScale', [[0, 'Frozen'], [1, 'Normal'], [6, 'Fast']])}
      </>}
      {tab === 'Graphics' && opt('Quality', 'quality', [['low', 'Low (smoothest)'], ['high', 'High'], ['ultra', 'Ultra (sharpest)']])}
      {tab === 'Sound' && <>
        <label>Volume<input type="range" min="0" max="1" step="0.05" value={settings.volume} onChange={(e) => put({ volume: +e.target.value })} /></label>
        {opt('Spoken dialogue', 'voices', onOff)}
      </>}
      {tab === 'Camera' && opt('Mouse sensitivity', 'sens', [[0.5, 'Slow'], [1, 'Normal'], [1.7, 'Fast']])}
      {tab === 'Screen' && <>
        {opt('Touch buttons', 'touch', onOff)}
        <label>Full screen<span><button onClick={() => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())}>Toggle</button></span></label>
      </>}
    </div>
  )
}

export function Missions() {
  const { done, mission, startMission, set } = useGame()
  return (
    <div className="card wide">
      <h3>Missions <em>{done.length}/{MISSIONS.length} complete</em></h3>
      <ul className="list">
        {MISSIONS.map((m) => (
          <li key={m.id}>
            <div><b>{done.includes(m.id) ? '✓ ' : ''}{m.title}</b><p>{m.brief}</p><small>{m.giver} · ₹{m.reward}{m.time ? ` · ${m.time}s limit` : ''}</small></div>
            <button onClick={() => startMission(m.id)}>{mission?.id === m.id && !mission.result ? 'Restart' : 'Start'}</button>
          </li>
        ))}
      </ul>
      <button onClick={() => set({ panel: null })}>Close (Esc)</button>
    </div>
  )
}

export function Garage() {
  return (
    <div className="card">
      <h3>Call a vehicle</h3>
      <div className="grid">{Object.entries(TYPES).map(([k, t]) => <button key={k} onClick={() => summon(k)}>{t.name}<small>top {Math.round(t.max * 3.6)} km/h</small></button>)}</div>
      <button onClick={() => useGame.getState().set({ panel: null })}>Close (Esc)</button>
    </div>
  )
}

export function Phrasebook() {
  return (
    <div><h3>Lucknowi phrasebook</h3><ul className="phrases">{PHRASES.map(([a, b]) => <li key={a}><b>{a}</b><span>{b}</span></li>)}</ul></div>
  )
}

export function OsmImport() {
  const geo = useGame((s) => s.geo)
  const { set, toast } = useGame.getState()
  const enter = (g) => {
    live.vehicle = null
    const [x, z, yaw] = geoSpawn(g)
    goTo(x, z, yaw)
    set({ paused: false, panel: null, metro: null, mission: null })
  }
  const load = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    try {
      const g = convertGeoJSON(JSON.parse(await file.text()))
      set({ geo: g })
      toast(`Loaded ${g.roads.length} roads and ${g.buildings.length} buildings`)
      enter(g)
    } catch (err) {
      toast('Could not load map: ' + err.message, 'warn')
    }
    e.target.value = ''
  }
  return (
    <div>
      <h3>Real map area (OpenStreetMap)</h3>
      <p>Load a <b>.geojson</b> exported from overpass-turbo.eu. Its roads and buildings become a 3D area you can walk. Steps are in the README.</p>
      <input type="file" accept=".geojson,.json" onChange={load} />
      {geo && <p><button onClick={() => enter(geo)}>Go to imported area</button> <button onClick={() => { goTo(6, 11); set({ paused: false }) }}>Back to the city</button></p>}
      <small>Map data © OpenStreetMap contributors (ODbL).</small>
    </div>
  )
}

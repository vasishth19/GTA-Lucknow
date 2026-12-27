import { useGame } from '../store/gameStore.js'
import { MISSIONS } from '../game/missions/MissionData.js'
import { TYPES } from '../game/vehicles/models.js'
import { convertGeoJSON } from '../game/world/geojson.js'
import { geoSpawn } from '../game/world/GeoArea.jsx'
import { goTo, live } from '../game/live.js'
import { PHRASES } from '../data/dialogue.js'
import { summon } from './GameCanvas.jsx'

const KEYS = [['W A S D / arrows', 'Walk · drive'], ['Shift', 'Run'], ['Space', 'Jump · handbrake'], ['Drag mouse / wheel', 'Look · zoom'], ['E', 'Enter vehicle · talk · metro'], ['C', 'Change camera'], ['H', 'Horn'], ['L', 'Search places'], ['B', 'Buy at a place'], ['X', 'Punch'], ['M', 'Full map'], ['J', 'Missions'], ['V', 'Call a vehicle'], ['G', 'Auto-driver job (in a vehicle)'], ['T', 'Car radio'], ['O', 'Photo mode'], ['R', 'Return to nearest road'], ['Esc / P', 'Pause']]
export const Controls = () => (
  <div><h3>Controls</h3><dl>{KEYS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>
)

export function Settings() {
  const { settings, hour, weather, set } = useGame()
  const put = (patch) => set({ settings: { ...settings, ...patch } })
  return (
    <div className="settings">
      <h3>Settings</h3>
      <label>Graphics
        <select value={settings.quality} onChange={(e) => put({ quality: e.target.value })}><option value="ultra">Ultra (sharpest)</option><option value="high">High (recommended)</option><option value="low">Low (faster)</option></select>
      </label>
      <label>Touch buttons <input type="checkbox" checked={settings.touch} onChange={(e) => put({ touch: e.target.checked })} /></label>
      <label>Volume <input type="range" min="0" max="1" step="0.05" value={settings.volume} onChange={(e) => put({ volume: +e.target.value })} /></label>
      <label>Spoken dialogue <input type="checkbox" checked={settings.voices} onChange={(e) => put({ voices: e.target.checked })} /></label>
      <label>Clock speed
        <select value={settings.timeScale} onChange={(e) => put({ timeScale: +e.target.value })}><option value={0}>Frozen</option><option value={1}>Normal</option><option value={6}>Fast</option></select>
      </label>
      <label>Time of day
        <span>{[8, 14, 20].map((h) => <button key={h} className={Math.floor(hour) === h ? 'on' : ''} onClick={() => set({ hour: h })}>{h > 12 ? h - 12 + ' PM' : h + ' AM'}</button>)}</span>
      </label>
      <label>Weather
        <span>{['clear', 'haze', 'rain'].map((w) => <button key={w} className={weather === w ? 'on' : ''} onClick={() => set({ weather: w })}>{w}</button>)}</span>
      </label>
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

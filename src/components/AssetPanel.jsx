import { useState } from 'react'
import { useAssets, setVehicle, setCharacter, addBuilding, setTexture, turnVehicle } from '../game/assets.js'
import { TYPES } from '../game/vehicles/models.js'
import { useGame } from '../store/gameStore.js'
import { live } from '../game/live.js'

export default function AssetPanel() {
  const a = useAssets()
  const toast = useGame((s) => s.toast)
  const [type, setType] = useState('sedan')
  const [height, setHeight] = useState(14)
  const run = (fn, ok) => async (e) => {
    const files = [...e.target.files]
    e.target.value = ''
    if (!files.length) return
    try { await fn(files); toast(ok) } catch (err) { toast('Could not load: ' + err.message, 'warn') }
  }
  return (
    <div className="settings">
      <h3>My assets</h3>
      <p>Use files you downloaded. Prefer <b>.glb</b> from Sketchfab, <b>.fbx</b> from Mixamo, <b>.jpg</b> from Poly Haven. These stay until you close the tab.</p>
      <label>Vehicle
        <select value={type} onChange={(e) => setType(e.target.value)}>{Object.entries(TYPES).map(([k, t]) => <option key={k} value={k}>{t.name}</option>)}</select>
      </label>
      <input type="file" accept=".glb,.fbx" onChange={run(async ([f]) => setVehicle(type, await f.arrayBuffer(), f.name, TYPES[type].size[2] * 2), 'Vehicle model replaced')} />
      {a.vehicles[type] && <button onClick={() => { turnVehicle(type); useAssets.setState((s) => ({ vehicles: { ...s.vehicles, [type]: s.vehicles[type].clone(true) } })) }}>Faces backwards? Turn it round</button>}
      <label>Also use in traffic (can be slow) <input type="checkbox" checked={a.traffic} onChange={(e) => useAssets.setState({ traffic: e.target.checked })} /></label>
      <label>Player character (select model + walk + run together)</label>
      <input type="file" accept=".glb,.fbx" multiple onChange={run(async (fs) => setCharacter(await Promise.all(fs.map(async (f) => ({ name: f.name, buffer: await f.arrayBuffer() })))), 'Character replaced')} />
      <label>Building in front of you, height (m) <input type="number" min="3" max="80" value={height} onChange={(e) => setHeight(+e.target.value || 14)} /></label>
      <input type="file" accept=".glb,.fbx" onChange={run(async ([f]) => {
        const p = live.player
        await addBuilding(await f.arrayBuffer(), f.name, height, p.x + Math.sin(p.yaw) * (height * 0.8 + 6), p.z + Math.cos(p.yaw) * (height * 0.8 + 6))
      }, 'Building placed')} />
      {['road', 'ground', 'wall'].map((kind) => (
        <label key={kind}>{kind[0].toUpperCase() + kind.slice(1)} texture
          <input type="file" accept="image/*" onChange={run(async ([f]) => setTexture(kind, URL.createObjectURL(f)), `${kind} texture applied`)} />
        </label>
      ))}
    </div>
  )
}

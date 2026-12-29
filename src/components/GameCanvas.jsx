import { Suspense, useEffect, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import LucknowWorld from '../game/world/LucknowWorld.jsx'
import Atmosphere from '../game/world/Atmosphere.jsx'
import Player from '../game/player/Player.jsx'
import ThirdPersonCamera, { cam, VIEWS } from '../game/player/ThirdPersonCamera.jsx'
import Vehicles from '../game/vehicles/Vehicles.jsx'
import TrafficManager, { Horn, rush } from '../game/traffic/TrafficManager.jsx'
import Pedestrians, { crowdAt } from '../game/traffic/Pedestrians.jsx'
import Metro from '../game/metro/Metro.jsx'
import MissionMarker from '../game/missions/MissionMarker.jsx'
import Mall from '../game/world/Mall.jsx'
import Real from '../game/world/Real.jsx'
import StreetDetail from '../game/world/StreetDetail.jsx'
import MetroLine from '../game/world/MetroLine.jsx'
import Airport from '../game/world/Airport.jsx'
import BusStation from '../game/world/BusStation.jsx'
import Police from '../game/police/Police.jsx'
import Signs from '../game/world/Signs.jsx'
import { placeNear } from '../data/places.js'
import { interact, punch, shoot, currentAction } from '../game/interact.js'
import { useGame } from '../store/gameStore.js'
import { live, goTo } from '../game/live.js'
import { onKey } from '../hooks/useKeyboard.js'
import { districtAt } from '../data/districts.js'
import { nearestRoadPoint } from '../data/map.js'
import { ambience, bird, cricket, setVolume, horn, radio, radioStation } from '../game/audio/audio.js'
import { PerformanceMonitor } from '@react-three/drei'
import Sky from '../game/world/Sky.jsx'
import Effects from '../game/world/Effects.jsx'

export const world = { extra: null, setExtra: null, ready: false, fps: 0, gl: null, radioWanted: 0 }
const DPR = { low: 0.85, high: 1.25, ultra: 1.75 }

export function summon(type) {
  const g = useGame.getState()
  if (live.vehicle) return g.toast('Get out of your vehicle first', 'warn')
  if (live.player.x > 1500) return g.toast('Vehicles can only be called in the city', 'warn')
  const p = nearestRoadPoint(live.player.x, live.player.z)
  if (p.d > 40) return g.toast('Walk closer to a road first', 'warn')
  world.setExtra({ id: 'x' + Date.now(), type, x: p.x, z: p.z, yaw: p.yaw })
  g.set({ panel: null, paused: false })
  g.toast('Your vehicle is waiting on the road. Walk up and press E.')
}

function Director() {
  let acc = 0, amb = 0, frames = 0, since = 0, saveAt = 0
  useFrame((_, dt) => {
    frames++; since += dt
    if (since > 1) { world.fps = Math.round(frames / since); frames = 0; since = 0 }
    acc += dt
    if (acc < 0.15) return
    acc = 0
    const g = useGame.getState()
    const want = g.screen === 'play' && live.vehicle && !g.paused ? world.radioWanted : 0
    if (want !== radioStation()) radio(want)
    if (g.screen !== 'play') { ambience({ speed: 0, driving: false, crowd: 0, raining: false, paused: true }); return }
    const inside = live.player.x > 1500
    const d = inside ? null : districtAt(live.player.x, live.player.z)
    if ((d?.id || null) !== g.district) {
      g.set({ district: d?.id || null })
      if (d) g.toast(`${d.hindi} · ${d.name} — ${d.blurb}`, 'district')
    }
    const a = g.panel || g.paused ? null : currentAction()
    const label = a ? (a.type === 'none' ? a.label : `E · ${a.label}`) : null
    if (label !== g.prompt) g.set({ prompt: label })
    const crowd = inside ? 0.2 : crowdAt(g.hour, g.weather) * (d ? 1 : 0.4)
    ambience({ speed: live.speed, driving: !!live.vehicle, crowd: (crowd + rush(g.hour)) / 2, raining: g.weather === 'rain' && !inside, paused: g.paused })
    if ((amb -= 0.15) < 0 && !g.paused && !inside) {
      amb = 2 + Math.random() * 4
      if (g.hour > 5 && g.hour < 10) bird()
      else if (g.hour > 20 || g.hour < 5) cricket()
      else if (Math.random() < 0.6) horn(40 + Math.random() * 40, 300 + Math.random() * 300)
    }
    if ((saveAt += 0.15) > 10) { saveAt = 0; g.save() }
  })
  return null
}

function Ready() {
  let n = 0
  useFrame(({ gl }) => { world.gl = gl; if (++n === 3) world.ready = true })
  return null
}

export default function GameCanvas() {
  const [extra, setExtra] = useState(null)
  const [scale, setScale] = useState(1) // lowered automatically if the frame rate drops
  world.setExtra = setExtra
  live.spawn = setExtra
  const quality = useGame((s) => s.settings.quality)
  const volume = useGame((s) => s.settings.volume)
  const voices = useGame((s) => s.settings.voices)
  const paused = useGame((s) => s.paused)
  const playing = useGame((s) => s.screen === 'play')
  useEffect(() => setVolume(volume, voices), [volume, voices])

  useEffect(() => onKey((code) => {
    const g = useGame.getState()
    if (g.screen !== 'play') return
    if (code === 'Escape' || code === 'KeyP') {
      if (g.panel === 'ride' || g.panel === 'arrest' || g.panel === 'drive') return
      if (g.panel) g.set({ panel: null, talk: null, metro: g.metro?.phase === 'ticket' ? null : g.metro })
      else g.set({ paused: !g.paused })
      return
    }
    if (g.paused) return
    if (g.panel === 'arrest') return
    if (code === 'KeyK') shoot()
    else if (code === 'KeyX' && !g.metro) punch()
    else if (code === 'KeyL' && !g.metro) g.set({ panel: 'search' })
    else if (code === 'KeyB' && !g.metro) { if (placeNear(live.player.x, live.player.z)) g.set({ panel: 'shop' }); else g.toast('No shop here. Press L to search for a place.') }
    else if (code === 'KeyE') interact()
    else if (code === 'KeyF' && (live.vehicle || currentAction()?.type === 'enter')) interact()
    else if (code === 'KeyM' && !g.metro) g.set({ panel: g.panel === 'map' ? null : 'map' })
    else if (code === 'KeyJ' && !g.metro) g.set({ panel: g.panel === 'missions' ? null : 'missions' })
    else if (code === 'KeyV' && !g.metro) g.set({ panel: g.panel === 'garage' ? null : 'garage' })
    else if (code === 'KeyC') { cam.view = (cam.view + 1) % VIEWS.length }
    else if (code === 'KeyH' && live.vehicle) live.horn = 1
    else if (code === 'KeyG' && !g.metro) g.toggleJob()
    else if (code === 'KeyO' && !g.metro) g.set({ panel: g.panel === 'photo' ? null : 'photo' })
    else if (code === 'KeyT' && live.vehicle) { world.radioWanted = (world.radioWanted + 1) % 4; g.toast(radio(world.radioWanted)) }
    else if (code === 'KeyR' && !g.metro && !g.panel) {
      const p = nearestRoadPoint(live.player.x > 1500 ? 0 : live.player.x, live.player.x > 1500 ? 0 : live.player.z)
      goTo(p.x, p.z, p.yaw)
    }
  }), [])

  if (import.meta.env.DEV) {
    window.__game = { live, useGame, goTo, world, summon, interact }
  }

  return (
    <Canvas shadows={quality === 'low' ? false : 'percentage'} dpr={Math.min(DPR[quality], window.devicePixelRatio || 1) * scale} camera={{ fov: 60, near: 0.2, far: 900, position: [-430, 18, 40] }} gl={{ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true }}>
      <Suspense fallback={null}>
        <Atmosphere />
        <Sky />
        {quality !== 'low' && <Effects />}
        {playing && <PerformanceMonitor flipflops={3} onDecline={() => setScale((s) => Math.max(0.65, s - 0.15))} onIncline={() => setScale((s) => Math.min(1, s + 0.1))} />}
        <Physics timeStep={1 / 60} paused={paused && playing} gravity={[0, -20, 0]}>
          <LucknowWorld />
          <Player />
          <Vehicles extra={extra} />
          <BusStation />
          <Airport />
          <MetroLine />
          <StreetDetail />
          <Real />
          <Mall />
          <TrafficManager />
          <Metro />
          <ThirdPersonCamera />
        </Physics>
        <Pedestrians />
        <MissionMarker />
        <Horn />
        <Police />
        <Signs />
        <Director />
        <Ready />
      </Suspense>
    </Canvas>
  )
}

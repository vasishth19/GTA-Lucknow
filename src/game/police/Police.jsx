import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import Character from '../player/Character.jsx'
import VehicleMesh from '../vehicles/VehicleMesh.jsx'
import { useGame } from '../../store/gameStore.js'
import { live } from '../live.js'
import { speak, tone } from '../audio/audio.js'

export default function Police() {
  const root = useRef(), bike = useRef(), cop = useRef()
  const c = useRef({ on: false, x: 0, z: 0, t: 0, siren: 0 })
  useFrame((_, dt) => {
    const g = useGame.getState(), s = c.current, p = live.player
    if (!g.wanted || g.screen !== 'play' || p.x > 1500 || live.flying) {
      s.on = root.current.visible = false
      if (g.wanted && p.x > 1500) g.set({ wanted: null })
      return
    }
    if (g.paused || g.panel) return
    if (!s.on) {
      Object.assign(s, { on: true, x: p.x - Math.sin(p.yaw) * 30, z: p.z - Math.cos(p.yaw) * 30, t: 0 })
      speak('Oye! Ruko wahin! Police!', 3, true)
    }
    const dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz)
    const riding = !!live.vehicle || d > 20
    const step = Math.min(d, (riding ? 21 : 6) * dt)
    if (d > 0.1) { s.x += (dx / d) * step; s.z += (dz / d) * step }
    s.t += dt
    if ((s.siren -= dt) <= 0) { s.siren = 0.9; if (d < 60) { tone(700, 0.4, 'square', 0.03); tone(950, 0.4, 'square', 0.03, 0.45) } }
    root.current.visible = true
    root.current.position.set(s.x, 0.1, s.z)
    root.current.rotation.y = Math.atan2(dx, dz)
    bike.current.visible = riding
    cop.current?.pose(riding ? 'idle' : 'run', live.clock, dt)
    if (d < (live.vehicle ? 4 : 1.6)) { live.speed = 0; g.set({ panel: 'arrest' }) }
    else if (d > 110 || s.t > 45) { g.set({ wanted: null }); g.toast('You gave the police the slip', 'mission') }
  })
  return (
    <group ref={root} visible={false}>
      <group ref={bike}><VehicleMesh type="motorcycle" color="#e8e8e6" /></group>
      <Character ref={cop} look={5} />
    </group>
  )
}

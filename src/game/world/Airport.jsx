// Airport apron, terminal and a flyable aeroplane (arcade flight, no collisions).
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { live, goTo } from '../live.js'
import { keys, axis } from '../../hooks/useKeyboard.js'
import { useGame } from '../../store/gameStore.js'
import * as THREE from 'three'
import { Kit, vmat } from './shapes.js'
import { Jet, Copter } from './Aircraft.jsx'
import { useGlb } from './useGlb.js'

export const PLANE = [-505, 458]
export const HELI = [-420, 458]

export default function Airport() {
  const tracer = useRef(), plane = useRef(), heli = useRef(), rotor = useRef()
  const model = useGlb('plane', 16)
  const ground = useMemo(() => {
    const g = new Kit().box(170, 0.08, 16, '#3b3d42', -475, 0.08, 458).box(60, 9, 10, '#c9d6df', -490, 4.5, 436).box(5, 20, 5, '#e8e2d4', -450, 10, 436).box(8, 3, 8, '#56788f', -450, 21, 436)
    g.box(66, 0.8, 16, '#d8d4cc', -490, 11, 439, -0.12)
    for (let i = 0; i < 24; i++) g.box(1.6, 1.6, 0.3, ['#c1121f', '#1d6fb8', '#7b3fa0'][i % 3], -515 + i * 1.6, 5 + (i % 2), 441.2, 0, 0, Math.PI / 4)
    for (let x = -550; x < -395; x += 14) g.box(7, 0.04, 0.5, '#ffffff', x, 0.14, 458)
    return g.build()
  }, [])
  useFrame((_, dt) => {
    const f = live.flying, m = plane.current, g = useGame.getState()
    const shot = live.tracer
    tracer.current.visible = !!shot && shot.until > live.clock
    if (tracer.current.visible) {
      const a = new THREE.Vector3(...shot.a), b = new THREE.Vector3(...shot.b)
      tracer.current.position.copy(a).lerp(b, 0.5)
      tracer.current.scale.z = a.distanceTo(b)
      tracer.current.lookAt(b)
    }
    rotor.current.rotation.y += dt * (f?.heli ? 28 : 1)
    if (!f?.heli) heli.current.position.set(HELI[0], 0, HELI[1])
    if (f?.heli) {
      if (g.screen !== 'play' || Math.hypot(live.player.x - f.x, live.player.z - f.z) > 40) { live.flying = null; return }
      if (g.paused || g.panel) return
      const d = Math.min(dt, 0.05)
      const stick = axis()
      if (keys.KeyZ) f.auto = true
      if (keys.Space) f.auto = false
      f.v = Math.max(-8, Math.min(32, f.v + stick.f * 12 * d - f.v * (f.auto ? 1.5 : 0.25) * d))
      f.yaw -= stick.r * 1.3 * d
      f.y = Math.max(0, Math.min(120, f.y + (keys.Space ? 11 : keys.ShiftLeft || f.auto ? -11 : 0) * d))
      if (f.y > 0.3) { f.x += Math.sin(f.yaw) * f.v * d; f.z += Math.cos(f.yaw) * f.v * d }
      f.x = Math.max(-560, Math.min(560, f.x)); f.z = Math.max(-470, Math.min(470, f.z))
      heli.current.position.set(f.x, f.y, f.z)
      heli.current.rotation.set(f.v * 0.006, f.yaw, 0, 'YXZ')
      goTo(f.x, f.z, f.yaw, f.y + 1.4)
      return
    }
    if (!f) { m.position.set(PLANE[0], 0, PLANE[1]); m.rotation.set(0, Math.PI / 2, 0); return }
    // teleporting elsewhere (menu, R) ends the flight
    if (g.screen !== 'play' || Math.hypot(live.player.x - f.x, live.player.z - f.z) > 40) { live.flying = null; return }
    if (g.paused || g.panel) return
    const d = Math.min(dt, 0.05)
    const stick = axis()
    if (keys.KeyZ) f.auto = true
    if (keys.Space) f.auto = false
    f.v = Math.max(f.auto && f.y > 0.5 ? 20 : 0, Math.min(60, f.v + ((stick.f > 0 && !f.auto ? 14 : 0) - (stick.f < 0 || f.auto ? 22 : 0) - 1) * d))
    const turn = -stick.r
    f.yaw += turn * Math.min(1, f.v / 15) * 0.8 * d
    const climb = keys.Space && f.v > 22 ? 12 : keys.ShiftLeft || f.auto || f.v < 18 ? -10 : 0
    f.y = Math.max(0, Math.min(140, f.y + climb * d))
    f.x = Math.max(-560, Math.min(560, f.x + Math.sin(f.yaw) * f.v * d))
    f.z = Math.max(-470, Math.min(470, f.z + Math.cos(f.yaw) * f.v * d))
    live.speed = f.v * 3.6
    m.position.set(f.x, f.y, f.z)
    m.rotation.set(-Math.sign(climb) * (f.y > 0.2 ? 0.15 : 0), f.yaw, -turn * (f.y > 1 ? 0.3 : 0), 'YXZ')
    goTo(f.x, f.z, f.yaw, f.y + 1.6)
  })
  return (
    <>
      <mesh geometry={ground} material={vmat} />
      <mesh ref={tracer} visible={false}><boxGeometry args={[0.18, 0.18, 1]} /><meshBasicMaterial color="#ffd257" /></mesh>
      <group ref={heli}><Copter rotor={rotor} /></group>
      <group ref={plane}>{model ? <primitive object={model} /> : <Jet />}</group>
    </>
  )
}

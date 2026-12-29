// Airport apron, terminal and a flyable aeroplane (arcade flight, no collisions).
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { live, goTo } from '../live.js'
import { keys } from '../../hooks/useKeyboard.js'
import { useGame } from '../../store/gameStore.js'
import * as THREE from 'three'
import { Kit, vmat } from './shapes.js'
import { useGlb } from './useGlb.js'

export const PLANE = [-505, 458]

// smooth airliner: turned fuselage, swept wings and tail, two engines
const hull = new THREE.LatheGeometry([[0, -8], [0.35, -7.4], [0.95, -4.5], [1.15, -1], [1.15, 4.5], [0.95, 6.4], [0.55, 7.4], [0, 7.9]].map(([r, y]) => new THREE.Vector2(r, y)), 32).rotateX(Math.PI / 2)
const slab = (points, depth) => new THREE.ExtrudeGeometry(new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y))), { depth, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.05 })
const wing = slab([[0, 1.8], [8.5, -2], [8.5, -3], [0, -1.4], [-8.5, -3], [-8.5, -2]], 0.14).rotateX(Math.PI / 2)
const tail = slab([[0, 0], [2.4, 0], [0.4, 3.2], [-0.5, 3.2]], 0.14).rotateY(-Math.PI / 2)

const Part = ({ geometry, color, at, scale, children }) => <mesh geometry={geometry} position={at} scale={scale} castShadow>{children}<meshStandardMaterial color={color} metalness={0.4} roughness={0.3} /></mesh>

function Jet() {
  return (
    <group position={[0, 2.4, 0]}>
      <Part geometry={hull} color="#eef1f5" />
      <Part geometry={wing} color="#c9ced6" at={[0, -0.35, 0]} />
      <Part geometry={wing} color="#c9ced6" at={[0, 0.2, -6.2]} scale={0.38} />
      <Part geometry={tail} color="#c1121f" at={[0.07, 0.6, -7.2]} />
      {[-3.2, 3.2].map((x) => <Part key={x} color="#4a5563" at={[x, -1, -0.2]}><cylinderGeometry args={[0.55, 0.45, 2, 24]} onUpdate={(g) => g.userData.t || (g.rotateX(Math.PI / 2), (g.userData.t = 1))} /></Part>)}
      {Array.from({ length: 16 }, (_, i) => [-1.14, 1.14].map((x) => <mesh key={i + ':' + x} position={[x, 0.28, 4.4 - i * 0.55]}><boxGeometry args={[0.05, 0.22, 0.18]} /><meshBasicMaterial color="#1b2a3a" /></mesh>))}
      <mesh position={[0, 0.55, 6.5]}><boxGeometry args={[1.3, 0.35, 0.7]} /><meshStandardMaterial color="#0c141d" metalness={0.7} roughness={0.1} /></mesh>
      {[[0, 5], [-1.4, -1], [1.4, -1]].map(([x, z]) => <group key={x} position={[x, -1.6, z]}><mesh><boxGeometry args={[0.15, 1.2, 0.15]} /><meshStandardMaterial color="#666666" /></mesh><mesh position={[0, -0.55, 0]} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.28, 0.28, 0.3, 16]} /><meshStandardMaterial color="#15161a" /></mesh></group>)}
    </group>
  )
}

export default function Airport() {
  const plane = useRef()
  const model = useGlb('plane', 16)
  const ground = useMemo(() => {
    const g = new Kit().box(170, 0.08, 16, '#3b3d42', -475, 0.08, 458).box(60, 9, 10, '#c9d6df', -490, 4.5, 436).box(5, 20, 5, '#e8e2d4', -450, 10, 436).box(8, 3, 8, '#56788f', -450, 21, 436)
    for (let x = -550; x < -395; x += 14) g.box(7, 0.04, 0.5, '#ffffff', x, 0.14, 458)
    return g.build()
  }, [])
  useFrame((_, dt) => {
    const f = live.flying, m = plane.current, g = useGame.getState()
    if (!f) { m.position.set(PLANE[0], 0, PLANE[1]); m.rotation.set(0, Math.PI / 2, 0); return }
    // teleporting elsewhere (menu, R) ends the flight
    if (g.screen !== 'play' || Math.hypot(live.player.x - f.x, live.player.z - f.z) > 40) { live.flying = null; return }
    if (g.paused || g.panel) return
    const d = Math.min(dt, 0.05)
    f.v = Math.max(0, Math.min(60, f.v + ((keys.KeyW ? 14 : 0) - (keys.KeyS ? 22 : 0) - 1) * d))
    const turn = (keys.KeyA ? 1 : 0) - (keys.KeyD ? 1 : 0)
    f.yaw += turn * Math.min(1, f.v / 15) * 0.8 * d
    const climb = keys.Space && f.v > 22 ? 12 : keys.ShiftLeft || f.v < 18 ? -10 : 0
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
      <group ref={plane}>{model ? <primitive object={model} /> : <Jet />}</group>
    </>
  )
}

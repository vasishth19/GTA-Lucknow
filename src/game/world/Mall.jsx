// A walk-in mall interior, placed far from the city map.
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { useFrame, useThree } from '@react-three/fiber'
import { RigidBody, CuboidCollider } from '@react-three/rapier'
import Character from '../player/Character.jsx'
import { useGame } from '../../store/gameStore.js'
import { COUNTERS, LABELS } from '../../data/places.js'
import { canvasTex } from './textures.js'

const Box = ({ at, size, color }) => <mesh position={at} receiveShadow><boxGeometry args={size} /><meshStandardMaterial color={color} roughness={0.35} /></mesh>
const WALLS = [[[2500, 3, 2482], [32, 6, 0.5]], [[2500, 3, 2518], [32, 6, 0.5]], [[2484, 3, 2500], [0.5, 6, 36]], [[2516, 3, 2500], [0.5, 6, 36]]]

// platform, track, canopy and a train that pulls in and leaves
function Platform() {
  const train = useRef()
  const name = useGame((s) => s.indoorName) || 'Lucknow'
  const board = useMemo(() => canvasTex(512, 96, (g) => { g.fillStyle = '#f4c20d'; g.fillRect(0, 0, 512, 96); g.fillStyle = '#111111'; g.font = 'bold 36px sans-serif'; g.textAlign = 'center'; g.fillText(name.toUpperCase(), 256, 60, 490) }), [name])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime % 36
    const x = t < 9 ? -45 * (1 - t / 9) ** 3 : t > 24 ? 45 * Math.min(1, (t - 24) / 9) ** 3 : 0
    train.current.position.x = 2500 + x
    train.current.position.y = x ? Math.sin(t * 22) * 0.015 : 0
    train.current.visible = Math.abs(x) < 28
  })
  return (
    <>
      <Box at={[2500, 0.02, 2485.5]} size={[31, 0.04, 4]} color="#4a4038" />
      {[2484.8, 2486.2].map((z) => <Box key={z} at={[2500, 0.1, z]} size={[31, 0.12, 0.12]} color="#8a8f96" />)}
      <Box at={[2500, 0.06, 2488.2]} size={[31, 0.05, 0.4]} color="#f2c230" />
      <group ref={train}>
        {[-9, 0, 9].map((x) => (
          <group key={x} position={[x, 0, 2485.5]}>
            <Box at={[0, 1.9, 0]} size={[8.6, 2.6, 2.6]} color="#1f4f8b" />
            <Box at={[0, 2.3, 0]} size={[8.1, 0.8, 2.64]} color="#cfe3f2" />
            <Box at={[0, 1.4, 0]} size={[8.62, 0.18, 2.66]} color="#f1ead8" />
            <Box at={[0, 3.3, 0]} size={[8.4, 0.25, 2.2]} color="#9aa0a8" />
            {[-3, 3].map((w) => <Box key={w} at={[w, 0.4, 0]} size={[1.6, 0.55, 2]} color="#1c1d21" />)}
          </group>
        ))}
      </group>
      {[-12, -4, 4, 12].map((x) => <Box key={x} at={[2500 + x, 2.5, 2489.2]} size={[0.25, 5, 0.25]} color="#8c2f25" />)}
      <Box at={[2500, 5.1, 2488]} size={[30, 0.2, 4]} color={/aishbagh/i.test(name) ? '#1683c4' : '#8c2f25'} />
      {Array.from({ length: 31 }, (_, i) => <Box key={i} at={[2485 + i, 0.25, 2487.8]} size={[1, 0.5, 0.2]} color={i % 2 ? '#c8332b' : '#f4f1ea'} />)}
      <sprite position={[2500, 4.2, 2490]} scale={[9, 1.7, 1]}><spriteMaterial map={board} /></sprite>
      {[-6, 5].map((x, i) => <group key={x}><Box at={[2500 + x, 0.45, 2494]} size={[3, 0.15, 0.7]} color="#6b4a32" /><group position={[2500 + x, 0, 2489.8]} rotation-y={Math.PI}><Character look={i + 2} /></group></group>)}
    </>
  )
}

// soft studio reflections so glass and metal stop looking flat
function Reflections() {
  const { gl, scene } = useThree()
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl)
    const env = pm.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = env
    scene.environmentIntensity = 0.3
    return () => { scene.environment = null; env.dispose(); pm.dispose() }
  }, [gl, scene])
  return null
}

const Glass = ({ at, size }) => <mesh position={at}><boxGeometry args={size} /><meshPhysicalMaterial color="#bfe3f0" transparent opacity={0.28} roughness={0.05} metalness={0.4} depthWrite={false} /></mesh>

// tiled floor, shop fronts, upper gallery with glass railing and planters
function Atrium() {
  const tiles = useMemo(() => {
    const t = canvasTex(256, 256, (g) => { g.fillStyle = '#e9e4da'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#b9b2a4'; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256) })
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(16, 18)
    return t
  }, [])
  return (
    <>
      <mesh position={[2500, 0.012, 2500]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[31.5, 35.5]} /><meshStandardMaterial map={tiles} roughness={0.12} metalness={0.25} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box at={[2500 + s * 14.4, 3.7, 2500]} size={[2.8, 0.25, 35]} color="#d9d2c5" />
          <Glass at={[2500 + s * 13, 4.4, 2500]} size={[0.08, 1.1, 35]} />
          {[-12, -4, 4, 12].map((z) => <group key={z}><Box at={[2500 + s * 15.6, 1.8, 2500 + z]} size={[0.2, 3.4, 6]} color="#1d2430" /><Glass at={[2500 + s * 15.4, 1.8, 2500 + z]} size={[0.06, 3, 5.6]} /><Box at={[2500 + s * 15.6, 5.3, 2500 + z]} size={[0.2, 2.2, 5.6]} color="#ffd9a0" /></group>)}
        </group>
      ))}
      {[2494, 2506].map((z) => <group key={z}><mesh position={[2500, 0.4, z]} castShadow><cylinderGeometry args={[0.6, 0.45, 0.8, 24]} /><meshStandardMaterial color="#8a8f96" metalness={0.7} roughness={0.25} /></mesh><mesh position={[2500, 1.5, z]} castShadow><icosahedronGeometry args={[0.85, 2]} /><meshStandardMaterial color="#2f6b3a" roughness={0.9} /></mesh></group>)}
    </>
  )
}

function Classroom() {
  return (
    <>
      <Box at={[2500, 2.6, 2482.4]} size={[12, 3, 0.15]} color="#1f4a3a" />
      {[0, 1, 2, 3].flatMap((row) => [-5, -2, 2, 5].map((x) => <group key={row + ':' + x} position={[2500 + x, 0, 2489 + row * 4.5]}><Box at={[0, 0.8, 0]} size={[1.6, 0.08, 0.8]} color="#8a5a36" /><Box at={[0, 0.4, 0]} size={[1.4, 0.8, 0.08]} color="#4a4f58" /><Box at={[0, 0.45, 0.8]} size={[1, 0.08, 0.5]} color="#5b3a24" /></group>))}
    </>
  )
}

export default function Mall() {
  const kind = useGame((s) => s.indoor) || 'mall'
  const signs = useMemo(() => LABELS[kind].map((name) => canvasTex(256, 64, (g) => {
    g.fillStyle = '#22304a'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#ffd86b'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.fillText(name, 128, 42, 240)
  })), [kind])
  return (
    <>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[16, 0.5, 18]} position={[2500, -0.5, 2500]} />
        {WALLS.map(([at, size], i) => <CuboidCollider key={i} args={size.map((v) => v / 2)} position={at} />)}
      </RigidBody>
      <Box at={[2500, -0.05, 2500]} size={[32, 0.1, 36]} color="#d8d2c4" />
      {WALLS.map(([at, size], i) => <Box key={i} at={at} size={size} color="#efe6d6" />)}
      <Box at={[2500, 1.5, 2517.6]} size={[3, 3, 0.2]} color="#3f9ddb" />
      {COUNTERS.map((c, i) => {
        const side = Math.sign(c.at[0] - 2500)
        return (
          <group key={c.item} position={[c.at[0] + side * 2.5, 0, c.at[1]]}>
            <Box at={[0, 0.55, 0]} size={[1.2, 1.1, 4]} color="#7a4b33" />
            <sprite position={[0, 3.2, 0]} scale={[3.6, 0.9, 1]}><spriteMaterial map={signs[i]} /></sprite>
            <group position={[side * 1.3, 0, 0]} rotation-y={-side * Math.PI / 2}><Character look={(i % 4) + 1} /></group>
          </group>
        )
      })}
      <Reflections />
      {kind === 'mall' && <Atrium />}
      {kind === 'college' && <Classroom />}
      {kind === 'rail' && <Platform />}
      <pointLight position={[2500, 7, 2492]} intensity={120} />
      <pointLight position={[2500, 7, 2508]} intensity={120} />
    </>
  )
}

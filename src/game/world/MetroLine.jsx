// 3D Red Line you can drive: detailed train, viaduct, stations, city below. Also station lift cabins.
import { useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RigidBody, CuboidCollider } from '@react-three/rapier'
import { live, goTo } from '../live.js'
import { RED_LINE, PLAYABLE } from '../../data/metro.js'
import { canvasTex } from './textures.js'
import { useGlb } from './useGlb.js'

export const LINE_X = 4000
export const GAP = 400
const round = new RoundedBoxGeometry(1, 1, 1, 4, 0.18)
const Box = ({ at, size, color, metal = 0.1, rough = 0.6, soft, ...p }) => (
  <mesh position={at} scale={size} geometry={soft ? round : undefined} castShadow receiveShadow {...p}>
    {!soft && <boxGeometry />}<meshStandardMaterial color={color} metalness={metal} roughness={rough} />
  </mesh>
)

function Coach({ x, nose }) {
  return (
    <group position={[x, 0, 0]}>
      <Box soft at={[0, 2.1, 0]} size={[15.4, 3, 3]} color="#dfe3e8" metal={0.45} rough={0.28} />
      <Box at={[0, 2.5, 0]} size={[14.6, 1.1, 3.02]} color="#101a24" metal={0.6} rough={0.1} />
      <Box at={[0, 1.55, 0]} size={[15, 0.22, 3.03]} color="#c1121f" />
      <Box at={[0, 1.3, 0]} size={[15, 0.1, 3.03]} color="#1d4e89" />
      {[-5, 0, 5].map((dx) => <group key={dx}><Box at={[dx, 1.95, 0]} size={[1.7, 2.3, 3.05]} color="#b9c0c9" metal={0.5} rough={0.3} /><Box at={[dx, 2.4, 0]} size={[1.4, 1.1, 3.07]} color="#14202c" metal={0.6} rough={0.1} /><Box at={[dx, 1.95, 0]} size={[0.05, 2.3, 3.09]} color="#333a44" /></group>)}
      <Box soft at={[0, 3.75, 0]} size={[9, 0.45, 2]} color="#8d949d" />
      {[-5, 5].map((bx) => <group key={bx}><Box at={[bx, 0.55, 0]} size={[3.4, 0.35, 2]} color="#2b2f36" />{[-1.1, 1.1].flatMap((dx) => [-1, 1].map((s) => <mesh key={dx + ':' + s} position={[bx + dx, 0.45, s * 0.85]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.45, 0.45, 0.18, 20]} /><meshStandardMaterial color="#565c66" metalness={0.7} roughness={0.35} /></mesh>))}</group>)}
      {nose !== 0 && <group position={[nose * 7.8, 0, 0]}>
        <Box soft at={[0, 1.9, 0]} size={[1.8, 2.8, 3]} color="#d3121f" metal={0.35} rough={0.2} />
        <Box soft at={[nose * 0.62, 2.45, 0]} size={[0.7, 1.9, 1.7]} color="#0a0c10" metal={0.6} rough={0.1} />
        <Box at={[nose * 0.75, 2.55, 0]} size={[0.35, 1.1, 2.4]} color="#0c141d" metal={0.7} rough={0.08} />
        {[-0.9, 0.9].map((z) => <mesh key={z} position={[nose * 0.92, 1.3, z]}><sphereGeometry args={[0.14, 12, 12]} /><meshBasicMaterial color="#fff6c8" /></mesh>)}
      </group>}
    </group>
  )
}

const nameTex = (text) => canvasTex(512, 96, (g) => { g.fillStyle = '#0b3d6e'; g.fillRect(0, 0, 512, 96); g.fillStyle = '#ffffff'; g.font = 'bold 38px sans-serif'; g.textAlign = 'center'; g.fillText(text, 256, 60, 490) })

function Station({ i }) {
  const tex = useMemo(() => nameTex('Ⓜ ' + RED_LINE[i]), [i])
  return (
    <group position={[LINE_X + i * GAP, 8, 0]}>
      <Box at={[0, 0.5, -4]} size={[56, 1, 4]} color="#c9c3b8" />
      <Box at={[0, 1.02, -2.2]} size={[56, 0.04, 0.35]} color="#f2c230" />
      {[-24, -12, 0, 12, 24].map((x) => <Box key={x} at={[x, 3.5, -5.3]} size={[0.3, 5, 0.3]} color="#d8dde2" metal={0.6} />)}
      {[-28, -21, -14, -7, 0, 7, 14, 21, 28].map((x) => <mesh key={x} position={[x, 2, -0.5]} rotation-y={Math.PI / 2}><torusGeometry args={[6, 0.18, 8, 32, Math.PI]} /><meshStandardMaterial color="#b3131c" metalness={0.4} roughness={0.35} /></mesh>)}
      <Box at={[0, 8, -0.5]} size={[58, 0.15, 4]} color="#9ea4ab" metal={0.5} />
      <Box at={[32, 3.5, -5]} size={[3, 9, 3]} color="#8fd0e8" metal={0.5} rough={0.15} />
      <sprite position={[0, 8, -4]} scale={[13, 2.4, 1]}><spriteMaterial map={tex} /></sprite>
    </group>
  )
}

export default function MetroLine() {
  const train = useRef(), track = useRef(), cab = useRef()
  const [near, setNear] = useState(-1)
  const model = useGlb('metro', 48)
  const lift = useMemo(() => nameTex('LIFT ↑ Metro'), [])
  const town = useMemo(() => Array.from({ length: 70 }, (_, i) => ({ x: (i % 35) * 24 - 408, z: (i < 35 ? -1 : 1) * (22 + ((i * 37) % 30)), h: 5 + ((i * 53) % 17), c: ['#c99a78', '#b5b0a3', '#d8c4a0', '#9fae9b', '#b98270'][i % 5] })), [])
  useFrame(() => {
    const p = live.player, r = live.ride
    const door = PLAYABLE.find((s) => Math.hypot(s.door[0] - 5.5 - p.x, s.door[1] + 2 - p.z) < 30)
    cab.current.visible = !!door
    if (door) cab.current.position.set(door.door[0] - 5.5, r?.lift ? p.y + 1.2 : 1.3, door.door[1] + 2)
    const t = live.train
    train.current.visible = track.current.visible = !!t
    const i = t ? Math.round((t.x - LINE_X) / GAP) : -1
    if (i !== near) setNear(i)
    if (!t) return
    train.current.position.set(t.x, 8.7, 0)
    track.current.position.x = Math.round(t.x / 24) * 24
    goTo(t.x, 0, live.camYaw, 10.5)
  })
  return (
    <>
      <RigidBody type="fixed" colliders={false}>
        {PLAYABLE.map((s) => <CuboidCollider key={s.name} args={[7, 0.15, 5]} position={[s.door[0], 5.9, s.door[1] + 5]} />)}
      </RigidBody>
      {PLAYABLE.map((s) => <Box key={s.name} at={[s.door[0], 5.9, s.door[1] + 5]} size={[14, 0.3, 10]} color="#b9b4aa" />)}
      <group ref={cab} visible={false}><Box soft at={[0, 0, 0]} size={[2, 2.4, 2]} color="#cfe9f5" metal={0.5} rough={0.2} /></group>
      {PLAYABLE.map((s) => <sprite key={s.name} position={[s.door[0] - 5.5, 8.6, s.door[1] + 2]} scale={[4, 0.8, 1]}><spriteMaterial map={lift} /></sprite>)}
      {[near - 1, near, near + 1].filter((i) => near >= 0 && i >= 0 && i < RED_LINE.length).map((i) => <Station key={i} i={i} />)}
      <group ref={train} visible={false}>
        {model ? <primitive object={model} rotation-y={Math.PI / 2} /> : [-1, 0, 1].map((n) => <Coach key={n} x={n * 15.8} nose={n} />)}
      </group>
      <group ref={track} visible={false}>
        <Box at={[0, 7.9, 0]} size={[900, 1, 5.5]} color="#aaa59a" />
        {[-0.85, 0.85].map((z) => <Box key={z} at={[0, 8.55, z]} size={[900, 0.16, 0.12]} color="#6b6f76" metal={0.8} />)}
        {Array.from({ length: 37 }, (_, i) => <Box key={i} at={[i * 24 - 432, 3.7, 0]} size={[2, 7.4, 2]} color="#9d978c" />)}
        <Box at={[0, -0.2, 0]} size={[900, 0.2, 130]} color="#5d6650" />
        <Box at={[0, -0.05, 8]} size={[900, 0.1, 9]} color="#3a3c41" />
        {town.map((b, i) => <Box key={i} at={[b.x, b.h / 2, b.z]} size={[14, b.h, 10]} color={b.c} />)}
      </group>
    </>
  )
}

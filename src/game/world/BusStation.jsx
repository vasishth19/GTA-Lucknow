// Upper deck of Alambagh bus station, with a working escalator and lift.
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RigidBody, CuboidCollider } from '@react-three/rapier'
import { live, goTo } from '../live.js'

const Box = ({ at, size, color, ...rest }) => <mesh position={at} {...rest}><boxGeometry args={size} /><meshStandardMaterial color={color} /></mesh>

export default function BusStation() {
  const cab = useRef(), steps = useRef()
  useFrame(({ clock }, dt) => {
    steps.current.children.forEach((s, i) => {
      const k = (i / 14 + clock.elapsedTime * 0.12) % 1
      s.position.set(-380, 0.2 + k * 5.4, 430 + k * 9)
    })
    const r = live.ride
    cab.current.position.y = 1.5
    if (!r) return
    r.t = Math.min(1, r.t + dt / 3)
    const at = r.from.map((v, i) => v + (r.to[i] - v) * r.t)
    if (r.lift && r.from[0] === -306) cab.current.position.y = 1.5 + at[1] - 1.2
    goTo(at[0], at[2], 0, at[1] + 0.2)
    if (r.t === 1) { live.ride = null; r.done?.() }
  })
  return (
    <>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[48, 0.25, 6]} position={[-343, 5.4, 445]} />
        <CuboidCollider args={[48, 1, 0.2]} position={[-343, 6.6, 451]} />
      </RigidBody>
      {[439.2, 450.8].map((z) => <Box key={z} at={[-343, 6.5, z]} size={[z < 445 ? 60 : 96, 0.12, 0.12]} color="#d9dde2" />)}
      <Box at={[-380, 2.75, 434.6]} size={[2.4, 0.2, 10.6]} color="#3a3f47" rotation={[-0.54, 0, 0]} />
      <group ref={steps}>{Array.from({ length: 14 }, (_, i) => <Box key={i} at={[0, 0, 0]} size={[2, 0.12, 0.55]} color="#f2d338" />)}</group>
      <mesh ref={cab} position={[-306, 1.5, 437.6]}><boxGeometry args={[2.2, 2.8, 2]} /><meshStandardMaterial color="#8fd0e8" transparent opacity={0.35} /></mesh>
      {[-1.2, 1.2].map((x) => <Box key={x} at={[-306 + x, 4.2, 438.6]} size={[0.15, 8.4, 0.15]} color="#c9ced6" />)}
    </>
  )
}

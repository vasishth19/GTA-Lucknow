// A walk-in mall interior, placed far from the city map.
import { useMemo } from 'react'
import { RigidBody, CuboidCollider } from '@react-three/rapier'
import Character from '../player/Character.jsx'
import { useGame } from '../../store/gameStore.js'
import { COUNTERS, LABELS } from '../../data/places.js'
import { canvasTex } from './textures.js'

const Box = ({ at, size, color }) => <mesh position={at} receiveShadow><boxGeometry args={size} /><meshStandardMaterial color={color} roughness={0.35} /></mesh>
const WALLS = [[[2500, 3, 2482], [32, 6, 0.5]], [[2500, 3, 2518], [32, 6, 0.5]], [[2484, 3, 2500], [0.5, 6, 36]], [[2516, 3, 2500], [0.5, 6, 36]]]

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
      <pointLight position={[2500, 7, 2492]} intensity={120} />
      <pointLight position={[2500, 7, 2508]} intensity={120} />
    </>
  )
}

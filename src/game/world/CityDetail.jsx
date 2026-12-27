// Small things that say "Indian city": overhead wires, hoardings and kites.
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RigidBody, CylinderCollider } from '@react-three/rapier'
import * as THREE from 'three'
import { Kit, vmat } from './shapes.js'
import { canvasTex } from './textures.js'
import { ROADS } from '../../data/map.js'
import { live } from '../live.js'
import { useGame } from '../../store/gameStore.js'

const WIRED = [[-230, -10, 200], [-230, 280, 390], [-450, 60, 200]] // [road x, from z, to z]
const HOARDINGS = [
  [-60, 116, 0, 'पहले चाय, फिर बात', 'NAWAB CHAI', '#b8322a'], [150, 134, Math.PI, 'मुस्कुराइए!', 'AAP LUCKNOW MEIN HAIN', '#17407a'],
  [-300, 214, 0, 'चिकनकारी महोत्सव', 'AMINABAD · THIS WEEK', '#1f5c4a'], [230, 214, 0, 'आज मैच है!', 'EKANA · 7 PM', '#6b2f7a'],
  [-160, 16, Math.PI, 'पहले आप', 'DRIVE POLITELY', '#c07a1f'],
]

export default function CityDetail() {
  const wires = useMemo(() => {
    const k = new Kit()
    for (const [x, a, b] of WIRED) {
      for (let z = a; z <= b; z += 22) {
        if (ROADS.some((r) => r.axis === 'x' && Math.abs(r.c - z) < 12)) continue
        for (const s of [-11.4, 11.4]) k.cyl(0.1, 0.14, 7, '#5b4a3a', x + s, 3.5, z, 6)
        for (let w = 0; w < 4; w++) k.box(22.8, 0.025, 0.025, '#141414', x, 6.9 - w * 0.22, z + w * 2.6, 0, (w - 1.5) * 0.09, (w % 2 ? 1 : -1) * 0.012)
        for (const s of [-11.4, 11.4]) k.box(0.025, 0.025, 22, '#141414', x + s, 6.8, z + 11)
      }
    }
    return k.build()
  }, [])
  const boards = useMemo(() => HOARDINGS.map(([x, z, ry, hi, en, bg]) => ({
    x, z, ry,
    tex: canvasTex(512, 256, (g, w, h) => {
      g.fillStyle = bg; g.fillRect(0, 0, w, h)
      g.fillStyle = '#ffd86b'; g.fillRect(0, h - 70, w, 70)
      g.textAlign = 'center'; g.textBaseline = 'middle'
      g.fillStyle = '#fff'; g.font = '800 62px "Noto Sans Devanagari", "Nirmala UI", sans-serif'; g.fillText(hi, w / 2, 90, w - 30)
      g.fillStyle = '#1b1b1b'; g.font = '700 34px "Segoe UI", sans-serif'; g.fillText(en, w / 2, h - 35, w - 30)
    }),
  })), [])
  const kites = useRef([])
  const root = useRef()
  const kiteGeo = useMemo(() => {
    const s = new THREE.Shape([new THREE.Vector2(0, 0.7), new THREE.Vector2(0.55, 0), new THREE.Vector2(0, -0.7), new THREE.Vector2(-0.55, 0)])
    return new THREE.ShapeGeometry(s)
  }, [])
  useFrame(() => {
    const h = useGame.getState().hour
    root.current.visible = h > 6 && h < 19 && useGame.getState().weather !== 'rain'
    kites.current.forEach((k, i) => {
      if (!k) return
      const t = live.clock * 0.35 + i * 2.1
      k.position.set(-440 + (i % 4) * 55 + Math.sin(t) * 9, 34 + (i % 3) * 7 + Math.sin(t * 1.7) * 4, -60 + Math.floor(i / 4) * 120 + Math.cos(t * 0.8) * 8)
      k.rotation.set(0.3, Math.sin(t) * 0.6, Math.sin(t * 2.3) * 0.35)
    })
  })
  return (
    <group>
      <mesh geometry={wires} material={vmat} />
      {boards.map((b, i) => (
        <group key={i} position={[b.x, 0, b.z]} rotation-y={b.ry}>
          <mesh position-y={6.4}><planeGeometry args={[8, 4]} /><meshBasicMaterial map={b.tex} color="#d8d8d8" /></mesh>
          {[-3, 3].map((x) => <mesh key={x} position={[x, 2.2, -0.15]}><cylinderGeometry args={[0.15, 0.15, 4.4, 8]} /><meshStandardMaterial color="#555b63" /></mesh>)}
        </group>
      ))}
      <group ref={root}>
        {Array.from({ length: 8 }, (_, i) => <mesh key={i} ref={(r) => (kites.current[i] = r)} geometry={kiteGeo}><meshBasicMaterial color={['#e8413c', '#ffd23f', '#3fc1e8', '#8ee05a'][i % 4]} side={THREE.DoubleSide} /></mesh>)}
      </group>
      <RigidBody type="fixed" colliders={false}>
        {HOARDINGS.flatMap(([x, z], i) => [-3, 3].map((dx) => <CylinderCollider key={i + ':' + dx} args={[2.2, 0.16]} position={[x + dx, 2.2, z]} />))}
      </RigidBody>
    </group>
  )
}

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RigidBody, CylinderCollider } from '@react-three/rapier'
import * as THREE from 'three'
import { LAMPS, TREES } from './layout.js'
import { Kit, vmat, glowMat } from './shapes.js'
import { night } from './Atmosphere.jsx'
import { live } from '../live.js'

function Instances({ geo, mat, items }) {
  const set = (mesh) => {
    if (!mesh) return
    const o = new THREE.Object3D()
    items.forEach(([x, z, s, r = 0], i) => {
      o.position.set(x, 0, z); o.scale.setScalar(s); o.rotation.set(0, r, 0); o.updateMatrix()
      mesh.setMatrixAt(i, o.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }
  return <instancedMesh ref={set} args={[geo, mat, items.length]} castShadow />
}

// Split into 200 m cells so off-screen cells are frustum-culled.
const cells = (list) => Object.values(list.reduce((m, it) => {
  ;(m[`${Math.floor(it[0] / 200)},${Math.floor(it[1] / 200)}`] ||= []).push(it)
  return m
}, {}))

export default function StreetLights() {
  const g = useMemo(() => ({
    pole: new Kit().cyl(0.09, 0.16, 5.4, '#23262b', 0, 2.7, 0, 6).box(0.1, 0.1, 1.4, '#23262b', 0, 5.3, 0.6).build(),
    bulb: new Kit().sphere(0.24, '#fff0c4', 0, 5.15, 1.25, 8).build(),
    tree: new Kit().cyl(0.18, 0.28, 3, '#6b4a32', 0, 1.5, 0, 6).sphere(1.8, '#3f6b3a', 0, 4, 0, 8).sphere(1.3, '#4d7d40', 1.1, 3.5, 0.4, 7).sphere(1.2, '#345c34', -1, 3.4, -0.5, 7).build(),
  }), [])
  const lamps = useMemo(() => cells(LAMPS.map(([x, z, r]) => [x, z, 1, r])), [])
  const trees = useMemo(() => cells(TREES), [])
  const lights = useRef([])
  const tick = useRef(0)
  useFrame((_, dt) => {
    if ((tick.current -= dt) > 0) return
    tick.current = 0.3
    const p = live.player
    const near = [...LAMPS].sort((a, b) => Math.hypot(a[0] - p.x, a[1] - p.z) - Math.hypot(b[0] - p.x, b[1] - p.z))
    lights.current.forEach((l, i) => {
      const [x, z, r] = near[i]
      l.position.set(x + Math.sin(r) * 1.3, 5, z + Math.cos(r) * 1.3)
      l.intensity = night.factor * 45
    })
  })
  return (
    <group>
      {lamps.map((c, i) => <group key={i}><Instances geo={g.pole} mat={vmat} items={c} /><Instances geo={g.bulb} mat={glowMat} items={c} /></group>)}
      {trees.map((c, i) => <Instances key={i} geo={g.tree} mat={vmat} items={c} />)}
      {Array.from({ length: 5 }, (_, i) => <pointLight key={i} ref={(l) => (lights.current[i] = l)} color="#ffc987" distance={26} decay={1.6} intensity={0} />)}
      <RigidBody type="fixed" colliders={false}>
        {TREES.map(([x, z, s], i) => <CylinderCollider key={i} args={[1.5 * s, 0.28 * s]} position={[x, 1.5 * s, z]} />)}
        {LAMPS.map(([x, z], i) => <CylinderCollider key={'l' + i} args={[2, 0.16]} position={[x, 2, z]} />)}
      </RigidBody>
    </group>
  )
}

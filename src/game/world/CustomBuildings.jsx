import { RigidBody, CuboidCollider } from '@react-three/rapier'
import { useAssets } from '../assets.js'

export default function CustomBuildings() {
  const list = useAssets((s) => s.buildings)
  return list.map((b) => (
    <RigidBody key={b.id} type="fixed" colliders={false} position={[b.x, 0, b.z]}>
      <primitive object={b.object} />
      <CuboidCollider args={[b.size[0] / 2, b.size[1] / 2, b.size[2] / 2]} position={[0, b.size[1] / 2, 0]} />
    </RigidBody>
  ))
}

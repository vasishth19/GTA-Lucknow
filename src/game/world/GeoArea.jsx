// Renders an imported OpenStreetMap area well away from the hand-built city.
import { useMemo } from 'react'
import * as THREE from 'three'
import { RigidBody, TrimeshCollider } from '@react-three/rapier'
import { Kit, vmat } from './shapes.js'
import { useGame } from '../../store/gameStore.js'

export const GEO_ORIGIN = [3800, 0]

export default function GeoArea() {
  const geo = useGame((s) => s.geo)
  const built = useMemo(() => {
    if (!geo) return null
    const [ox, oz] = GEO_ORIGIN
    const roads = new Kit(), blocks = new Kit()
    roads.box(1900, 0.02, 1900, '#8a8172', ox, 0.01, oz)
    for (const r of geo.roads)
      for (let i = 0; i < r.pts.length - 1; i++) {
        const [ax, az] = r.pts[i], [bx, bz] = r.pts[i + 1]
        const len = Math.hypot(bx - ax, bz - az)
        roads.box(r.width, 0.04, len + r.width * 0.5, '#35363b', ox + (ax + bx) / 2, 0.05 + r.width * 0.001, oz + (az + bz) / 2, 0, Math.atan2(bx - ax, bz - az), 0)
      }
    const colors = ['#e8d3b0', '#d9a58a', '#c9a678', '#cfd8de', '#d6b37a']
    geo.buildings.forEach((b, i) => {
      const shape = new THREE.Shape(b.ring.map(([x, z]) => new THREE.Vector2(x, -z)))
      const g = new THREE.ExtrudeGeometry(shape, { depth: b.height, bevelEnabled: false })
      g.rotateX(-Math.PI / 2)
      blocks.add(g, colors[i % colors.length], ox, 0, oz)
    })
    const mesh = geo.buildings.length ? blocks.build() : null
    const verts = mesh && new Float32Array(mesh.attributes.position.array)
    return { roads: roads.build(), mesh, verts, index: verts && new Uint32Array(verts.length / 3).map((_, i) => i) }
  }, [geo])
  if (!built) return null
  return (
    <group>
      <mesh geometry={built.roads} material={vmat} receiveShadow />
      {built.mesh && <mesh geometry={built.mesh} material={vmat} castShadow receiveShadow />}
      {built.mesh && <RigidBody type="fixed" colliders={false}><TrimeshCollider args={[built.verts, built.index]} /></RigidBody>}
    </group>
  )
}

// a clear spot on the longest road of the imported area
export function geoSpawn(geo) {
  let best = [0, 0], len = -1, yaw = 0
  for (const r of geo.roads) for (let i = 0; i < r.pts.length - 1; i++) {
    const l = Math.hypot(r.pts[i + 1][0] - r.pts[i][0], r.pts[i + 1][1] - r.pts[i][1])
    if (l > len) { len = l; yaw = Math.atan2(r.pts[i + 1][0] - r.pts[i][0], r.pts[i + 1][1] - r.pts[i][1]); best = [(r.pts[i][0] + r.pts[i + 1][0]) / 2, (r.pts[i][1] + r.pts[i + 1][1]) / 2] }
  }
  return [GEO_ORIGIN[0] + best[0], GEO_ORIGIN[1] + best[1], yaw]
}

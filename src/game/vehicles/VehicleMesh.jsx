import { useMemo } from 'react'
import * as THREE from 'three'
import { vehicleGeo, carMat, glowMat, TYPES } from './models.js'
import { canvasTex } from '../world/textures.js'
import { useAssets } from '../assets.js'
import { Kit, vmat } from '../world/shapes.js'

const glassMat = new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.35, depthWrite: false, roughness: 0.2 })

export const beamMat = new THREE.MeshBasicMaterial({
  map: canvasTex(128, 128, (g) => {
    const r = g.createRadialGradient(64, 100, 4, 64, 64, 62)
    r.addColorStop(0, 'rgba(255,232,180,0.9)')
    r.addColorStop(1, 'rgba(255,232,180,0)')
    g.fillStyle = r
    g.fillRect(0, 0, 128, 128)
  }),
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0,
})
const beamGeo = new THREE.PlaneGeometry(4.6, 9).rotateX(-Math.PI / 2)

const drivers = {}
// head-and-shoulders figure at the wheel; windows are see-through so it shows
function driverGeo(type) {
  if (drivers[type]) return drivers[type]
  const two = type === 'motorcycle' || type === 'scooter'
  const [x, y, z] = two ? [0, 1.35, -0.25] : type === 'bus' ? [-0.7, 2.1, 3.8] : type === 'auto' || type === 'erickshaw' ? [0, 1.42, 0.3] : [-0.4, type === 'suv' ? 1.5 : 1.22, 0.1]
  if (two) {
    const k = new Kit().round(0.4, 0.55, 0.26, 0.11, '#3b6ea5', 0, 1.3, -0.25).sphere(0.17, '#b07a55', 0, 1.74, -0.2, 14).dome(0.2, '#c0392b', 0, 1.76, -0.2, 14)
    for (const s of [-1, 1]) k.box(0.16, 0.15, 0.48, '#2b2d33', s * 0.17, 0.98, -0.05).box(0.14, 0.5, 0.15, '#2b2d33', s * 0.19, 0.74, 0.2).box(0.15, 0.09, 0.25, '#1d1718', s * 0.19, 0.48, 0.26).box(0.1, 0.1, 0.62, '#3b6ea5', s * 0.25, 1.33, 0.05)
    return (drivers[type] = k.build())
  }
  const k = new Kit().box(0.46, 0.5, 0.28, '#3b6ea5', x, y, z).sphere(0.18, '#b07a55', x, y + 0.45, z, 10).sphere(0.19, two ? '#c0392b' : '#1b1412', x, y + 0.52, z - 0.03, 10)
  for (const s of [-1, 1]) k.box(0.11, 0.11, 0.5, '#3b6ea5', x + s * 0.24, y + 0.02, z + 0.25)
  if (two) for (const s of [-1, 1]) k.box(0.15, 0.55, 0.18, '#2b2d33', s * 0.18, 0.8, 0.05)
  return (drivers[type] = k.build())
}

export default function VehicleMesh({ type, color, traffic, driver }) {
  const custom = useAssets((s) => (traffic && !s.traffic ? null : s.vehicles[type]))
  const clone = useMemo(() => custom?.clone(true), [custom])
  const man = (traffic || driver) && <mesh geometry={driverGeo(type)} material={vmat} />
  if (clone) return <><primitive object={clone} />{man}</>
  const g = vehicleGeo(type, color)
  return (
    <group>
      <mesh geometry={g.body} material={carMat} castShadow />
      <mesh geometry={g.lamps} material={glowMat} />
      {g.glass && <mesh geometry={g.glass} material={glassMat} />}
      {man}
      <mesh geometry={beamGeo} material={beamMat} position={[0, 0.14, TYPES[type].size[2] + 4]} />
    </group>
  )
}

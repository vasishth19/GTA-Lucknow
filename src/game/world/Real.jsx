// Phoenix Palassio and temple gateways, modelled from reference photos.
import { useMemo } from 'react'
import * as THREE from 'three'
import { SITES } from '../../data/sites.js'
import { Kit, vmat } from './shapes.js'
import { canvasTex } from './textures.js'

const CREAM = '#e3c9ab', ROOF = '#a8432f', T = '#f3e4d0'
const dome = (k, x, y, z, r) => k.cyl(r * 1.15, r * 1.15, 0.5, T, x, y, z, 24).dome(r, ROOF, x, y + 0.25, z, 24).cone(r * 0.1, r * 0.6, '#c9a227', x, y + r + 0.6, z, 8)
function palassio() {
  const k = new Kit()
  k.box(50, 13, 16, CREAM, 0, 6.5, -2).box(51, 0.6, 17, T, 0, 13.2, -2).box(51, 0.4, 17, T, 0, 5, -2)
  for (let x = -22; x <= 22; x += 3.4) if (Math.abs(x) > 8) k.arch(2, 6, '#3d5a70', x, 5.6, 6.1).box(0.6, 4.8, 0.8, T, x + 1.7, 2.4, 7)
  k.cyl(7, 7, 18, CREAM, 0, 9, 2, 32).cyl(7.4, 7.4, 0.6, T, 0, 18.2, 2, 32).cyl(10.5, 10.5, 0.5, '#8fa9b8', 0, 5.2, 3, 32)
  for (let i = -3; i <= 3; i++) k.box(1, 1.4, 0.3, '#2f4150', Math.sin(i * 0.3) * 7.05, 15, 2 + Math.cos(i * 0.3) * 7.05, 0, i * 0.3)
  for (const x of [-24, -13, 13, 24]) {
    k.cyl(3, 3.2, 14, CREAM, x, 7, 6, 20).cyl(3.6, 3.6, 0.5, T, x, 10, 6, 20)
    for (let i = 0; i < 8; i++) k.cyl(0.25, 0.25, 4, T, x + Math.cos(i * 0.785) * 2.4, 16, 6 + Math.sin(i * 0.785) * 2.4, 8)
    dome(k, x, 18.2, 6, 2.9)
  }
  return k.build()
}
function temple() {
  const k = new Kit(), O = '#e2653a'
  for (const x of [-6, 6]) k.cyl(0.6, 0.7, 6, '#c2452c', x, 3, 5, 14).box(1.8, 1, 1.8, T, x, 0.5, 5)
  k.box(14, 2.4, 1.2, O, 0, 7.2, 5).box(14.8, 0.4, 1.6, T, 0, 8.5, 5).box(14.8, 0.3, 1.6, '#c2452c', 0, 6, 5)
  for (let x = -6.5; x <= 6.5; x += 0.55) k.sphere(0.22, ['#ff9d00', '#d62839', '#fff1c4'][Math.round(x * 2 + 20) % 3], x, 5.75, 5.7, 6)
  k.box(9, 4.5, 6, '#f7efe0', 0, 2.25, -2).arch(2.6, 3.6, '#4a1c12', 0, 0, 1.1)
  const spire = new THREE.LatheGeometry([[2.6, 0], [2.5, 1.5], [1.9, 3.6], [0.9, 5.4], [0.25, 6.3], [0, 6.4]].map((p) => new THREE.Vector2(...p)), 16)
  k.add(spire, '#fbf8f0', 0, 4.5, -2).cone(0.3, 1.4, '#c9a227', 0, 11.4, -2, 8).box(0.08, 2, 0.08, '#999999', 0, 12.6, -2).box(1.2, 0.7, 0.05, '#ff7b00', 0.6, 13.2, -2)
  return k.build()
}
const NAMES = { phoenix: 'PHOENIX PALASSIO', mankameshwar: 'मनकामेश्वर मन्दिर द्वार', chandrika: 'माँ चन्द्रिका देवी' }

export default function Real() {
  const items = useMemo(() => SITES.map((s) => ({
    ...s,
    geo: s.id === 'phoenix' ? palassio() : temple(),
    tex: canvasTex(512, 72, (g) => { g.fillStyle = '#6b2418'; g.fillRect(0, 0, 512, 72); g.fillStyle = '#ffe9b0'; g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; g.fillText(NAMES[s.id], 256, 50, 490) }),
  })), [])
  return items.map((s) => (
    <group key={s.id} position={[s.x, 0, s.z]} rotation-y={s.ry}>
      <mesh geometry={s.geo} material={vmat} castShadow receiveShadow />
      <mesh position={s.id === 'phoenix' ? [0, 6.4, 13.6] : [0, 7.2, 5.65]}><planeGeometry args={[12, 1.7]} /><meshBasicMaterial map={s.tex} /></mesh>
    </group>
  ))
}

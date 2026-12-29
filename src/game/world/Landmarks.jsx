// Original stylised models of real Lucknow landmarks. They are recognisable
// interpretations, not survey-accurate replicas.
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { RigidBody, CuboidCollider, CylinderCollider } from '@react-three/rapier'
import { Kit, vmat, glowMat } from './shapes.js'
import { signTex, canvasTex } from './textures.js'
import { useGame } from '../../store/gameStore.js'

const Sign = ({ at, w = 8, hi, en, ry = 0, bg = '#17407a' }) => (
  <mesh position={at} rotation-y={ry}>
    <planeGeometry args={[w, w / 4]} />
    <meshBasicMaterial map={signTex(hi, en, bg)} side={THREE.DoubleSide} />
  </mesh>
)
const Solid = ({ boxes }) => (
  <RigidBody type="fixed" colliders={false}>
    {boxes.map(([x, z, w, d, h = 8], i) => <CuboidCollider key={i} args={[w / 2, h / 2, d / 2]} position={[x, h / 2, z]} />)}
  </RigidBody>
)
function Model({ make, solid = [], children }) {
  const geo = useMemo(() => make(new Kit()).build(), [make])
  return (
    <group>
      <mesh geometry={geo} material={vmat} castShadow receiveShadow />
      {children}
      {solid.length > 0 && <Solid boxes={solid} />}
    </group>
  )
}

// ---------- Old Lucknow ----------
const STONE = '#cfa676', DARK = '#7c5a3c', CREAM = '#e6cfa5'

const rumi = (k) => {
  const X = -450, Z = -40
  // gate wall with a tall pointed opening spanning the road (runs east-west)
  const s = new THREE.Shape()
  s.moveTo(-15, 0); s.lineTo(-15, 15); s.quadraticCurveTo(-14, 25, 0, 29); s.quadraticCurveTo(14, 25, 15, 15); s.lineTo(15, 0)
  s.lineTo(8.6, 0); s.lineTo(8.6, 9); s.quadraticCurveTo(8, 17, 0, 19); s.quadraticCurveTo(-8, 17, -8.6, 9); s.lineTo(-8.6, 0); s.closePath()
  k.add(new THREE.ExtrudeGeometry(s, { depth: 6, bevelEnabled: false }), STONE, X, 0, Z - 3)
  // ring of flower-bud finials along the great arch
  for (let i = 0; i <= 26; i++) {
    const a = (i / 26) * Math.PI
    k.cone(0.55, 2, CREAM, X - Math.cos(a) * 13.2, 14.6 + Math.sin(a) * 14, Z, 6)
  }
  for (const sx of [-1, 1]) {
    k.cyl(2.3, 2.7, 22, STONE, X + sx * 14.6, 11, Z, 8)
    for (const y of [7, 14, 22]) k.cyl(3, 3, 0.5, CREAM, X + sx * 14.6, y, Z, 8)
    k.chhatri(X + sx * 14.6, 22.2, Z, 1.6, CREAM, DARK)
    for (const f of [-1, 1]) for (const y of [2, 9]) k.arch(1.6, 3.2, DARK, X + sx * 11.5, y, Z + f * 3.02 - (f < 0 ? 0.1 : 0))
  }
  k.chhatri(X, 28.6, Z, 2, CREAM, DARK)
  return k
}

const imambara = (k) => {
  const X = -530, Z = -95 // main hall faces east (+x)
  k.box(20, 13, 56, STONE, X, 6.5, Z)
  k.box(21, 0.8, 58, CREAM, X, 13.4, Z)
  for (let i = -4; i <= 4; i++) {
    k.arch(4.2, 7.2, DARK, X + 10, 0.2, Z + i * 6, Math.PI / 2, 0.15)
    k.arch(3, 3.6, DARK, X + 10, 8.6, Z + i * 6, Math.PI / 2, 0.15)
    k.arch(2.4, 2.8, CREAM, X + 9.4, 13.8, Z + i * 6, Math.PI / 2, 0.8)
  }
  for (let i = -4.5; i <= 4.5; i++) k.cone(0.4, 2.2, CREAM, X + 10, 15, Z + i * 6, 6)
  for (const dz of [-28, -12, 12, 28]) k.chhatri(X + 7, 13.8, Z + dz, 1.5, CREAM, STONE)
  // Asfi mosque with two minarets, on a plinth north of the hall
  const mz = Z - 33
  k.box(16, 7, 7, CREAM, X, 3.5, mz)
  for (const dx of [-5, 0, 5]) k.sphere(dx ? 2.2 : 2.9, '#f1e6d0', X + dx, 7.6, mz, 12)
  for (const dx of [-10, 10]) { k.cyl(0.9, 1.2, 21, STONE, X + dx, 10.5, mz, 8); k.chhatri(X + dx, 21, mz, 1.1, CREAM, DARK) }
  // courtyard lawns
  k.box(26, 0.14, 40, '#4f7a44', -503, 0.07, Z)
  k.box(5, 0.18, 40, '#b9a488', -503, 0.09, Z)
  return k
}

const chhota = (k) => {
  const X = -505, Z = 45
  k.box(18, 9, 24, '#efe9dc', X, 4.5, Z)
  for (let i = -2; i <= 2; i++) k.arch(3, 6, '#4a5a52', X + 9, 0.2, Z + i * 4.6, Math.PI / 2, 0.15)
  k.box(19, 0.7, 25, '#d9b64a', X, 9.3, Z)
  k.cyl(4.2, 4.2, 2.6, '#efe9dc', X, 10.9, Z, 14)
  k.sphere(4.8, '#e0ad2e', X, 14.6, Z, 16).cone(0.5, 3.6, '#e0ad2e', X, 20.4, Z)
  for (const [dx, dz] of [[-8, -11], [8, -11], [-8, 11], [8, 11]]) k.chhatri(X + dx, 9.6, Z + dz, 1.2, '#efe9dc', '#e0ad2e')
  k.box(20, 0.1, 6, '#3d7a8a', -481, 0.1, Z)
  return k
}

const clockTower = (k) => {
  const X = -418, Z = 45
  k.box(10, 2, 10, '#b88a62', X, 1, Z)
  k.box(6, 20, 6, '#9c4a36', X, 12, Z)
  for (const y of [8, 15, 22]) k.box(7, 0.6, 7, CREAM, X, y, Z)
  for (const [dx, dz, r] of [[3.05, 0, Math.PI / 2], [-3.25, 0, Math.PI / 2], [0, 3.05, 0], [0, -3.25, 0]]) { k.arch(2.6, 5, '#3c2a22', X + dx, 2.2, Z + dz, r); k.arch(2, 4, '#3c2a22', X + dx, 9, Z + dz, r) }
  k.box(7.4, 6, 7.4, '#a8553f', X, 25.3, Z)
  k.box(8, 0.6, 8, CREAM, X, 28.6, Z)
  k.chhatri(X, 28.9, Z, 2.4, CREAM, '#b08a3a')
  return k
}

function ClockFaces() {
  const hands = useRef([])
  const face = useMemo(() => canvasTex(256, 256, (g) => {
    g.fillStyle = '#f7f1df'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill()
    g.lineWidth = 10; g.strokeStyle = '#222'; g.stroke()
    g.fillStyle = '#222'
    for (let i = 0; i < 12; i++) { g.save(); g.translate(128, 128); g.rotate((i * Math.PI) / 6); g.fillRect(-4, -112, 8, i % 3 ? 14 : 28); g.restore() }
  }), [])
  useFrame(() => {
    const h = useGame.getState().hour
    hands.current.forEach(([hr, mn]) => { hr.rotation.z = -((h % 12) / 12) * Math.PI * 2; mn.rotation.z = -(h % 1) * Math.PI * 2 })
  })
  return [[3.75, 0, Math.PI / 2], [-3.75, 0, -Math.PI / 2], [0, 3.75, 0], [0, -3.75, Math.PI]].map(([dx, dz, r], i) => (
    <group key={i} position={[-418 + dx, 25.3, 45 + dz]} rotation-y={r}>
      <mesh><circleGeometry args={[2.4, 28]} /><meshBasicMaterial map={face} /></mesh>
      {[0, 1].map((j) => (
        <group key={j} position-z={0.05 + j * 0.02} ref={(g) => g && ((hands.current[i] ||= [])[j] = g)}>
          <mesh position-y={j ? 0.95 : 0.65}><planeGeometry args={[j ? 0.1 : 0.2, j ? 1.9 : 1.3]} /><meshBasicMaterial color="#111" /></mesh>
        </group>
      ))}
    </group>
  ))
}

// ---------- Fictional Bhool Bhulaiya maze ----------
const MAZE = ['###########', '#...#.....#', '#.#.#.###.#', '#.#...#...#', '#.#####.#.#', '#.....#.#.#', '#####.#.#.#', '#.....#...#', '#.#######.#', '..#.......#', '###########']
export const mazeCells = []
MAZE.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === '#') mazeCells.push([-495 - c * 4, -55 + r * 4]) }))
// entrance is the gap on the east side (column 0, row 9); wallet sits at column 9, row 7
const maze = (k) => {
  mazeCells.forEach(([x, z]) => { k.box(4, 3.4, 4, '#b79266', x, 1.7, z); k.box(4.2, 0.4, 4.2, '#8a6a48', x, 3.5, z) })
  return k
}

// ---------- Charbagh ----------
const RED = '#a9432f', WHITE = '#f0e7d8'
const charbagh = (k) => {
  const X = -165, Z = 285
  k.box(84, 12, 16, RED, X, 6, Z)
  k.box(86, 0.7, 17, WHITE, X, 12.3, Z).box(86, 0.4, 17, WHITE, X, 7.2, Z)
  for (let i = -6; i <= 6; i++) {
    if (Math.abs(i) < 2) continue
    k.arch(4.6, 6.6, WHITE, X + i * 6, 0, Z - 8.15, 0, 0.1).arch(3.6, 5.8, '#3a1d18', X + i * 6, 0, Z - 8.25, 0, 0.1)
    k.arch(2.6, 3.4, WHITE, X + i * 6, 7.8, Z - 8.15).arch(1.8, 2.8, '#3a1d18', X + i * 6, 7.8, Z - 8.25)
  }
  k.box(22, 18, 19, RED, X, 9, Z - 1)
  k.arch(13, 14, WHITE, X, 0, Z - 10.7).arch(11, 12.6, '#2c1612', X, 0, Z - 10.8)
  k.box(23, 0.8, 20, WHITE, X, 18.3, Z - 1)
  k.sphere(4.6, WHITE, X, 20, Z - 1, 16).cone(0.4, 3, '#d9b64a', X, 26, Z - 1)
  for (const dx of [-42, -26, -13, 13, 26, 42]) {
    k.cyl(1.7, 1.9, 19, RED, X + dx, 9.5, Z - 8, 8).cyl(2.1, 2.1, 0.5, WHITE, X + dx, 13, Z - 8, 8).cyl(2.1, 2.1, 0.5, WHITE, X + dx, 19, Z - 8, 8)
    k.chhatri(X + dx, 19.2, Z - 8, 1.6, WHITE, RED)
  }
  k.box(100, 0.1, 30, '#8f8a82', X, 0.05, 260)
  for (let i = 0; i < 14; i++) k.box(0.8, 0.5, 0.4, ['#7a3b2e', '#2e4a6b', '#3c3c3c'][i % 3], X - 30 + i * 4.3, 0.35, 262 + (i % 3))
  return k
}

// ---------- Alambagh bus terminal ----------
const terminal = (k) => {
  k.box(112, 0.1, 62, '#77736c', -343, 0.05, 440)
  k.box(104, 11, 10, '#d9d4c8', -343, 5.5, 466)
  for (let i = -5; i <= 5; i++) k.box(6, 3, 0.2, '#355a74', -343 + i * 9, 6.6, 460.9).box(5, 3.2, 0.2, '#27343c', -343 + i * 9, 1.6, 460.9)
  k.box(96, 0.5, 12, '#1f6fa8', -343, 5.4, 445)
  for (let x = -390; x <= -296; x += 11.75) k.cyl(0.25, 0.25, 5.2, '#e8e8e8', x, 2.6, 449, 8)
  for (let x = -384; x <= -302; x += 16.4) k.box(0.25, 0.06, 14, '#f2d338', x, 0.12, 430)
  return k
}

// ---------- Hazratganj ----------
const ganj = (k) => {
  for (let x = -84; x <= 84; x += 24) for (const s of [-1, 1]) {
    const z = s * 9
    k.cyl(0.14, 0.24, 4.4, '#111214', x + 6, 2.2, z, 8).box(1.7, 0.1, 0.1, '#111214', x + 6, 4.3, z)
    for (const dx of [-0.8, 0.8]) k.cyl(0.24, 0.16, 0.5, '#f3d58b', x + 6 + dx, 4.0, z, 8).cone(0.3, 0.25, '#111214', x + 6 + dx, 4.4, z)
    k.box(1.8, 0.12, 0.5, '#5a3d28', x - 4, 0.6, s * 11).box(1.8, 0.5, 0.1, '#5a3d28', x - 4, 0.95, s * 11.25)
  }
  for (const x of [-18, 30]) k.cyl(0.1, 0.1, 3, '#111214', x, 1.5, -9.4).cyl(0.1, 0.1, 3, '#111214', x + 5, 1.5, -9.4)
  return k
}

// ---------- Gomti Nagar ----------
const SAND = '#c8a184', PINK = '#b9866c'
const ambedkar = (k) => {
  const X = 385, Z = 55
  k.box(120, 0.3, 82, '#cbb8a4', X, 0.15, Z)
  k.cyl(17, 19, 4, PINK, X, 2, Z, 32).cyl(14, 14, 7, SAND, X, 7.5, Z, 32)
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; k.cyl(0.55, 0.65, 7.4, '#dfc6ad', X + Math.cos(a) * 15.4, 7.7, Z + Math.sin(a) * 15.4, 8) }
  k.cyl(16.4, 16.4, 1.2, PINK, X, 11.9, Z, 32).dome(12, SAND, X, 12.4, Z, 28).cone(0.8, 5, '#d9b64a', X, 26.6, Z)
  // rows of elephants along the approach
  for (const dx of [-30, 30]) for (let i = 0; i < 6; i++) {
    const x = X + dx, z = Z + 34 - i * 11
    k.box(2.4, 1.2, 2.4, PINK, x, 0.9, z)
    k.sphere(1.25, '#b5a99c', x, 2.9, z, 10).sphere(0.75, '#b5a99c', x, 3.4, z + 1.35, 8).cyl(0.18, 0.28, 1.7, '#b5a99c', x, 2.4, z + 2.05, 6, -0.25)
    for (const [lx, lz] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) k.cyl(0.3, 0.3, 1.3, '#a2968a', x + lx, 2, z + lz, 6)
    for (const e of [-1, 1]) k.box(0.15, 1.1, 0.9, '#a89c90', x + e * 0.8, 3.4, z + 1.2)
  }
  return k
}
const riverfront = (k) => {
  k.box(132, 0.16, 26, '#b7a58e', 382, 0.08, -198)
  k.box(132, 0.18, 5, '#8a4f3f', 382, 0.1, -198)
  for (let x = 320; x <= 446; x += 7) k.cyl(0.08, 0.08, 1, '#e8e0d0', x, 0.5, -210, 6)
  k.box(128, 0.1, 0.12, '#e8e0d0', 383, 1, -210)
  for (let x = 326; x <= 440; x += 19) k.box(2, 0.12, 0.6, '#5a3d28', x, 0.6, -188).box(2, 0.6, 0.1, '#5a3d28', x, 1, -187.7)
  return k
}
const park = (k) => {
  k.box(138, 0.08, 134, '#4f7d3f', 379, 0.04, -80)
  k.cyl(34, 34, 0.1, '#6c9448', 380, 0.06, -75, 40).box(3.5, 0.08, 20, '#c2a875', 380, 0.14, -75)
  for (const z of [-84.5, -65.5]) for (const dx of [-0.25, 0, 0.25]) k.cyl(0.05, 0.05, 1, '#f4f0e0', 380 + dx, 0.6, z, 5)
  return k
}

// ---------- Campuses ----------
const university = (k) => {
  const Z = -392
  k.box(90, 11, 16, '#a94f39', 0, 5.5, Z)
  k.box(92, 0.6, 17, WHITE, 0, 11.3, Z)
  for (let i = -7; i <= 7; i++) {
    if (!i) continue
    k.arch(3.6, 4.8, WHITE, i * 6, 0, Z + 8.05).arch(2.6, 4, '#3a211b', i * 6, 0, Z + 8.15)
    k.arch(2.6, 3.8, WHITE, i * 6, 6, Z + 8.05).arch(1.8, 3.1, '#3a211b', i * 6, 6, Z + 8.15)
  }
  k.box(14, 17, 18, '#a94f39', 0, 8.5, Z).arch(8, 12, WHITE, 0, 0, Z + 9).arch(6.4, 10.6, '#2c1612', 0, 0, Z + 9.2)
  k.sphere(4, WHITE, 0, 18.6, Z, 14)
  for (const x of [-45, -7, 7, 45]) k.chhatri(x, Math.abs(x) < 10 ? 17 : 11.6, Z + 7, 1.5, WHITE, '#a94f39')
  for (const x of [-12, 12]) k.box(1.4, 5, 1.4, WHITE, x, 2.5, -354)
  return k
}
const iet = (k) => {
  const Z = -396
  k.box(70, 12, 15, '#d9d5cc', 200, 6, Z)
  for (let y = 2.4; y < 11; y += 3.6) for (let x = 169; x <= 231; x += 6.2) if (Math.abs(x - 200) > 9) k.box(4.4, 2.2, 0.2, '#41607c', x, y, Z + 7.6)
  k.box(17, 17, 17, '#8f959c', 200, 8.5, Z)
  k.box(9, 4, 0.3, '#2a3c4e', 200, 2, Z + 8.6).box(20, 0.5, 5, '#eee9de', 200, 4.6, Z + 10)
  for (const x of [187, 213]) k.box(2, 4.4, 2, '#a94f39', x, 2.2, -354)
  k.box(28, 0.8, 0.8, '#d9d5cc', 200, 5, -354)
  return k
}

// ---------- New in 2.0 ----------
const BRICK = '#9d5a43'
const residency = (k) => {
  const X = -175, Z = -90
  k.box(96, 0.1, 118, '#587c43', X, 0.05, -80)
  k.box(5, 0.14, 60, '#b9a488', X, 0.08, -50)
  // roofless ruined walls with empty window openings
  for (let i = -5; i <= 5; i++) {
    const h = 6 + ((i * 7 + 40) % 5)
    k.box(3.2, h, 1.2, BRICK, X + i * 5, h / 2, Z - 8)
    k.box(1.8, 2.4, 1.2, BRICK, X + i * 5 + 2.5, 1.2, Z - 8)
    k.arch(1.6, 3, '#2a1c17', X + i * 5, 1.4, Z - 7.4)
  }
  for (const dx of [-26, 26]) { k.cyl(5, 5.4, 13, BRICK, X + dx, 6.5, Z, 8); for (let a = 0; a < 8; a++) k.box(1.4, 1 + (a % 3), 1.4, BRICK, X + dx + Math.cos(a * 0.8) * 4.4, 13.4, Z + Math.sin(a * 0.8) * 4.4) }
  for (let i = -3; i <= 3; i++) k.cyl(0.5, 0.6, 5, '#d8c3a5', X + i * 4, 2.5, Z + 2, 10)
  k.box(27, 0.7, 2, '#d8c3a5', X, 5.3, Z + 2)
  k.cyl(0.3, 0.6, 9, '#d8c3a5', X, 4.5, -48, 8).sphere(0.7, '#d8c3a5', X, 9.4, -48)
  return k
}
const zoo = (k) => {
  const X = 200
  k.box(160, 0.1, 124, '#5d8a46', X, 0.05, -80)
  for (const dx of [-9, 9]) k.box(3, 7, 3, '#8a5a32', X + dx, 3.5, -22).chhatri(X + dx, 7, -22, 1.1, '#e8d9b8', '#3f7a4a')
  k.box(21, 1.6, 1, '#3f7a4a', X, 6.2, -22)
  // enclosures with simple animals
  for (const [ex, ez] of [[-45, -55], [0, -105], [45, -60]]) {
    for (let i = -12; i <= 12; i += 2) for (const s of [-12, 12]) k.box(0.15, 1.4, 0.15, '#3b3f44', X + ex + i, 0.7, ez + s).box(0.15, 1.4, 0.15, '#3b3f44', X + ex + s, 0.7, ez + i)
    k.sphere(1.6, '#8d8a86', X + ex + 3, 0.7, ez - 3)
  }
  // giraffe
  k.box(2.6, 1.6, 1.2, '#d89a3d', X - 45, 3, -55)
  for (const [a, b] of [[-1, -0.4], [1, -0.4], [-1, 0.4], [1, 0.4]]) k.box(0.3, 2.4, 0.3, '#c98a32', X - 45 + a, 1.2, -55 + b)
  k.box(0.45, 3.4, 0.45, '#d89a3d', X - 43.6, 5, -55, 0, 0, -0.35).box(1.1, 0.55, 0.55, '#d89a3d', X - 42.8, 6.7, -55)
  // tiger
  k.box(2.6, 1, 1, '#e07b22', X + 45, 1.1, -60).sphere(0.6, '#e07b22', X + 46.6, 1.6, -60)
  for (let i = -1; i <= 1; i++) k.box(0.2, 1.04, 1.04, '#1c1410', X + 45 + i * 0.7, 1.1, -60)
  return k
}
const lulu = (k) => {
  const X = 200, Z = 336
  k.box(150, 0.1, 140, '#8b877f', X, 0.05, 315)
  k.box(104, 18, 46, '#e9e4da', X, 9, Z)
  k.box(106, 1.2, 48, '#3f7f52', X, 18.6, Z)
  for (let x = -46; x <= 46; x += 8) k.box(6.4, 9, 0.3, '#2f5570', X + x, 6, Z - 23.1)
  k.box(26, 22, 8, '#c9c3b8', X, 11, Z - 23)
  k.box(16, 8, 0.4, '#1f3f57', X, 4, Z - 27.2).box(26, 0.6, 10, '#3f7f52', X, 8.6, Z - 30)
  for (const dx of [-12, 12]) k.cyl(0.35, 0.35, 8.4, '#dddddd', X + dx, 4.2, Z - 34, 8)
  for (let x = -60; x <= 60; x += 7) k.box(0.2, 0.03, 9, '#f2f2f2', X + x, 0.12, 270)
  return k
}
const stadium = (k) => {
  const X = 380, Z = 325
  k.cyl(56, 56, 0.2, '#3f7d38', X, 0.1, Z, 48).box(3.4, 0.1, 20, '#c9ab77', X, 0.25, Z)
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2
    if (Math.abs(a - Math.PI * 1.5) < 0.25) continue // entrance faces north
    const c = Math.cos(a), s = Math.sin(a), ry = -a + Math.PI / 2
    for (let tier = 0; tier < 4; tier++) k.box(8.6, 2.4, 2.6, ['#2f6fb0', '#e8e8e8', '#e8a53a', '#2f6fb0'][(tier + i) % 4], X + c * (45 + tier * 2.6), 1.2 + tier * 2.3, Z + s * (45 + tier * 2.6), 0, ry, 0)
    if (i % 2 === 0) k.box(9.5, 12.5, 1, '#d5d8dc', X + c * 56.5, 6.25, Z + s * 56.5, 0, ry, 0)
  }
  for (const [dx, dz] of [[-48, -48], [48, -48], [-48, 48], [48, 48]]) k.cyl(0.6, 1, 34, '#aeb4ba', X + dx, 17, Z + dz, 8).box(9, 4, 1, '#3a4048', X + dx, 35, Z + dz, 0, Math.atan2(-dx, -dz), 0)
  return k
}
function Floodlights() {
  const geo = useMemo(() => {
    const k = new Kit()
    for (const [dx, dz] of [[-48, -48], [48, -48], [-48, 48], [48, 48]]) for (let i = -3; i <= 3; i += 2) for (const y of [34, 36]) k.sphere(0.55, '#ffffff', 380 + dx + i * Math.SQRT1_2 * (dx * dz > 0 ? 1 : -1), y, 325 + dz - i * Math.SQRT1_2, 6)
    return k.build()
  }, [])
  return <mesh geometry={geo} material={glowMat} />
}

// ---------- Metro entrances ----------
const entrances = (doors) => (k) => {
  for (const { door: [x, z] } of doors) {
    for (const dx of [-3, 3]) k.cyl(0.18, 0.18, 3.6, '#d8dde2', x + dx, 1.8, z, 8).cyl(0.18, 0.18, 3.6, '#d8dde2', x + dx, 1.8, z + 4, 8)
    for (let i = 0; i < 14; i++) k.box(2, 0.25, 0.6, '#f2d338', x + 5.5, 0.2 + i * 0.42, z - 0.5 + i * 0.52)
    for (const dx of [-1.1, 1.1]) for (const dz of [-1.1, 1.1]) k.box(0.15, 7.5, 0.15, '#3f9ddb', x - 5.5 + dx, 3.75, z + 2 + dz)
    k.box(2.6, 0.2, 2.6, '#d8dde2', x - 5.5, 7.5, z + 2).box(13, 0.3, 4, '#b9b4aa', x, 5.9, z + 8)
    k.box(7.4, 0.35, 5.4, '#c8323c', x, 3.8, z + 2)
    k.box(6, 3.4, 0.25, '#56788f', x, 1.7, z + 4.2)
    for (const dx of [-1.5, 0, 1.5]) k.box(0.3, 1.1, 1.2, '#9aa3ab', x + dx, 0.55, z + 1.6)
  }
  return k
}

export function Festive() {
  const geo = useMemo(() => {
    const k = new Kit()
    const cols = ['#ffd257', '#ff6b4a', '#7ee081', '#66c7ff', '#ff8ad8']
    for (let x = -90; x <= 90; x += 12) for (let i = 0; i <= 16; i++) k.sphere(0.13, cols[(i + x / 12 + 40) % 5], x, 7.4 - Math.sin((i / 16) * Math.PI) * 1.2, -11 + (i * 22) / 16, 5)
    return k.build()
  }, [])
  const show = useGame((s) => s.hour >= 18 || s.hour < 1)
  return show ? <mesh geometry={geo} material={glowMat} /> : null
}

export default function Landmarks({ near, doors }) {
  const doorKit = useMemo(() => entrances(doors), [doors])
  return (
    <group>
      {near.oldcity && <>
        <Model make={rumi} solid={[[-461.8, -40, 6.4, 6, 20], [-438.2, -40, 6.4, 6, 20]]}>
          <Sign at={[-436, 3, -28]} w={8} hi="रूमी दरवाज़ा" en="RUMI DARWAZA" ry={Math.PI / 2} bg="#5a3b22" />
        </Model>
        <Model make={imambara} solid={[[-530, -95, 20, 56, 13], [-530, -128, 16, 7, 7]]}>
          <Sign at={[-488, 2.6, -112]} w={9} hi="बड़ा इमामबाड़ा" en="BARA IMAMBARA" ry={Math.PI / 2} bg="#5a3b22" />
        </Model>
        <Model make={chhota} solid={[[-505, 45, 18, 24, 9]]}>
          <Sign at={[-467, 2.6, 62]} w={9} hi="छोटा इमामबाड़ा" en="CHHOTA IMAMBARA" ry={Math.PI / 2} bg="#5a3b22" />
        </Model>
        <Model make={clockTower} solid={[[-418, 45, 7, 7, 28]]}><ClockFaces /></Model>
        <Model make={maze} solid={mazeCells.map(([x, z]) => [x, z, 4, 4, 3.6])}>
          <Sign at={[-492.9, 3.2, -14]} w={6} hi="भूल भुलैया" en="GAME MAZE · FICTIONAL" ry={Math.PI / 2} bg="#5a3b22" />
        </Model>
      </>}
      {near.charbagh && <Model make={charbagh} solid={[[-165, 285, 84, 16, 12], [-165, 275, 22, 3, 18]]}>
        <Sign at={[-165, 16, 274.2]} w={17} hi="चारबाग़ · लखनऊ" en="LUCKNOW CHARBAGH" ry={Math.PI} bg="#f2c218" />
      </Model>}
      {near.alambagh && <Model make={terminal} solid={[[-343, 466, 104, 10, 11], ...Array.from({ length: 9 }, (_, i) => [-390 + i * 11.75, 449, 0.5, 0.5, 5])]}>
        <Sign at={[-343, 9.8, 460.8]} w={24} hi="आलमबाग़ बस अड्डा" en="ALAMBAGH BUS TERMINAL" ry={Math.PI} />
        {[0, 1, 2, 3, 4].map((i) => <Sign key={i} at={[-376 + i * 16.4, 4.4, 438.9]} w={6} hi={`बे ${i + 1}`} en={['KANPUR', 'AYODHYA', 'VARANASI', 'PRAYAGRAJ', 'GORAKHPUR'][i]} ry={Math.PI} />)}
      </Model>}
      {near.hazratganj && <>
        <Model make={ganj}>
          {[-18, 30].map((x) => <Sign key={x} at={[x + 2.5, 3.4, -9.4]} w={6} hi="हज़रतगंज" en="HAZRAT GANJ" bg="#0c0c0c" />)}
        </Model>
        <Festive />
      </>}
      {near.gomti && <>
        <Model make={ambedkar} solid={[]}>
          <RigidBody type="fixed" colliders={false}><CylinderCollider args={[6, 18]} position={[385, 6, 55]} /></RigidBody>
          <Sign at={[385, 3, 100]} w={12} hi="अंबेडकर स्मारक" en="AMBEDKAR MEMORIAL" bg="#6d4a38" />
        </Model>
        <Model make={riverfront}><Sign at={[350, 3, -186]} w={9} hi="गोमती रिवरफ्रंट" en="GOMTI RIVERFRONT" /></Model>
        <Model make={park}><Sign at={[380, 3, -13]} w={11} hi="जनेश्वर मिश्र पार्क" en="JANESHWAR MISHRA PARK" bg="#1f5c33" /></Model>
      </>}
      {near.kaiserbagh && <Model make={residency} solid={[[-175, -98, 56, 1.4, 6], [-201, -90, 9, 9, 13], [-149, -90, 9, 9, 13]]}>
        <Sign at={[-160, 2.6, -26]} w={9} hi="रेज़ीडेंसी" en="THE BRITISH RESIDENCY" bg="#5a3b22" />
      </Model>}
      {near.narhi && <Model make={zoo} solid={[[191, -22, 3, 3, 7], [209, -22, 3, 3, 7]]}>
        <Sign at={[200, 6.3, -21.3]} w={15} hi="लखनऊ प्राणि उद्यान" en="LUCKNOW ZOO" bg="#1f5c33" />
      </Model>}
      {near.ekana && <>
        <Model make={lulu} solid={[[200, 336, 104, 46, 18], [200, 313, 26, 8, 20]]}>
          <Sign at={[200, 17, 308.8]} w={20} hi="लुलु मॉल" en="LULU MALL" ry={Math.PI} bg="#1f7a46" />
        </Model>
        <Model make={stadium} solid={Array.from({ length: 24 }, (_, i) => (i / 24) * Math.PI * 2).filter((a) => Math.abs(a - Math.PI * 1.5) > 0.3).map((a) => [380 + Math.cos(a) * 50, 325 + Math.sin(a) * 50, 11, 11, 10])}>
          <Floodlights />
          <Sign at={[380, 13, 267]} w={22} hi="इकाना क्रिकेट स्टेडियम" en="EKANA CRICKET STADIUM" ry={Math.PI} />
        </Model>
      </>}
      {near.university && <>
        <Model make={university} solid={[[0, -392, 90, 16, 11], [0, -383, 14, 2, 17], [-12, -354, 1.4, 1.4], [12, -354, 1.4, 1.4]]}>
          <Sign at={[0, 14.6, -382.6]} w={11} hi="लखनऊ विश्वविद्यालय" en="UNIVERSITY OF LUCKNOW" bg="#6b2a1d" />
        </Model>
        <Model make={iet} solid={[[200, -396, 70, 17, 12], [187, -354, 2, 2], [213, -354, 2, 2]]}>
          <Sign at={[200, 13.6, -387.4]} w={13} hi="आई.ई.टी. लखनऊ" en="IET LUCKNOW" />
          <Sign at={[200, 6.6, -354]} w={12} hi="इंजीनियरिंग संस्थान" en="INSTITUTE OF ENGINEERING & TECHNOLOGY" />
        </Model>
      </>}
      <Model make={doorKit} />
      {doors.map((d) => <Sign key={d.name} at={[d.door[0], 4.8, d.door[1] - 0.7]} w={6.4} hi="Ⓜ लखनऊ मेट्रो" en={d.name.toUpperCase()} ry={Math.PI} bg="#a3212c" />)}
    </group>
  )
}

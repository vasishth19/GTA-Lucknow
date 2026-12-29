// Business jet and utility helicopter, shaped from reference photos. Nose points to +z.
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { live } from '../live.js'
import { canvasTex } from './textures.js'

const V = (p) => p.map(([x, y]) => new THREE.Vector2(x, y))
const turned = (points) => new THREE.LatheGeometry(V(points), 40).rotateX(Math.PI / 2)
const slab = (points, depth = 0.1) => new THREE.ExtrudeGeometry(new THREE.Shape(V(points)), { depth, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.04 })
const hull = turned([[0, -9], [0.22, -8.6], [0.6, -6.5], [0.95, -3], [0.98, 4.5], [0.86, 6.2], [0.55, 7.4], [0.22, 8.1], [0, 8.3]])
const pod = turned([[0.34, -1.5], [0.56, -0.8], [0.62, 0.7], [0.55, 1.25], [0.44, 1.2]])
const wing = slab([[0, 1.6], [8.4, -2.6], [8.4, -3.5], [3, -2.2], [0, -1.8], [-3, -2.2], [-8.4, -3.5], [-8.4, -2.6]]).rotateX(Math.PI / 2)
const tailplane = slab([[0, 0.6], [3.6, -1.2], [3.6, -1.8], [0, -0.9], [-3.6, -1.8], [-3.6, -1.2]]).rotateX(Math.PI / 2)
const fin = slab([[1.4, 0], [-1.2, 0], [-2.3, 3.3], [-1.1, 3.3]], 0.16).rotateY(-Math.PI / 2)
const winglet = slab([[0, 0], [-0.9, 0], [-1.5, 1.3], [-1.05, 1.3]], 0.07).rotateY(-Math.PI / 2)

const M = ({ g, c, at, rot, scale, metal = 0.35, rough = 0.3, map, children }) => (
  <mesh geometry={g} position={at} rotation={rot} scale={scale} castShadow>{children}<meshStandardMaterial color={c} map={map} metalness={metal} roughness={rough} /></mesh>
)
const B = ({ s, ...p }) => <M {...p}><boxGeometry args={s} /></M>
const Cyl = ({ a, ...p }) => <M {...p}><cylinderGeometry args={a} /></M>
const Wheel = ({ at }) => <group position={at}>{[-0.16, 0.16].map((x) => <group key={x} position={[x, 0, 0]} rotation-z={Math.PI / 2}><Cyl a={[0.34, 0.34, 0.2, 20]} c="#15161a" rough={0.8} /><Cyl a={[0.15, 0.15, 0.22, 16]} c="#c9ced6" metal={0.8} /></group>)}</group>

export function Jet() {
  const gear = useRef()
  useFrame(() => { gear.current.visible = !live.flying || live.flying.heli || live.flying.y < 12 })
  return (
    <group position={[0, 2.5, 0]}>
      <M g={hull} c="#f3f4f6" />
      <M g={wing} c="#d9dde3" at={[0, -0.55, 0.2]} />
      <M g={tailplane} c="#e4e7eb" at={[0, 3.95, -8.3]} />
      <M g={fin} c="#f3f4f6" at={[0.08, 0.65, -6.9]} />
      <B s={[0.2, 3, 0.35]} c="#1f6f5c" at={[0, 2.3, -7.6]} rot={[-0.34, 0, 0]} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <M g={winglet} c="#1d3f75" at={[s * 8.4, -0.55, -2.4]} />
          <M g={pod} c="#eceef1" at={[s * 1.75, 0.55, -4.6]} />
          <mesh position={[s * 1.75, 0.55, -3.37]}><circleGeometry args={[0.44, 28]} /><meshStandardMaterial color="#1a1d22" metalness={0.8} roughness={0.4} /></mesh>
          <B s={[0.8, 0.14, 1.4]} c="#d9dde3" at={[s * 1.1, 0.55, -4.6]} />
          <B s={[0.03, 0.12, 12.5]} c="#1d3f75" at={[s * 0.985, -0.12, -0.3]} />
          {Array.from({ length: 6 }, (_, i) => <M key={i} c="#14283c" metal={0.8} rough={0.1} at={[s * 0.975, 0.28, 3.4 - i * 0.95]} scale={[0.06, 0.27, 0.34]}><sphereGeometry args={[1, 16, 12]} /></M>)}
          <B s={[0.06, 0.3, 0.55]} c="#0d1620" metal={0.8} rough={0.1} at={[s * 0.56, 0.45, 6.75]} rot={[0.3, s * 0.35, 0]} />
        </group>
      ))}
      <B s={[0.75, 0.3, 0.08]} c="#0d1620" metal={0.8} rough={0.1} at={[0, 0.66, 7.05]} rot={[-1, 0, 0]} />
      <group ref={gear}>
        {[[0, 5.6], [-1.5, -0.9], [1.5, -0.9]].map(([x, z]) => <group key={x}><Cyl a={[0.08, 0.08, 1.5, 10]} c="#aab0b8" metal={0.8} at={[x, -1.45, z]} /><Wheel at={[x, -2.15, z]} /></group>)}
      </group>
    </group>
  )
}

const cabin = turned([[0, -2.4], [0.7, -2.1], [1.15, -1], [1.22, 0.8], [1.05, 2.1], [0.65, 2.95], [0.25, 3.35], [0, 3.45]])
const tailfin = slab([[0.7, 0], [-0.3, 0], [-1.1, 2.1], [-0.4, 2.1]], 0.14).rotateY(-Math.PI / 2)

export function Copter({ rotor }) {
  const tail = useRef()
  useFrame((_, dt) => { tail.current.rotation.x += dt * (live.flying?.heli ? 36 : 2) })
  const camo = useMemo(() => {
    const t = canvasTex(256, 256, (g) => {
      g.fillStyle = '#6b7178'; g.fillRect(0, 0, 256, 256)
      for (let i = 0; i < 42; i++) {
        const x = (i * 97) % 256, y = (i * 57) % 256
        g.fillStyle = ['#3d434b', '#8b9198', '#51585f'][i % 3]
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + 52, y + 12); g.lineTo(x + 18, y + 48); g.fill()
      }
    })
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    return t
  }, [])
  const skin = { map: camo, c: '#ffffff', metal: 0.3, rough: 0.55 }
  return (
    <group>
      <M g={cabin} {...skin} at={[0, 1.9, 0]} />
      <M {...skin} at={[0, 3.05, -0.4]} scale={[0.8, 0.55, 1.8]}><sphereGeometry args={[1, 24, 16]} /></M>
      <M c="#0f1d2a" metal={0.85} rough={0.08} at={[0, 2.12, 2.25]} scale={[0.98, 0.72, 0.98]}><sphereGeometry args={[1, 28, 18]} /></M>
      <B s={[0.06, 1.3, 0.08]} c="#3d434b" at={[0, 2.25, 3.2]} rot={[-0.4, 0, 0]} />
      <Cyl a={[0.46, 0.2, 5.6, 16]} {...skin} at={[0, 2.25, -4.7]} rot={[Math.PI / 2, 0, 0]} />
      <M g={tailfin} {...skin} at={[0.07, 2.2, -7.2]} />
      <B s={[2.6, 0.1, 0.6]} c="#3d434b" at={[0, 2.2, -5.9]} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <B s={[0.05, 0.65, 0.85]} c="#14283c" metal={0.85} rough={0.08} at={[s * 1.22, 2.15, 0.45]} />
          <B s={[0.05, 0.55, 0.45]} c="#14283c" metal={0.85} rough={0.08} at={[s * 1.2, 2.15, -0.6]} />
          <Cyl a={[0.08, 0.08, 4.2, 10]} c="#17181c" at={[s * 1.05, 0.25, 0.4]} rot={[Math.PI / 2, 0, 0]} />
          {[-0.6, 1.4].map((z) => <Cyl key={z} a={[0.07, 0.07, 1.1, 8]} c="#17181c" at={[s * 0.85, 0.7, z]} rot={[0, 0, s * 0.45]} />)}
          <Cyl a={[0.24, 0.3, 0.6, 14]} c="#3a302b" at={[s * 0.45, 3.35, -1.7]} rot={[1.25, 0, 0]} />
          {['#ff9933', '#ffffff', '#138808'].map((c, i) => <B key={c} s={[0.02, 0.12, 0.5]} c={c} at={[s * 0.1, 3.42 - i * 0.12, -7.75]} />)}
        </group>
      ))}
      <Cyl a={[0.14, 0.18, 0.75, 12]} c="#2b2f36" at={[0, 3.75, 0]} />
      <group ref={rotor} position={[0, 4.15, 0]}>
        {[0, 1, 2, 3].map((i) => <group key={i} rotation-y={(i * Math.PI) / 2}><B s={[5.6, 0.05, 0.3]} c="#1b1d22" at={[2.9, 0, 0]} rot={[0.08, 0, 0]} /></group>)}
      </group>
      <group ref={tail} position={[-0.3, 3, -7.6]}>
        {[0, 1, 2, 3].map((i) => <group key={i} rotation-x={(i * Math.PI) / 2}><B s={[0.04, 1, 0.16]} c="#d8d8d8" at={[0, 0.55, 0]} /></group>)}
      </group>
    </group>
  )
}

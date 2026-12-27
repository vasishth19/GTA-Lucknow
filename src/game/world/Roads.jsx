import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { RigidBody, CuboidCollider } from '@react-three/rapier'
import { ROADS, ROAD_HALF, PAVE, RIVER, BRIDGES, BOUNDS, NODES, isSignal, signalState } from '../../data/map.js'
import { canvasTex, custom, surfaceListeners } from './textures.js'
import { Kit, vmat } from './shapes.js'
import { wet } from './Atmosphere.jsx'
import { live } from '../live.js'

export default function Roads() {
  const asphalt = useMemo(() => new THREE.MeshStandardMaterial({ color: '#4a4b51', roughness: 0.92, map: canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#c4c4c4'; g.fillRect(0, 0, w, h)
    for (let i = 0; i < 5000; i++) { const v = 110 + Math.random() * 145; g.fillStyle = `rgba(${v},${v},${v},0.5)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2) }
    g.strokeStyle = 'rgba(20,20,20,0.3)'; g.lineWidth = 1.5
    for (let i = 0; i < 5; i++) { let x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 5; j++) g.lineTo((x += Math.random() * 30 - 15), (y += Math.random() * 30)); g.stroke() }
  }, [1, 1]) }), [])
  useEffect(() => { wet.add(asphalt); return () => wet.delete(asphalt) }, [asphalt])
  const ground = useMemo(() => canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#857a68'; g.fillRect(0, 0, w, h)
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '40,35,25' : '210,200,175'},0.15)`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3) }
  }, [90, 80]), [])

  const groundMat = useRef()
  useEffect(() => {
    const apply = () => {
      const make = (img, rx, ry) => {
        const t = new THREE.Texture(img)
        t.wrapS = t.wrapT = THREE.RepeatWrapping
        t.colorSpace = THREE.SRGBColorSpace
        t.repeat.set(rx, ry)
        t.needsUpdate = true
        return t
      }
      if (custom.road) {
        ROADS.forEach((_, i) => {
          const mesh = roadMeshes.current[i]
          const m = asphalt.clone()
          m.color.set('#bbbbbb')
          m.map = make(custom.road, 1, 1)
          wet.add(m)
          mesh.material = m
        })
      }
      if (custom.ground && groundMat.current) { groundMat.current.map = make(custom.ground, 160, 140); groundMat.current.needsUpdate = true }
    }
    surfaceListeners.add(apply)
    return () => surfaceListeners.delete(apply)
  }, [asphalt])
  const roadMeshes = useRef([])

  const { paint, signals, water } = useMemo(() => {
    const k = new Kit()
    for (const r of ROADS) {
      const len = r.b - r.a, mid = (r.a + r.b) / 2, x = r.axis === 'x'
      const nodes = NODES.filter((n) => (x ? n.z : n.x) === r.c && isSignal(n))
      const near = (t, m) => nodes.some((n) => Math.abs((x ? n.x : n.z) - t) < m)
      // lane paint and pavements, broken at junctions
      for (let t = r.a + 4; t < r.b - 4; t += 8) {
        if (!near(t, 13)) k.box(x ? 4 : 0.22, 0.02, x ? 0.22 : 4, '#e8e2cf', x ? t : r.c, 0.09, x ? r.c : t)
      }
      for (const side of [-1, 1]) {
        let t = r.a
        while (t < r.b) {
          const e = Math.min(r.b, t + 4)
          const m = (t + e) / 2
          const cross = ROADS.some((o) => o.axis !== r.axis && Math.abs(m - o.c) < ROAD_HALF + PAVE + 1 && r.c >= o.a && r.c <= o.b)
          const overRiver = !x && Math.abs(m - RIVER.z) < RIVER.half
          if (!cross) {
            const c = r.c + side * (ROAD_HALF + PAVE / 2)
            k.box(x ? e - t : PAVE, 0.12, x ? PAVE : e - t, '#a79c8d', x ? m : c, 0.06, x ? c : m)
            k.box(x ? e - t : 0.3, 0.2, x ? 0.3 : e - t, Math.round(m / 4) % 2 ? '#e3b62f' : '#2b2b2b', x ? m : r.c + side * ROAD_HALF, 0.1, x ? r.c + side * ROAD_HALF : m)
            if (overRiver) k.box(0.4, 1.1, e - t, '#d8c7a8', r.c + side * (ROAD_HALF + PAVE), 0.55, m)
          }
          t = e
        }
      }
      // zebra crossings
      for (const n of nodes) for (const s of [-1, 1]) {
        const at = (x ? n.x : n.z) + s * 11
        if (at < r.a || at > r.b) continue
        for (let j = -6; j <= 6; j += 2) k.box(x ? 2.6 : 0.9, 0.02, x ? 0.9 : 2.6, '#f1efe6', x ? at : r.c + j, 0.09, x ? r.c + j : at)
      }
    }
    // signal posts
    const sig = []
    for (const n of NODES.filter(isSignal)) {
      for (const [dx, dz, ax] of [[-1, -1, 'x'], [1, 1, 'x'], [1, -1, 'z'], [-1, 1, 'z']]) {
        const px = n.x + dx * 9.2, pz = n.z + dz * 9.2
        k.cyl(0.12, 0.15, 4, '#333840', px, 2, pz, 6)
        k.box(0.55, 1.2, 0.55, '#15181c', px, 4.4, pz)
        sig.push({ x: px, z: pz, axis: ax })
      }
    }
    // river
    const w = new Kit()
    w.box(BOUNDS.maxX - BOUNDS.minX, 0.05, RIVER.half * 2, '#2e5f6e', 0, 0.025, RIVER.z)
    for (const bx of BRIDGES) for (const dz of [-20, 0, 20]) k.box(18, 0.04, 1, '#6b6256', bx, 0.05, RIVER.z + dz)
    for (const s of [-1, 1]) k.box(BOUNDS.maxX - BOUNDS.minX, 0.35, 1.4, '#c9b79a', 0, 0.17, RIVER.z + s * (RIVER.half + 0.7))
    return { paint: k.build(), signals: sig, water: w.build() }
  }, [])

  const water_ = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.08, metalness: 0.6 }), [])
  const lamps = useRef()
  useFrame(() => {
    if (!lamps.current) return
    const col = new THREE.Color()
    signals.forEach((s, i) => lamps.current.setColorAt(i, col.set({ green: '#22ff66', amber: '#ffb300', red: '#ff2a2a' }[signalState(live.clock, s.axis)])))
    lamps.current.instanceColor.needsUpdate = true
  })
  useEffect(() => {
    const m = new THREE.Matrix4()
    signals.forEach((s, i) => lamps.current.setMatrixAt(i, m.makeTranslation(s.x, 4.4, s.z)))
    lamps.current.instanceMatrix.needsUpdate = true
  }, [signals])

  // bridge openings in the river barrier
  const edges = [BOUNDS.minX, ...BRIDGES.flatMap((b) => [b - ROAD_HALF - PAVE, b + ROAD_HALF + PAVE]), BOUNDS.maxX]
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[1300, 1100]} />
        <meshStandardMaterial ref={groundMat} map={ground} roughness={1} />
      </mesh>
      <mesh geometry={water} material={water_} />
      {ROADS.map((r, i) => (
        <mesh key={r.name} ref={(m) => (roadMeshes.current[i] = m)} material={asphalt} rotation-x={-Math.PI / 2} position={r.axis === 'x' ? [(r.a + r.b) / 2, 0.06 + i * 0.001, r.c] : [r.c, 0.075 + i * 0.001, (r.a + r.b) / 2]} receiveShadow>
          <planeGeometry args={r.axis === 'x' ? [r.b - r.a, ROAD_HALF * 2] : [ROAD_HALF * 2, r.b - r.a]} onUpdate={(g) => {
            if (g.userData.tiled) return
            g.userData.tiled = true
            const uv = g.attributes.uv, w = g.parameters.width / 8, h = g.parameters.height / 8
            for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) * w, uv.getY(j) * h)
          }} />
        </mesh>
      ))}
      <mesh geometry={paint} material={vmat} receiveShadow />
      <instancedMesh ref={lamps} args={[null, null, signals.length]} frustumCulled={false}>
        <sphereGeometry args={[0.38, 8, 6]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[3400, 1, 1000]} position={[2000, -1, 0]} friction={0} />
        {edges.map((e, i) => i % 2 === 0 && <CuboidCollider key={i} args={[(edges[i + 1] - e) / 2, 1.5, RIVER.half]} position={[(e + edges[i + 1]) / 2, 1.5, RIVER.z]} />)}
        <CuboidCollider args={[1, 8, 600]} position={[BOUNDS.minX, 8, 0]} />
        <CuboidCollider args={[1, 8, 600]} position={[BOUNDS.maxX, 8, 0]} />
        <CuboidCollider args={[700, 8, 1]} position={[0, 8, BOUNDS.minZ]} />
        <CuboidCollider args={[700, 8, 1]} position={[0, 8, BOUNDS.maxZ]} />
      </RigidBody>
    </group>
  )
}

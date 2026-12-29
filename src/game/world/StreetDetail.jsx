// Shopfronts with Hindi boards, awnings, striped road dividers and worn patches.
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { BUILDINGS } from './layout.js'
import { ROADS, ROAD_HALF, RIVER } from '../../data/map.js'
import { canvasTex } from './textures.js'

const SHOPS = [['गुप्ता जनरल स्टोर', '#f4c20d', '#7a1515'], ['अवध चिकन एम्पोरियम', '#fdf6e3', '#1d4e89'], ['टुंडे कबाब', '#8c1c13', '#ffe9b0'], ['पुस्तक भण्डार', '#1f7a4d', '#ffffff'], ['शर्मा स्वीट्स', '#e8590c', '#ffffff'], ['मोबाइल रिपेयर', '#1b4fbf', '#ffffff'], ['इत्र घर', '#4a235a', '#ffd86b'], ['नवाबी पान', '#0f5132', '#ffd86b'], ['दवा खाना', '#ffffff', '#c1121f'], ['लखनवी टेलर्स', '#222222', '#f4c20d']]

function Instances({ items, geometry, children }) {
  const ref = useRef()
  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    items.forEach(([x, y, z, ry = 0, sx = 1], i) => {
      o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.set(sx, 1, 1); o.updateMatrix()
      ref.current.setMatrixAt(i, o.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
    ref.current.computeBoundingSphere()
  }, [items])
  return <instancedMesh ref={ref} args={[geometry, undefined, items.length]} receiveShadow>{children}</instancedMesh>
}

export default function StreetDetail() {
  const d = useMemo(() => {
    const boards = SHOPS.map(() => []), awnings = [[], [], []], yellow = [], black = [], patches = []
    BUILDINGS.forEach((b, i) => {
      if (b.style === 'modern' || b.style === 'campus') return
      const [fx, fz] = b.face, width = fx ? b.d : b.w, ry = Math.atan2(fx, fz)
      const at = (out, y) => [b.x + fx * (b.w / 2 + out), y, b.z + fz * (b.d / 2 + out), ry, width / 10]
      boards[i % SHOPS.length].push(at(0.25, 3.45))
      awnings[i % 3].push(at(0.8, 2.75))
    })
    ROADS.forEach((r, k) => {
      for (let t = r.a + 3; t < r.b - 3; t += 1.6) {
        if (ROADS.some((o) => o.axis !== r.axis && Math.abs(t - o.c) < ROAD_HALF + 6)) continue
        if (r.axis === 'z' && Math.abs(t - RIVER.z) < RIVER.half + 4) continue
        const n = Math.round((t - r.a) / 1.6)
        ;(n % 2 ? black : yellow).push(r.axis === 'x' ? [t, 0.22, r.c, 0] : [r.c, 0.22, t, Math.PI / 2])
        if ((n * 7 + k * 13) % 23 === 0) {
          const off = ((n % 5) - 2) * 2.4 + 1
          patches.push(r.axis === 'x' ? [t, 0.13, r.c + off, n] : [r.c + off, 0.13, t, n])
        }
      }
    })
    const textures = SHOPS.map(([name, bg, fg]) => canvasTex(512, 72, (g) => {
      g.fillStyle = bg; g.fillRect(0, 0, 512, 72); g.fillStyle = fg; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.fillText(name, 256, 52, 490)
    }))
    return {
      boards, awnings, yellow, black, patches, textures,
      board: new THREE.BoxGeometry(9.4, 1.1, 0.12), awning: new THREE.BoxGeometry(9.2, 0.1, 1.5).rotateX(0.22),
      kerb: new THREE.BoxGeometry(1.6, 0.32, 0.45), patch: new THREE.CircleGeometry(0.9, 9).rotateX(-Math.PI / 2),
    }
  }, [])
  return (
    <>
      {d.boards.map((items, i) => <Instances key={i} items={items} geometry={d.board}><meshStandardMaterial map={d.textures[i]} roughness={0.7} /></Instances>)}
      {d.awnings.map((items, i) => <Instances key={i} items={items} geometry={d.awning}><meshStandardMaterial color={['#a63a2b', '#2f6f73', '#c98a1c'][i]} /></Instances>)}
      <Instances items={d.yellow} geometry={d.kerb}><meshStandardMaterial color="#e6b422" /></Instances>
      <Instances items={d.black} geometry={d.kerb}><meshStandardMaterial color="#1c1c1e" /></Instances>
      <Instances items={d.patches} geometry={d.patch}><meshStandardMaterial color="#8a765c" roughness={1} transparent opacity={0.6} depthWrite={false} /></Instances>
    </>
  )
}

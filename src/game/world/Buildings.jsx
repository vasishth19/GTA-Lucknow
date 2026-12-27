import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RigidBody, CuboidCollider } from '@react-three/rapier'
import { BUILDINGS } from './layout.js'
import { facadeTex, signTex } from './textures.js'
import { Kit, vmat } from './shapes.js'
import { night } from './Atmosphere.jsx'

const SHOPS = {
  ganj: [['अवध चिकन घर', 'AWADH CHIKANKARI'], ['नवाब बुक डिपो', 'NAWAB BOOKS'], ['तहज़ीब कैफ़े', 'TEHZEEB CAFE'], ['गंज स्वीट्स', 'GANJ SWEETS'], ['शाम-ए-अवध', 'RESTAURANT'], ['रूमी परिधान', 'ROOMI FASHIONS']],
  bazaar: [['गुप्ता वस्त्र भंडार', 'CLOTH HOUSE'], ['अमीनाबाद चप्पल', 'FOOTWEAR'], ['प्रकाश कुल्फ़ी', 'KULFI'], ['इत्र वाले', 'ATTAR'], ['बर्तन बाज़ार', 'UTENSILS']],
  old: [['कबाब पराठा', 'CHOWK KITCHEN'], ['चिकन कढ़ाई', 'CHIKAN EMBROIDERY'], ['ज़रदोज़ी घर', 'ZARDOZI'], ['मक्खन मलाई', 'SWEETS']],
  station: [['यात्री निवास', 'LODGE'], ['चाय नाश्ता', 'TEA · SNACKS'], ['टिकट एजेंट', 'TRAVELS']],
  transit: [['बस अड्डा ढाबा', 'DHABA'], ['मोबाइल रिपेयर', 'MOBILE'], ['आलमबाग़ मार्ट', 'MART']],
  modern: [['गोमती टावर', 'BUSINESS PARK'], ['रिवर व्यू कैफ़े', 'CAFE'], ['सिटी मॉल', 'CITY MALL']],
  campus: [['छात्र ज़ेरॉक्स', 'PHOTOCOPY · STATIONERY'], ['हॉस्टल मेस', 'MESS'], ['चाय अड्डा', 'CHAI ADDA']],
}

// Box whose side UVs repeat per 7 m x 3.6 m, so windows never stretch.
function blockGeometry(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d)
  const uv = g.attributes.uv
  const sizes = [[d, h], [d, h], [0, 0], [0, 0], [w, h], [w, h]]
  for (let f = 0; f < 6; f++)
    for (let v = 0; v < 4; v++) {
      const i = f * 4 + v
      uv.setXY(i, uv.getX(i) * Math.max(0, Math.round(sizes[f][0] / 7)), uv.getY(i) * (sizes[f][1] / 3.6))
    }
  return g
}

export function BuildingColliders() {
  return (
    <RigidBody type="fixed" colliders={false}>
      {BUILDINGS.map((b, i) => <CuboidCollider key={i} args={[b.w / 2, b.h / 2, b.d / 2]} position={[b.x, b.h / 2, b.z]} />)}
    </RigidBody>
  )
}

// Visuals of one district: one merged mesh per style plus trim and shop signs.
export function DistrictBuildings({ district }) {
  const data = useMemo(() => {
    const list = BUILDINGS.filter((b) => b.district === district)
    const styles = {}
    const trim = new Kit()
    const signs = []
    list.forEach((b, i) => {
      const g = blockGeometry(b.w, b.h, b.d)
      g.translate(b.x, b.h / 2, b.z)
      const c = new THREE.Color(b.color)
      g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: 24 }, () => [c.r, c.g, c.b]).flat(), 3))
      ;(styles[b.style] ||= []).push(g)
      const [fx, fz] = b.face
      const front = fx ? b.w / 2 : b.d / 2
      const wide = fx ? b.d : b.w
      const ry = Math.atan2(fx, fz)
      trim.box(b.w + 0.5, 0.5, b.d + 0.5, '#8d7f72', b.x, b.h + 0.25, b.z)
      if (b.style === 'ganj') {
        trim.box(b.w + 0.7, 0.3, b.d + 0.7, '#f4ecdd', b.x, 3.7, b.z)
        for (let k = -1; k <= 1; k++) trim.box(0.45, b.h, 0.45, '#f4ecdd', b.x + fx * front + (fz ? k * (wide / 2 - 0.3) : 0), b.h / 2, b.z + fz * front + (fx ? k * (wide / 2 - 0.3) : 0))
      }
      if (b.style === 'old' && i % 2 === 0) trim.chhatri(b.x + fx * (front - 1.4), b.h + 0.4, b.z + fz * (front - 1.4), 0.9, '#e4cda6', '#b98d5e')
      if (b.style !== 'modern' && i % 3 === 0) trim.cyl(0.9, 0.9, 1.4, '#222222', b.x - fx * 2, b.h + 1.2, b.z - fz * 2, 10)
      // balconies, coolers and rooftop tanks make the streets feel lived in
      const along = (k) => (fz ? k : 0), across = (k) => (fx ? k : 0)
      if ((b.style === 'bazaar' || b.style === 'old' || b.style === 'transit') && b.floors > 1) {
        const bx = b.x + fx * (front + 0.45), bz = b.z + fz * (front + 0.45)
        trim.box(fz ? wide * 0.6 : 0.9, 0.14, fz ? 0.9 : wide * 0.6, '#b7a68f', bx, 4, bz)
        trim.box(fz ? wide * 0.6 : 0.07, 0.07, fz ? 0.07 : wide * 0.6, '#3a3f46', bx + fx * 0.4, 4.95, bz + fz * 0.4)
        for (let k = -wide * 0.3; k <= wide * 0.3; k += 0.7) trim.box(0.05, 0.9, 0.05, '#3a3f46', bx + fx * 0.4 + along(k), 4.5, bz + fz * 0.4 + across(k))
      }
      if (b.style !== 'ganj' && i % 2) trim.box(0.9, 0.6, 0.9, '#cfd3d6', b.x + fx * (front + 0.2) + along(wide * 0.3), 5.6, b.z + fz * (front + 0.2) + across(wide * 0.3))
      if (b.style !== 'modern') trim.box(b.w * 0.9, 0.7, 0.2, '#9a8a78', b.x, b.h + 0.8, b.z - b.d / 2 + 0.2).box(b.w * 0.9, 0.7, 0.2, '#9a8a78', b.x, b.h + 0.8, b.z + b.d / 2 - 0.2)
      else trim.box(b.w * 0.4, 1.6, b.d * 0.4, '#8f989f', b.x, b.h + 1.3, b.z)
      const shop = SHOPS[b.style]
      if (shop) {
        const awning = ['#a63d2f', '#1f5c4a', '#2c4a7a', '#b9822f'][i % 4]
        if (b.style !== 'ganj' && b.style !== 'modern') trim.box(fz ? wide - 1 : 1.6, 0.14, fz ? 1.6 : wide - 1, awning, b.x + fx * (front + 0.7), 2.9, b.z + fz * (front + 0.7), fz * 0.22, 0, -fx * 0.22)
        trim.box(fz ? wide - 3 : 0.12, 2.5, fz ? 0.12 : wide - 3, '#2a211d', b.x + fx * (front + 0.02), 1.25, b.z + fz * (front + 0.02))
        const [hi, en] = shop[i % shop.length]
        signs.push({ key: i, pos: [b.x + fx * (front + 0.48), 3.0, b.z + fz * (front + 0.48)], ry, w: Math.min(wide - 1, 8), tex: signTex(hi, en) })
      }
    })
    const meshes = Object.entries(styles).map(([style, geos]) => {
      const merged = mergeColored(geos)
      const t = facadeTex(style)
      const mat = new THREE.MeshStandardMaterial({ map: t.map, emissiveMap: t.glow, emissive: '#ffffff', emissiveIntensity: 0, vertexColors: true, roughness: style === 'modern' ? 0.3 : 0.9, metalness: style === 'modern' ? 0.3 : 0 })
      return { style, geo: merged, mat }
    })
    return { meshes, trim: list.length ? trim.build() : null, signs }
  }, [district])

  const mats = useRef([])
  useLayoutEffect(() => {
    mats.current = data.meshes.map((m) => m.mat)
    mats.current.forEach((m) => night.mats.add(m))
    return () => {
      mats.current.forEach((m) => { night.mats.delete(m); m.dispose() })
      data.meshes.forEach((m) => m.geo.dispose())
      data.trim?.dispose()
    }
  }, [data])

  return (
    <group>
      {data.meshes.map((m) => <mesh key={m.style} geometry={m.geo} material={m.mat} castShadow receiveShadow />)}
      {data.trim && <mesh geometry={data.trim} material={vmat} castShadow receiveShadow />}
      {data.signs.map((s) => (
        <mesh key={s.key} position={s.pos} rotation-y={s.ry}>
          <planeGeometry args={[s.w, s.w / 4]} />
          <meshBasicMaterial map={s.tex} color="#cfcfcf" />
        </mesh>
      ))}
    </group>
  )
}

function mergeColored(geos) {
  const out = new THREE.BufferGeometry()
  for (const name of ['position', 'normal', 'uv', 'color']) {
    const size = name === 'uv' ? 2 : 3
    const arr = new Float32Array(geos.length * 24 * size)
    geos.forEach((g, i) => arr.set(g.attributes[name].array, i * 24 * size))
    out.setAttribute(name, new THREE.BufferAttribute(arr, size))
  }
  const index = []
  geos.forEach((g, i) => { for (const v of g.index.array) index.push(v + i * 24); g.dispose() })
  out.setIndex(index)
  out.computeBoundingSphere()
  return out
}

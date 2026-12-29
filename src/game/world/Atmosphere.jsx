import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { useGame } from '../../store/gameStore.js'
import { live } from '../live.js'
import { glowMat } from './shapes.js'
import { sky as skyState } from './Sky.jsx'
import { beamMat } from '../vehicles/VehicleMesh.jsx'

// Materials that light up after dark register here.
export const night = { factor: 0, mats: new Set() }
export const wet = new Set()

const KEYS = [
  // hour, sky, sun colour, sun intensity, ambient
  [0, '#0a1024', '#8fa6ff', 0.25, 0.35],
  [5, '#2b2a4a', '#ff9d6b', 0.3, 0.45],
  [7, '#f2c6a0', '#ffd2a1', 1.6, 0.8],
  [12, '#dccfb8', '#ffe9c4', 2.5, 1.05],
  [16.5, '#ecc9a0', '#ffc987', 2.3, 0.95],
  [18, '#e59a72', '#ff9a52', 1.5, 0.75],
  [19.5, '#3b2f57', '#a78bd6', 0.45, 0.55],
  [21, '#0c1430', '#8fa6ff', 0.3, 0.4],
  [24, '#0a1024', '#8fa6ff', 0.25, 0.35],
]
const a = new THREE.Color(), b = new THREE.Color(), grey = new THREE.Color('#8b95a3')
const TOPS = [[0, '#030616'], [5, '#141a3a'], [7, '#6f95d0'], [12, '#4d86d6'], [16.5, '#5c85c8'], [18, '#4a5894'], [19.5, '#171a44'], [21, '#050a20'], [24, '#030616']]

export default function Atmosphere() {
  const { scene, gl } = useThree()
  const sun = useRef()
  const hemi = useRef()
  const rain = useRef()
  const quality = useGame((s) => s.settings.quality)
  const acc = useRef(0)

  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl)
    const env = pm.fromScene(new RoomEnvironment(), 0.04)
    scene.environment = env.texture
    scene.background = new THREE.Color('#e59a72')
    scene.fog = new THREE.Fog('#e59a72', 60, 420)
    return () => { env.dispose(); pm.dispose(); scene.environment = null }
  }, [scene, gl])

  const drops = useMemo(() => {
    const p = new Float32Array(1800 * 6)
    for (let i = 0; i < 1800; i++) {
      const x = (Math.random() - 0.5) * 80, y = Math.random() * 30, z = (Math.random() - 0.5) * 80
      p.set([x, y, z, x + 0.05, y + 0.7, z], i * 6)
    }
    return p
  }, [])

  useFrame(({ camera }, dt) => {
    if (!scene.fog || !scene.background) return // not set up on the very first frame
    const st = useGame.getState()
    if (!st.paused) {
      live.clock += dt
      acc.current += dt
      if (acc.current > 0.5) { // 1 game hour = 60 real seconds at normal speed
        st.set({ hour: (st.hour + (acc.current / 60) * st.settings.timeScale) % 24 })
        acc.current = 0
      }
    }
    const h = st.hour
    let i = 0
    while (h >= KEYS[i + 1][0]) i++
    const k0 = KEYS[i], k1 = KEYS[i + 1], f = (h - k0[0]) / (k1[0] - k0[0])
    const mix = (n) => a.set(k0[n]).lerp(b.set(k1[n]), f)
    const rainy = st.weather === 'rain', hazy = st.weather === 'haze'
    const sky = mix(1)
    if (rainy) sky.lerp(grey, 0.5 * (h > 6 && h < 19 ? 1 : 0.2))
    scene.background.copy(sky)
    skyState.horizon.copy(sky)
    let j = 0
    while (h >= TOPS[j + 1][0]) j++
    skyState.top.set(TOPS[j][1]).lerp(b.set(TOPS[j + 1][1]), (h - TOPS[j][0]) / (TOPS[j + 1][0] - TOPS[j][0]))
    if (rainy) skyState.top.lerp(grey, h > 6 && h < 19 ? 0.7 : 0.15)
    skyState.cloud = rainy ? 1 : hazy ? 0.5 : 0
    scene.fog.color.copy(sky)
    scene.fog.near = hazy ? 15 : rainy ? 30 : 80
    scene.fog.far = live.flying ? 900 : hazy ? 170 : rainy ? 260 : 460
    scene.environmentIntensity = 0.12 + Math.max(0, Math.sin(((h - 6) / 12) * Math.PI)) * 0.22
    const dim = rainy ? 0.55 : 1
    sun.current.color.copy(mix(2))
    sun.current.intensity = (k0[3] + (k1[3] - k0[3]) * f) * dim
    hemi.current.intensity = k0[4] + (k1[4] - k0[4]) * f
    const ang = ((h - 6) / 12) * Math.PI
    const p = live.player
    const inside = !!st.metro
    sun.current.position.set(p.x + Math.cos(ang) * 60, Math.max(18, Math.abs(Math.sin(ang)) * 80), p.z + 35)
    sun.current.target.position.set(p.x, 0, p.z)
    sun.current.target.updateMatrixWorld()
    const up = Math.sin(ang)
    skyState.sunDir.set(Math.cos(ang), Math.abs(up) * 0.9 + 0.03, 0.55)
    skyState.sunColor.copy(sun.current.color).multiplyScalar(up > -0.05 ? 1 : 0.35)

    night.factor = h >= 19 || h < 5.5 ? 1 : h >= 17.5 ? (h - 17.5) / 1.5 : h < 7 ? (7 - h) / 1.5 : 0
    skyState.night = night.factor
    beamMat.opacity = night.factor * 0.55
    night.mats.forEach((m) => { m.emissiveIntensity = night.factor * 0.9 })
    glowMat.emissiveIntensity = 0.15 + night.factor * 1.6
    wet.forEach((m) => {
      m.roughness = rainy ? 0.12 : 0.92
      m.metalness = rainy ? 0.55 : 0
      m.envMapIntensity = rainy ? 1.6 : 0.3
    })

    rain.current.visible = rainy && !inside
    if (rainy) {
      const pos = rain.current.geometry.attributes.position
      for (let j = 0; j < pos.count; j += 2) {
        let y = pos.getY(j) - dt * 26
        if (y < 0) y += 30
        pos.setY(j, y)
        pos.setY(j + 1, y + 0.7)
      }
      pos.needsUpdate = true
      rain.current.position.set(camera.position.x, 0, camera.position.z)
    }
  })

  return (
    <>
      <hemisphereLight ref={hemi} args={['#dfe8ff', '#6b5a48', 1]} />
      <directionalLight key={quality} ref={sun} castShadow={quality !== 'low'} shadow-mapSize={quality === 'ultra' ? [4096, 4096] : [2048, 2048]} shadow-camera-left={-55} shadow-camera-right={55} shadow-camera-top={55} shadow-camera-bottom={-55} shadow-camera-far={220} shadow-bias={-0.0004} shadow-normalBias={0.05} />
      <lineSegments ref={rain} frustumCulled={false}>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[drops, 3]} /></bufferGeometry>
        <lineBasicMaterial color="#c9dcff" transparent opacity={0.45} />
      </lineSegments>
    </>
  )
}

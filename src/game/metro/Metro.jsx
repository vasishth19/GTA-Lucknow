// Elevated viaduct with a moving train (Alambagh to Charbagh) plus a playable platform.
// The platform interior is a fictional game space placed far off the map.
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { RigidBody, CuboidCollider } from '@react-three/rapier'
import Character from '../player/Character.jsx'
import { Kit, vmat, glowMat } from '../world/shapes.js'
import { signTex, canvasTex } from '../world/textures.js'
import { RED_LINE, HINDI } from '../../data/metro.js'
import { useGame } from '../../store/gameStore.js'
import { live } from '../live.js'
import { chime, speak } from '../audio/audio.js'

export const HALL = { x: 2000, z: 0, trackZ: -6 }
const CYCLE = 24 // seconds between trains

function coach(k, x, doorsOpen) {
  k.box(9.6, 0.5, 2.8, '#9aa2ab', x, 0.55, 0).box(9.6, 0.55, 2.8, '#e8ebee', x, 3.15, 0).box(9.62, 0.16, 2.82, '#c8323c', x, 2.85, 0)
  for (const dx of [-4.5, -1.6, 1.6, 4.5]) k.box(dx === -4.5 || dx === 4.5 ? 0.6 : 1.3, 2.1, 2.76, '#d8dde2', x + dx, 1.8, 0)
  for (const dx of [-3.15, 0, 3.15]) {
    if (!doorsOpen) k.box(1.9, 2.1, 2.7, '#36566e', x + dx, 1.8, 0)
    else for (const s of [-1, 1]) k.box(0.3, 2.1, 2.84, '#36566e', x + dx + s * 0.95, 1.8, 0)
  }
}
const trainGeo = (open) => { const k = new Kit(); for (const x of [-10, 0, 10]) coach(k, x, open); return k.build() }

function Viaduct() {
  const geo = useMemo(() => {
    const k = new Kit()
    const Y = 8
    k.box(200, 1, 5, '#b9b4aa', -321, Y, 414) // along Alambagh
    k.box(5, 1, 170, '#b9b4aa', -218.5, Y, 330) // north to Charbagh
    for (let x = -415; x <= -225; x += 24) k.box(1.4, Y, 1.4, '#a8a298', x, Y / 2, 414)
    for (let z = 250; z <= 390; z += 28) k.box(1.4, Y, 1.4, '#a8a298', -218.5, Y / 2, z)
    for (const x of [-270, -312]) { k.box(18, 0.4, 9, '#c8323c', x, 13.4, 414); for (const dx of [-8, 8]) for (const dz of [-4, 4]) k.box(0.3, 5, 0.3, '#d8dde2', x + dx, 11, 414 + dz) }
    for (const s of [-1, 1]) { k.box(200, 0.12, 0.14, '#555555', -321, Y + 0.57, 414 + s * 0.8); k.box(0.14, 0.12, 170, '#555555', -218.5 + s * 0.8, Y + 0.57, 330) }
    return k.build()
  }, [])
  const train = useRef()
  const car = useMemo(() => trainGeo(false), [])
  useFrame(() => {
    // shuttles along the elevated section, pausing at Alambagh
    const t = (live.clock % 40) / 40
    const x = t < 0.35 ? -400 + (t / 0.35) * 130 : t < 0.5 ? -270 : -270 + ((t - 0.5) / 0.5) * 36
    train.current.position.set(x, 8.2, 414)
  })
  return (
    <group>
      <mesh geometry={geo} material={vmat} castShadow />
      <mesh ref={train} geometry={car} material={vmat} />
      <RigidBody type="fixed" colliders={false}>
        {Array.from({ length: 8 }, (_, i) => <CuboidCollider key={i} args={[0.7, 4, 0.7]} position={[-415 + i * 24, 4, 414]} />)}
        {Array.from({ length: 6 }, (_, i) => <CuboidCollider key={'z' + i} args={[0.7, 4, 0.7]} position={[-218.5, 4, 250 + i * 28]} />)}
      </RigidBody>
    </group>
  )
}

export const platform = { doorsOpen: false, secondsToTrain: 6 }

function Platform() {
  const { x, z, trackZ } = HALL
  const station = useGame((s) => s.metro?.station)
  const geo = useMemo(() => {
    const k = new Kit()
    k.box(60, 0.3, 14, '#cfc8ba', x, -0.15, z + 3)
    k.box(60, 0.02, 0.5, '#f2c21a', x, 0.02, z - 3.3)
    k.box(60, 0.3, 6, '#3b3833', x, -0.2, trackZ)
    k.box(60, 8, 0.5, '#8b96a0', x, 3, trackZ - 3.2).box(60, 8, 0.5, '#d9d4c8', x, 3, z + 10)
    for (const s of [-1, 1]) k.box(0.5, 8, 20, '#b9b4aa', x + s * 30, 3, z + 0.5)
    for (let dx = -24; dx <= 24; dx += 12) k.cyl(0.4, 0.4, 7, '#c8323c', x + dx, 3.5, z + 9.3, 10)
    for (let dx = -20; dx <= 20; dx += 10) k.box(2.4, 0.4, 0.7, '#4a6f8a', x + dx, 0.45, z + 9)
    return k.build()
  }, [x, z, trackZ])
  const lamps = useMemo(() => { const k = new Kit(); for (let dx = -24; dx <= 24; dx += 8) k.box(3, 0.12, 0.5, '#fff6da', x + dx, 6.6, z + 2); return k.build() }, [x, z])
  const open = useMemo(() => trainGeo(true), []), shut = useMemo(() => trainGeo(false), [])
  const train = useRef(), people = useRef([]), groups = useRef([])
  const board = useMemo(() => canvasTex(1024, 192, () => {}), [])
  const t0 = useRef(null), lastText = useRef(''), arrived = useRef(false)

  useFrame((_, dt) => {
    const g = useGame.getState()
    if (!g.metro || g.metro.phase !== 'platform') { t0.current = null; platform.doorsOpen = false; return }
    if (t0.current === null) { t0.current = live.clock; arrived.current = false }
    const t = (live.clock - t0.current) % CYCLE
    // 0-6 approaching, 6-18 stopped with doors open from 7 to 17, then leaving
    let tx = x, isOpen = false
    if (t < 6) tx = x - Math.pow(1 - t / 6, 2) * 90
    else if (t < 17) isOpen = t > 7
    else tx = x + Math.pow((t - 17) / 7, 2) * 100
    train.current.position.set(tx, 0, trackZ)
    train.current.geometry = isOpen ? open : shut
    if (isOpen && !platform.doorsOpen) { chime(); speak('Kripya darwazon se door khade rahein.', 3) }
    platform.doorsOpen = isOpen
    platform.secondsToTrain = t < 7 ? Math.ceil(7 - t) : isOpen ? 0 : Math.ceil(CYCLE - t + 7)
    const text = `${g.metro.dest}|${isOpen ? 'दरवाज़े खुले हैं · BOARD NOW (press E)' : `अगली ट्रेन · Next train in ${platform.secondsToTrain}s`}`
    if (text !== lastText.current) {
      lastText.current = text
      const c = board.image.getContext('2d')
      c.fillStyle = '#081018'; c.fillRect(0, 0, 1024, 192)
      c.fillStyle = '#ffb52e'; c.textAlign = 'center'; c.font = '600 56px "Segoe UI", sans-serif'
      c.fillText(`Red Line → ${text.split('|')[0]}`, 512, 72)
      c.fillStyle = '#7ee0ff'; c.font = '600 48px "Segoe UI", sans-serif'
      c.fillText(text.split('|')[1], 512, 150)
      board.needsUpdate = true
    }
    // passengers: some step off the train and walk away, others drift towards the doors
    people.current.forEach((p, i) => {
      const grp = groups.current[i]
      if (!p || !grp) return
      const door = x + [-13.15, -10, -3.15, 3.15, 10, 13.15][i]
      const boarding = i % 2 === 0
      const k = Math.max(0, Math.min(1, (t - 7.5 - (boarding ? 3 : 0)) / 4))
      const waitZ = z - 1 + (i % 3)
      const pz = boarding ? (t > 7.5 ? waitZ + (trackZ + 1.6 - waitZ) * k : waitZ) : -4 + k * (10 + (i % 3))
      grp.visible = boarding ? k < 1 : t > 7.5 && k < 1
      grp.position.set(door + (boarding ? 1.1 : -0.8), 0, pz)
      grp.rotation.y = boarding ? Math.PI : 0
      p.pose(k > 0 && k < 1 ? 'walk' : 'idle', live.clock + i, dt)
    })
  })

  return (
    <group>
      <mesh geometry={geo} material={vmat} receiveShadow />
      <mesh geometry={lamps} material={glowMat} />
      <mesh ref={train} geometry={shut} material={vmat} position={[x - 90, 0, trackZ]} />
      {[0, 1, 2, 3, 4, 5].map((i) => <group key={i} ref={(r) => (groups.current[i] = r)}><Character ref={(r) => (people.current[i] = r)} look={[1, 3, 2, 7, 4, 9][i]} /></group>)}
      {[-14, 14].map((dx) => <mesh key={dx} position={[x + dx, 4.6, z + 1]}><planeGeometry args={[9, 1.7]} /><meshBasicMaterial map={board} side={THREE.DoubleSide} /></mesh>)}
      {station && [-18, 0, 18].map((dx) => (
        <mesh key={dx} position={[x + dx, 4.4, trackZ - 2.9]}><planeGeometry args={[9, 2.25]} /><meshBasicMaterial map={signTex(HINDI[station] || station, station.toUpperCase(), '#17407a')} /></mesh>
      ))}
      <pointLight position={[x - 14, 5.5, z + 2]} intensity={60} distance={30} color="#fff2d8" />
      <pointLight position={[x + 14, 5.5, z + 2]} intensity={60} distance={30} color="#fff2d8" />
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[30, 2, 0.25]} position={[x, 2, z - 3.9]} />
        <CuboidCollider args={[30, 2, 0.25]} position={[x, 2, z + 10]} />
        <CuboidCollider args={[0.25, 2, 10]} position={[x - 30, 2, z]} />
        <CuboidCollider args={[0.25, 2, 10]} position={[x + 30, 2, z]} />
      </RigidBody>
    </group>
  )
}

export default function Metro() {
  return <><Viaduct /><Platform /></>
}

export const stationsBetween = (a, b) => {
  const i = RED_LINE.indexOf(a), j = RED_LINE.indexOf(b)
  return i < j ? RED_LINE.slice(i + 1, j + 1) : RED_LINE.slice(j, i).reverse()
}

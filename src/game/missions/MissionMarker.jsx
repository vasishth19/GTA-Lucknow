import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGame } from '../../store/gameStore.js'
import { MISSIONS } from './MissionData.js'
import { live } from '../live.js'
import { success, tone } from '../audio/audio.js'
import Character from '../player/Character.jsx'
import { findRoute } from '../../data/route.js'
import { COINS } from '../../data/progress.js'

// shared with the minimap
export const gps = { path: [] }

export function targets(state) {
  const j = state.job
  if (j) return [{ i: -1, ...(j.stage === 'pickup' ? { pos: j.from.pos, label: `Pick up at ${j.from.name}` } : { pos: j.to.pos, label: `Drop at ${j.to.name}` }) }]
  const m = state.mission
  if (!m || m.result) return []
  const def = MISSIONS.find((x) => x.id === m.id)
  const idx = def.anyOrder ? m.remaining : [m.remaining[0]]
  return idx.map((i) => ({ i, ...def.steps[i] }))
}

export default function MissionMarker() {
  const refs = useRef([]), way = useRef(), acc = useRef(0)
  const arrows = useRef(), coins = useRef([]), fare = useRef(), person = useRef(), routeClock = useRef(0)
  const dummy = useRef(new THREE.Object3D())
  useFrame((_, dt) => {
    const g = useGame.getState()
    const list = targets(g)
    refs.current.forEach((r, i) => {
      if (!r) return
      r.visible = i < list.length
      if (i < list.length) { r.position.set(list[i].pos[0], 0, list[i].pos[1]); r.children[0].rotation.y += dt }
    })
    way.current.visible = !!g.waypoint
    if (g.waypoint) {
      way.current.position.set(g.waypoint[0], 20, g.waypoint[1])
      if (Math.hypot(g.waypoint[0] - live.player.x, g.waypoint[1] - live.player.z) < 8) g.set({ waypoint: null })
    }
    // GPS: refresh the route a few times a second and lay arrows along it
    const p = live.player
    if ((routeClock.current -= dt) <= 0) {
      routeClock.current = 0.4
      const goal = list.length === 1 ? list[0].pos : g.waypoint || [...list].sort((a, b) => Math.hypot(a.pos[0] - p.x, a.pos[1] - p.z) - Math.hypot(b.pos[0] - p.x, b.pos[1] - p.z))[0]?.pos
      gps.path = goal && p.x < 1500 ? findRoute([p.x, p.z], goal) : []
    }
    let n = 0, travelled = 0
    const o = dummy.current
    for (let i = 0; i < gps.path.length - 1 && n < 30 && g.screen === 'play'; i++) {
      const [ax, az] = gps.path[i], [bx, bz] = gps.path[i + 1]
      const l = Math.hypot(bx - ax, bz - az)
      for (let d = 7 - (travelled % 7); d < l && n < 30; d += 7) {
        if (travelled + d < 6) continue
        o.position.set(ax + ((bx - ax) * d) / l, 0.2, az + ((bz - az) * d) / l)
        o.rotation.set(0, Math.atan2(bx - ax, bz - az), 0)
        o.updateMatrix()
        arrows.current.setMatrixAt(n++, o.matrix)
      }
      travelled += l
    }
    arrows.current.count = n
    arrows.current.instanceMatrix.needsUpdate = true
    // waiting passenger
    const j = g.job
    fare.current.visible = !!j && j.stage === 'pickup'
    if (fare.current.visible) {
      fare.current.position.set(j.from.pos[0] + 2.5, 0.1, j.from.pos[1] + 2.5)
      person.current?.pose('wave', live.clock, dt)
    }
    // coins
    coins.current.forEach((c, i) => {
      if (!c) return
      c.visible = !g.coins.includes(i)
      if (!c.visible) return
      c.rotation.y = live.clock * 2.5 + i
      if (g.screen === 'play' && Math.hypot(COINS[i][0] - p.x, COINS[i][1] - p.z) < (live.vehicle ? 3.5 : 1.8)) { g.collect(i); success() }
    })
    if (j && !g.paused && !g.panel && live.vehicle && Math.abs(live.speed) < 15) {
      const [tx, tz] = list[0].pos
      if (Math.hypot(tx - p.x, tz - p.z) < 9) { success(); g.reachFare() }
    }
    const m = g.mission
    if (!m || m.result || g.paused) return
    const def = MISSIONS.find((x) => x.id === m.id)
    if (m.left != null) {
      acc.current += dt
      if (acc.current >= 0.25) {
        const left = m.left - acc.current
        acc.current = 0
        if (left <= 0) { g.failMission('Time ran out'); tone(160, 0.6, 'sawtooth', 0.1); return }
        g.set({ mission: { ...m, left } })
      }
    }
    for (const t of list) {
      if (t.buy || t.fire) continue
      if (t.heli) {
        const f = live.flying
        if (!f?.heli || f.y > 6 || Math.hypot(t.pos[0] - f.x, t.pos[1] - f.z) > 14) continue
        g.advanceMission(t.i)
        success()
        break
      }
      if (Math.hypot(t.pos[0] - live.player.x, t.pos[1] - live.player.z) > (live.vehicle ? 8 : 4.5)) continue
      if (def.vehicle && !live.vehicle) continue
      if (def.vehicle && Math.abs(live.speed) > 25) continue // slow down to pick up / drop
      const last = g.mission.remaining.length === 1
      g.advanceMission(t.i)
      last ? success() : tone(880, 0.25, 'triangle', 0.15)
      break
    }
  })
  return (
    <group>
      {Array.from({ length: 6 }, (_, i) => (
        <group key={i} ref={(r) => (refs.current[i] = r)} visible={false}>
          <mesh position-y={2.6}><octahedronGeometry args={[0.8]} /><meshBasicMaterial color="#ffd23f" toneMapped={false} /></mesh>
          <mesh position-y={15}><cylinderGeometry args={[2.6, 2.6, 30, 20, 1, true]} /><meshBasicMaterial color="#ffd23f" transparent opacity={0.16} side={THREE.DoubleSide} depthWrite={false} /></mesh>
          <mesh rotation-x={-Math.PI / 2} position-y={0.2}><ringGeometry args={[2.4, 3, 28]} /><meshBasicMaterial color="#ffd23f" /></mesh>
        </group>
      ))}
      <instancedMesh ref={arrows} args={[null, null, 30]} frustumCulled={false}>
        <coneGeometry args={[0.7, 1.6, 3]} onUpdate={(geo) => { if (!geo.userData.flat) { geo.userData.flat = true; geo.rotateX(Math.PI / 2); geo.scale(1, 0.08, 1) } }} />
        <meshBasicMaterial color="#37d6ff" transparent opacity={0.75} />
      </instancedMesh>
      {COINS.map(([x, z], i) => (
        <group key={i} ref={(r) => (coins.current[i] = r)} position={[x, 1.1, z]}>
          <mesh rotation-x={Math.PI / 2}><cylinderGeometry args={[0.45, 0.45, 0.1, 18]} /><meshStandardMaterial color="#ffcb3d" emissive="#a86f00" emissiveIntensity={0.6} metalness={0.8} roughness={0.3} /></mesh>
        </group>
      ))}
      <group ref={fare} visible={false}><Character ref={person} look={3} /></group>
      <mesh ref={way} visible={false}><cylinderGeometry args={[0.5, 0.5, 40, 8]} /><meshBasicMaterial color="#37d6ff" transparent opacity={0.45} /></mesh>
    </group>
  )
}

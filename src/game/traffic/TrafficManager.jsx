// Left-hand (Indian) traffic that follows lanes, obeys signals, queues and honks.
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RigidBody, CuboidCollider, useBeforePhysicsStep } from '@react-three/rapier'
import * as THREE from 'three'
import VehicleMesh from '../vehicles/VehicleMesh.jsx'
import { TYPES, paintFor } from '../vehicles/models.js'
import { NODES, isSignal, signalState } from '../../data/map.js'
import { live } from '../live.js'
import { useGame } from '../../store/gameStore.js'
import { horn } from '../audio/audio.js'

const MIX = ['auto', 'hatchback', 'motorcycle', 'erickshaw', 'sedan', 'scooter', 'auto', 'suv', 'bus', 'motorcycle', 'hatchback', 'scooter']
export const COUNT = 46

// how busy the roads are at each hour
export const rush = (h) => (h >= 8 && h < 10.5 ? 1 : h >= 17 && h < 21 ? 0.95 : h >= 10.5 && h < 17 ? 0.65 : h >= 21 && h < 23 ? 0.4 : h >= 6 && h < 8 ? 0.45 : 0.15)

const dirOf = (a, b) => [Math.sign(b.x - a.x), Math.sign(b.z - a.z)]
const lane = (node, d, off) => ({ x: node.x + d[1] * off, z: node.z - d[0] * off })

function place(c, around, min) {
  const edges = []
  for (const n of NODES) for (const id of n.links) {
    const m = NODES[id]
    const t = 0.15 + Math.random() * 0.7
    const x = n.x + (m.x - n.x) * t, z = n.z + (m.z - n.z) * t
    const d = Math.hypot(x - around.x, z - around.z)
    if (d > min && d < 190) edges.push({ n, m, t })
  }
  for (let tries = 0; tries < 8 && edges.length; tries++) {
    const e = edges[Math.floor(Math.random() * edges.length)]
    const d = dirOf(e.n, e.m)
    const p = lane({ x: e.n.x + (e.m.x - e.n.x) * e.t, z: e.n.z + (e.m.z - e.n.z) * e.t }, d, c.off)
    if (live.traffic.some((o) => o !== c && Math.hypot(o.x - p.x, o.z - p.z) < 12)) continue
    Object.assign(c, { from: e.n.id, to: e.m.id, x: p.x, z: p.z, dx: d[0], dz: d[1], yaw: Math.atan2(d[0], d[1]), v: 4, wait: 0 })
    return
  }
  c.x = 0; c.z = 2000 + c.i * 20 // parked out of sight until a slot opens
}

function make(i) {
  const type = MIX[i % MIX.length]
  const two = type === 'motorcycle' || type === 'scooter'
  return { i, type, off: two ? 6 : 3.4, len: TYPES[type].size[2], top: Math.min(13, TYPES[type].max * 0.5) * (0.85 + Math.random() * 0.3), x: 0, z: 2000 + i * 20, dx: 1, dz: 0, yaw: 0, v: 0, from: 0, to: 0, wait: 0, stuck: 0 }
}

export default function TrafficManager() {
  const cars = useMemo(() => Array.from({ length: COUNT }, (_, i) => make(i)), [])
  const bodies = useRef([])
  const init = useRef(false)
  const q = useMemo(() => new THREE.Quaternion(), [])
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), [])

  useBeforePhysicsStep(() => {
    const g = useGame.getState()
    const p = live.player
    const dt = 1 / 60
    const centre = g.screen === 'menu' ? { x: -440, z: 0 } : p
    if (!init.current) { live.traffic = cars; cars.forEach((c) => place(c, centre, 20)); init.current = true }
    const active = Math.round(COUNT * rush(g.hour) * (g.weather === 'rain' ? 0.85 : 1))
    for (const c of cars) {
      const rb = bodies.current[c.i]
      if (!rb) continue
      const far = Math.hypot(c.x - centre.x, c.z - centre.z)
      if (c.i >= active) { if (far > 90) { c.x = 0; c.z = 2000 + c.i * 20 } }
      else if (far > 230 || c.stuck > 14) { c.stuck = 0; place(c, centre, 80) }
      if (c.z >= 1999) { rb.setNextKinematicTranslation({ x: c.i * 12, y: -30, z: 2000 }); continue }
      if (g.paused) continue

      const to = NODES[c.to]
      const remain = (to.x - c.x) * c.dx + (to.z - c.z) * c.dz
      let target = c.top * (g.weather === 'rain' ? 0.75 : 1)
      if (c.dead > live.clock) target = 0
      // red light
      if (isSignal(to) && remain > 11 + c.len && remain < 30 + c.len && signalState(live.clock, c.dx ? 'x' : 'z') !== 'green') target = Math.min(target, Math.max(0, (remain - 12.5 - c.len) * 0.9))
      // something ahead in my lane
      let blockedByPlayer = false
      const ahead = (x, z, half) => {
        const rx = x - c.x, rz = z - c.z
        const f = rx * c.dx + rz * c.dz
        const s = Math.abs(rx * c.dz - rz * c.dx)
        if (f > 0 && f < 16 && s < 1.9) {
          const gap = f - c.len - half - 1.4
          if (gap * 1.3 < target) { target = Math.max(0, gap * 1.3); return true }
        }
        return false
      }
      for (const o of cars) if (o !== c && o.z < 1999) {
        // cross traffic only yields one way, so two cars never deadlock
        if (o.dx === c.dx && o.dz === c.dz) ahead(o.x, o.z, o.len)
        else if (c.i > o.i && c.stuck < 4) ahead(o.x, o.z, o.len)
      }
      if (!live.vehicle) blockedByPlayer = p.x < 1500 && ahead(p.x, p.z, 0.4)
      for (const [id, v] of live.vehicles) {
        const t = v.body.translation()
        if (ahead(t.x, t.z, v.size[2]) && id === live.vehicle) blockedByPlayer = true
      }
      c.v += Math.max(-18 * dt, Math.min(5 * dt, target - c.v))
      c.stuck = c.v < 0.3 ? c.stuck + dt : 0
      if (c.v < 1 && (blockedByPlayer || c.stuck > 3)) {
        c.wait -= dt
        if (c.wait <= 0) { c.wait = 2 + Math.random() * 4; horn(far, c.type === 'bus' ? 230 : c.type === 'motorcycle' ? 620 : 430) }
      }
      // turn or continue at the node
      const d = [c.dx, c.dz]
      const stopAt = to.links.length > 1 ? c.off : 0
      if (remain <= stopAt) {
        const options = to.links.filter((id) => id !== c.from)
        const next = options.length ? options[Math.floor(Math.random() * options.length)] : c.from
        c.from = c.to; c.to = next
        const nd = dirOf(to, NODES[next])
        c.dx = nd[0]; c.dz = nd[1]
      } else { c.x += d[0] * c.v * dt; c.z += d[1] * c.v * dt }
      // ease into the lane and heading (smooth corners)
      const want = lane(NODES[c.from], [c.dx, c.dz], c.off)
      const k = Math.min(1, dt * Math.max(1.5, c.v * 0.45))
      if (c.dx) c.z += (want.z - c.z) * k
      else c.x += (want.x - c.x) * k
      const heading = Math.atan2(c.dx, c.dz)
      c.yaw += Math.atan2(Math.sin(heading - c.yaw), Math.cos(heading - c.yaw)) * Math.min(1, dt * 7)
      rb.setNextKinematicTranslation({ x: c.x, y: 0.02, z: c.z })
      rb.setNextKinematicRotation(q.setFromAxisAngle(up, c.yaw))
    }
  })

  return cars.map((c) => (
    <RigidBody key={c.i} ref={(r) => (bodies.current[c.i] = r)} type="kinematicPosition" colliders={false} position={[c.i * 12, -30, 2000]}>
      <CuboidCollider args={[TYPES[c.type].size[0] * 0.95, TYPES[c.type].size[1], c.len * 0.97]} position={[0, TYPES[c.type].size[1], 0]} />
      <VehicleMesh traffic type={c.type} color={paintFor(c.type, c.i)} />
    </RigidBody>
  ))
}

export function Horn() {
  useFrame(() => {
    if (live.horn > 0) { live.horn = 0; horn(0, live.vehicle && live.vehicles.get(live.vehicle)?.type === 'bus' ? 230 : 440) }
  })
  return null
}

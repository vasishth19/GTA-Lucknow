import { useRef, useState } from 'react'
import { RigidBody, CuboidCollider, useBeforePhysicsStep } from '@react-three/rapier'
import * as THREE from 'three'
import VehicleMesh from './VehicleMesh.jsx'
import Character from '../player/Character.jsx'
import { TYPES, paintFor } from './models.js'
import { live } from '../live.js'
import { keys, axis } from '../../hooks/useKeyboard.js'
import { useGame } from '../../store/gameStore.js'
import { watchDriving } from '../police/rules.js'
import { tone } from '../audio/audio.js'

// Parked, enterable vehicles: [id, type, x, z, yaw]
const E = Math.PI / 2
export const PARKED = [
  ['p1', 'hatchback', 12, 6, E], ['p2', 'motorcycle', 2, 6.4, E], ['p3', 'auto', -14, 6, E], ['p4', 'sedan', 34, -6, -E],
  ['p5', 'scooter', -28, 6.4, E], ['p6', 'suv', -42, -6, -E], ['p7', 'auto', -176, 246, E], ['p8', 'sedan', -150, 246, E],
  ['p9', 'erickshaw', -226, 72, 0], ['p10', 'bus', -376, 428, 0], ['p11', 'auto', -318, 406, E], ['p12', 'motorcycle', 186, -346, E],
  ['p13', 'suv', 390, 114, E], ['p14', 'hatchback', -444, 80, 0], ['p15', 'scooter', 10, -346, E], ['p16', 'bus', -360, 428, 0],
]

// hard collisions cost health; nobody dies, you just visit a clinic
function crash(lost) {
  const g = useGame.getState()
  const health = g.health - Math.round(lost * 1.5)
  tone(70, 0.3, 'square', 0.12)
  g.complain()
  if (health > 0) return g.set({ health })
  g.set({ health: 60, money: Math.max(0, g.money - 100) })
  g.toast('Clinic visit after that crash (−₹100). Zara aaram se, janaab!', 'warn')
}

const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0)

function Drivable({ id, type, x, z, yaw, index }) {
  const body = useRef()
  const [driven, setDriven] = useState(false)
  const t = TYPES[type]
  const speed = useRef(0)
  const wheel = useRef(0)

  const register = (rb) => {
    body.current = rb
    if (rb) live.vehicles.set(id, { body: rb, type, size: t.size })
    else live.vehicles.delete(id)
  }

  useBeforePhysicsStep(() => {
    const rb = body.current
    if (!rb) return
    const mine = live.vehicle === id
    if (mine !== driven) setDriven(mine)
    const v = rb.linvel()
    const r = rb.rotation()
    const heading = Math.atan2(2 * (r.w * r.y + r.x * r.z), 1 - 2 * (r.y * r.y + r.x * r.x))
    if (!mine) {
      speed.current = 0
      // parked: bumps still push it, then it settles
      rb.setLinvel({ x: v.x * 0.9, y: v.y, z: v.z * 0.9 }, false)
      rb.setAngvel({ x: 0, y: 0, z: 0 }, false)
      return
    }
    const dt = 1 / 60
    const paused = useGame.getState().paused || !!useGame.getState().panel
    const { f, r: side } = paused ? { f: 0, r: 0 } : axis()
    wheel.current += (side - wheel.current) * Math.min(1, dt * 9)
    const steer = wheel.current
    const fx = Math.sin(heading), fz = Math.cos(heading)
    // read back the real velocity so that hitting something slows the vehicle
    let s = v.x * fx + v.z * fz
    const lost = Math.abs(speed.current) - Math.abs(s)
    if (lost > 7 && !paused) crash(lost)
    const wetRoad = useGame.getState().weather === 'rain'
    if (f > 0) s += (s < -0.5 ? 22 : t.accel * (1 - Math.max(0, s) / t.max)) * dt
    else if (f < 0) s -= (s > 0.5 ? (wetRoad ? 15 : 24) : t.accel * 0.6) * dt
    else s -= Math.sign(s) * Math.min(Math.abs(s), 3.5 * dt)
    if (keys.Space) s -= Math.sign(s) * Math.min(Math.abs(s), (wetRoad ? 14 : 28) * dt)
    s = Math.max(-7, Math.min(t.max, s))
    const grip = Math.min(1, Math.abs(s) / 5)
    const yawRate = -steer * t.turn * (keys.Space ? 1.45 : 1) * grip * Math.sign(s || 1) * (1 - Math.min(0.55, Math.abs(s) / 60))
    const h = heading + yawRate * dt
    rb.setRotation(q.setFromAxisAngle(up, h), true)
    rb.setAngvel({ x: 0, y: 0, z: 0 }, true)
    rb.setLinvel({ x: Math.sin(h) * s, y: v.y, z: Math.cos(h) * s }, true)
    speed.current = s
    live.speed = s * 3.6
    const p = rb.translation()
    Object.assign(live.player, { x: p.x, y: p.y, z: p.z, yaw: h })
    if (!paused) watchDriving(p, s, h)
  })

  const two = type === 'motorcycle' || type === 'scooter'
  return (
    <RigidBody ref={register} position={[x, 0.15, z]} rotation={[0, yaw, 0]} colliders={false} enabledRotations={[false, true, false]} canSleep={false} ccd>
      <CuboidCollider args={[t.size[0], t.size[1], t.size[2]]} position={[0, t.size[1] + 0.02, 0]} friction={0} />
      <VehicleMesh type={type} color={paintFor(type, index)} driver={driven && !two} />
      {driven && two && <group position={[0, 0.25, -0.3]}><Character look={0} seated /></group>}
    </RigidBody>
  )
}

export default function Vehicles({ extra }) {
  return (
    <>
      {PARKED.map(([id, type, x, z, yaw], i) => <Drivable key={id} id={id} type={type} x={x} z={z} yaw={yaw} index={i} />)}
      {extra && <Drivable key={extra.id} id={extra.id} type={extra.type} x={extra.x} z={extra.z} yaw={extra.yaw} index={3} />}
    </>
  )
}

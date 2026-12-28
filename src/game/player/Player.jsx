import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RigidBody, CapsuleCollider, useRapier, useBeforePhysicsStep } from '@react-three/rapier'
import Character from './Character.jsx'
import CustomCharacter from './CustomCharacter.jsx'
import { useAssets } from '../assets.js'
import { live, teleport } from '../live.js'
import { axis } from '../../hooks/useKeyboard.js'
import { useGame } from '../../store/gameStore.js'

const HALF = 0.9 // capsule centre height above the feet

export default function Player() {
  const body = useRef(), collider = useRef(), mesh = useRef(), anim = useRef()
  const { world, rapier } = useRapier()
  const skin = useAssets((s) => s.character)
  const ctrl = useRef(null)
  const st = useRef({ vy: 0, yaw: Math.PI, state: 'idle', inCar: false })

  useEffect(() => {
    const c = world.createCharacterController(0.03)
    c.enableAutostep(0.35, 0.2, false)
    c.enableSnapToGround(0.3)
    c.setUp({ x: 0, y: 1, z: 0 })
    ctrl.current = c
    return () => { world.removeCharacterController(c); ctrl.current = null }
  }, [world])

  useBeforePhysicsStep(() => {
    const rb = body.current, col = collider.current, c = ctrl.current
    if (!rb || !col || !c) return
    const s = st.current, dt = 1 / 60
    const g = useGame.getState()

    if (teleport.request) {
      const t = teleport.request
      teleport.request = null
      live.vehicle = null
      col.setEnabled(true)
      s.inCar = false
      s.vy = 0
      s.yaw = t.yaw
      rb.setTranslation({ x: t.x, y: t.y - 1.2 + HALF + 0.1, z: t.z }, true)
      rb.setNextKinematicTranslation({ x: t.x, y: t.y - 1.2 + HALF + 0.1, z: t.z })
      Object.assign(live.player, { x: t.x, y: t.y - 1.2, z: t.z, yaw: t.yaw })
      live.camYaw = t.yaw
      return
    }

    if (live.vehicle) {
      if (!s.inCar) { col.setEnabled(false); s.inCar = true }
      return
    }
    if (s.inCar) { // step out beside the vehicle
      s.inCar = false
      const p = live.player
      let x = p.x, z = p.z
      for (const side of [1, -1]) {
        const tx = p.x + Math.cos(p.yaw) * side * 2.2, tz = p.z - Math.sin(p.yaw) * side * 2.2
        const hit = world.castRay(new rapier.Ray({ x: p.x, y: p.y + 2.3, z: p.z }, { x: (tx - p.x) / 2.2, y: 0, z: (tz - p.z) / 2.2 }), 2.6, true)
        x = tx; z = tz
        if (!hit) break
      }
      col.setEnabled(true)
      rb.setTranslation({ x, y: HALF + 0.1, z }, true)
      rb.setNextKinematicTranslation({ x, y: HALF + 0.1, z })
      return
    }

    const { f, r, run, jump } = g.paused || g.panel ? { f: 0, r: 0 } : axis()
    const moving = f !== 0 || r !== 0
    const sprint = run && moving && g.stamina > 1
    s.spd = (s.spd || 0) + ((moving ? (sprint ? 9 : 4.2) : 0) - (s.spd || 0)) * Math.min(1, dt * 11)
    const speed = s.spd < 0.05 ? 0 : s.spd
    const cy = live.camYaw
    // forward = camera heading, right = forward rotated clockwise
    let dx = Math.sin(cy) * f - Math.cos(cy) * r
    let dz = Math.cos(cy) * f + Math.sin(cy) * r
    const len = Math.hypot(dx, dz) || 1
    dx /= len; dz /= len
    if (!moving) { dx = Math.sin(s.yaw); dz = Math.cos(s.yaw) }
    if (moving) {
      const target = Math.atan2(dx, dz)
      s.yaw += Math.atan2(Math.sin(target - s.yaw), Math.cos(target - s.yaw)) * Math.min(1, dt * 14)
    }
    const grounded = c.computedGrounded()
    if (grounded && s.vy <= 0) s.vy = jump ? 7.2 : -1
    else s.vy -= 20 * dt
    c.computeColliderMovement(col, { x: dx * speed * dt, y: s.vy * dt, z: dz * speed * dt }, undefined, undefined, (o) => !o.isSensor())
    const m = c.computedMovement(), p = rb.translation()
    const next = { x: p.x + m.x, y: Math.max(p.y + m.y, HALF - 0.05), z: p.z + m.z }
    rb.setNextKinematicTranslation(next)
    Object.assign(live.player, { x: next.x, y: next.y - HALF, z: next.z, yaw: s.yaw, speed, grounded })
    s.state = !grounded && s.vy > -4 && s.vy !== -1 ? 'jump' : moving ? (sprint ? 'run' : 'walk') : 'idle'

    if (!g.paused) {
      const stamina = Math.max(0, Math.min(100, g.stamina + (sprint ? -12 : 9) * dt))
      if (Math.abs(stamina - g.stamina) > 0.001) g.set({ stamina })
    }
  })

  useFrame((_, dt) => {
    if (!mesh.current) return
    mesh.current.visible = !live.vehicle
    mesh.current.rotation.y = st.current.yaw
    anim.current?.pose(live.clock < live.punch ? (live.gun ? 'shoot' : live.hand ? 'punch2' : 'punch') : st.current.state, live.clock, dt)
  })

  return (
    <RigidBody ref={body} type="kinematicPosition" position={[6, HALF + 0.1, 11]} colliders={false} enabledRotations={[false, false, false]}>
      <CapsuleCollider ref={collider} args={[0.55, 0.35]} />
      <group ref={mesh} position-y={-HALF}>{skin ? <CustomCharacter ref={anim} data={skin} /> : <Character ref={anim} look={0} />}</group>
    </RigidBody>
  )
}

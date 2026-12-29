import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useRapier } from '@react-three/rapier'
import * as THREE from 'three'
import { axis } from '../../hooks/useKeyboard.js'
import { live } from '../live.js'
import { useGame } from '../../store/gameStore.js'

export const VIEWS = [{ d: 7, h: 1.7 }, { d: 12, h: 2.4 }, { d: 0.05, h: 1.75 }]
export const cam = { view: 0 }

export default function ThirdPersonCamera() {
  const { camera, gl } = useThree()
  const { world, rapier } = useRapier()
  const look = useRef(new THREE.Vector3(0, 1.5, 12))
  const dist = useRef(7)
  const soft = useRef(null)
  const back = useRef(false)

  useEffect(() => {
    const el = gl.domElement
    const last = new Map() // only fingers or buttons that started on the 3D view turn the camera
    const down = (e) => last.set(e.pointerId, [e.clientX, e.clientY])
    const up = (e) => last.delete(e.pointerId)
    const clear = () => last.clear()
    const move = (e) => {
      const locked = document.pointerLockElement === el
      const prev = last.get(e.pointerId)
      if (!locked && (!prev || (e.pointerType === 'mouse' && !e.buttons))) return last.delete(e.pointerId)
      if (prev) last.set(e.pointerId, [e.clientX, e.clientY])
      const mx = e.pointerType === 'touch' ? e.clientX - prev[0] : e.movementX
      const my = e.pointerType === 'touch' ? e.clientY - prev[1] : e.movementY
      const sens = useGame.getState().settings.sens
      live.camYaw -= mx * 0.005 * sens
      live.camPitch = Math.max(-0.15, Math.min(1.2, live.camPitch + my * 0.004 * sens))
      live.lastDrag = live.clock
    }
    const wheel = (e) => { live.camDist = Math.max(3.5, Math.min(18, live.camDist + e.deltaY * 0.008)) }
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    window.addEventListener('blur', clear)
    window.addEventListener('pointermove', move)
    el.addEventListener('wheel', wheel, { passive: true })
    return () => {
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      window.removeEventListener('blur', clear)
      window.removeEventListener('pointermove', move)
      el.removeEventListener('wheel', wheel)
    }
  }, [gl])

  useFrame((_, dt) => {
    if (useGame.getState().screen === 'menu') { // slow fly-around behind the main menu
      const t = performance.now() / 9000
      camera.position.set(-450 + Math.sin(t) * 45, 16, -40 + Math.cos(t) * 55)
      camera.lookAt(-450, 12, -40)
      return
    }
    const p = live.player
    const driving = !!live.vehicle
    const v = VIEWS[cam.view]
    // swing back behind the vehicle when the mouse is idle
    if (driving && live.clock - live.lastDrag > 1.4 && Math.abs(live.speed) > 3) {
      const target = live.speed < -3 ? p.yaw + Math.PI : p.yaw
      live.camYaw += Math.atan2(Math.sin(target - live.camYaw), Math.cos(target - live.camYaw)) * Math.min(1, dt * 3)
    }
    const { f, r } = axis()
    if (f || r) back.current = f < 0
    else if (!driving && !live.train && cam.view !== 2 && !back.current && live.clock - live.lastDrag > 1) {
      live.camYaw += Math.atan2(Math.sin(p.yaw - live.camYaw), Math.cos(p.yaw - live.camYaw)) * Math.min(1, dt * 2)
    }
    const height = v.h + (driving ? 0.5 : 0)
    let want = cam.view === 2 ? 0.05 : cam.view === 1 ? live.camDist + 6 : live.camDist + (driving ? 2 : 0)
    if (live.train) want = 34
    const target = new THREE.Vector3(p.x, p.y + height, p.z)
    look.current.lerp(target, look.current.distanceTo(target) > 30 ? 1 : 1 - Math.exp(-18 * dt))
    const sm = (soft.current ||= { yaw: live.camYaw, pitch: live.camPitch })
    const ease = 1 - Math.exp(-22 * dt)
    sm.yaw += Math.atan2(Math.sin(live.camYaw - sm.yaw), Math.cos(live.camYaw - sm.yaw)) * ease
    sm.pitch += (live.camPitch - sm.pitch) * ease
    if (live.flying || live.train) dist.current = live.train ? 34 : 26
    else if (dist.current > 20) dist.current = 7
    const pitch = cam.view === 2 ? sm.pitch - 0.28 : sm.pitch
    const dir = new THREE.Vector3(-Math.sin(sm.yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(sm.yaw) * Math.cos(pitch))
    // keep the camera out of walls
    let allowed = want
    if (cam.view !== 2) {
      const hit = world.castRay(new rapier.Ray(look.current, dir), want, true, rapier.QueryFilterFlags.ONLY_FIXED)
      if (hit) allowed = Math.max(1.2, hit.timeOfImpact - 0.35)
    }
    dist.current = allowed < dist.current ? allowed : dist.current + (allowed - dist.current) * Math.min(1, dt * 4)
    if (cam.view === 2) {
      const fwd = driving ? 0.3 : 0.25
      camera.position.set(p.x + Math.sin(live.camYaw) * fwd, p.y + height, p.z + Math.cos(live.camYaw) * fwd)
      camera.lookAt(camera.position.x - dir.x, camera.position.y - dir.y, camera.position.z - dir.z)
    } else {
      camera.position.copy(look.current).addScaledVector(dir, dist.current)
      camera.position.y = Math.max(p.y + 0.4, camera.position.y)
      camera.lookAt(look.current)
    }
    const fov = driving ? 62 + Math.min(14, Math.abs(live.speed) / 7) : 60
    if (Math.abs(camera.fov - fov) > 0.1) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 4); camera.updateProjectionMatrix() }
  })
  return null
}

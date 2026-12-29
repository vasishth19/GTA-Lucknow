// Airport apron, terminal and a flyable aeroplane (arcade flight, no collisions).
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { live, goTo } from '../live.js'
import { keys } from '../../hooks/useKeyboard.js'
import { useGame } from '../../store/gameStore.js'
import { Kit, vmat } from './shapes.js'

export const PLANE = [-505, 458]

export default function Airport() {
  const plane = useRef()
  const [body, ground] = useMemo(() => {
    const p = new Kit().round(2.2, 2.2, 14, 1, '#f4f5f7', 0, 2.2, 0).box(16, 0.25, 2.6, '#d5d9df', 0, 2, 0).box(6, 0.2, 1.4, '#d5d9df', 0, 2.8, -6.2).box(0.25, 3, 1.8, '#c8323c', 0, 4.2, -6.2)
    for (const x of [-4, 4]) p.round(1, 1, 2.4, 0.45, '#50606f', x, 1.3, 0.4)
    for (const [x, z] of [[0, 5], [-1.4, -1], [1.4, -1]]) p.box(0.35, 1.2, 0.35, '#222222', x, 0.6, z)
    p.box(1.6, 0.5, 0.2, '#203040', 0, 2.8, 6.95)
    const g = new Kit().box(170, 0.08, 16, '#3b3d42', -475, 0.08, 458).box(60, 9, 10, '#c9d6df', -490, 4.5, 436).box(5, 20, 5, '#e8e2d4', -450, 10, 436).box(8, 3, 8, '#56788f', -450, 21, 436)
    for (let x = -550; x < -395; x += 14) g.box(7, 0.04, 0.5, '#ffffff', x, 0.14, 458)
    return [p.build(), g.build()]
  }, [])
  useFrame((_, dt) => {
    const f = live.flying, m = plane.current, g = useGame.getState()
    if (!f) { m.position.set(PLANE[0], 0, PLANE[1]); m.rotation.set(0, Math.PI / 2, 0); return }
    // teleporting elsewhere (menu, R) ends the flight
    if (g.screen !== 'play' || Math.hypot(live.player.x - f.x, live.player.z - f.z) > 40) { live.flying = null; return }
    if (g.paused || g.panel) return
    const d = Math.min(dt, 0.05)
    f.v = Math.max(0, Math.min(60, f.v + ((keys.KeyW ? 14 : 0) - (keys.KeyS ? 22 : 0) - 1) * d))
    const turn = (keys.KeyA ? 1 : 0) - (keys.KeyD ? 1 : 0)
    f.yaw += turn * Math.min(1, f.v / 15) * 0.8 * d
    const climb = keys.Space && f.v > 22 ? 12 : keys.ShiftLeft || f.v < 18 ? -10 : 0
    f.y = Math.max(0, Math.min(140, f.y + climb * d))
    f.x = Math.max(-560, Math.min(560, f.x + Math.sin(f.yaw) * f.v * d))
    f.z = Math.max(-470, Math.min(470, f.z + Math.cos(f.yaw) * f.v * d))
    live.speed = f.v * 3.6
    m.position.set(f.x, f.y, f.z)
    m.rotation.set(-Math.sign(climb) * (f.y > 0.2 ? 0.15 : 0), f.yaw, -turn * (f.y > 1 ? 0.3 : 0), 'YXZ')
    goTo(f.x, f.z, f.yaw, f.y + 1.6)
  })
  return (
    <>
      <mesh geometry={ground} material={vmat} />
      <group ref={plane}><mesh geometry={body} material={vmat} castShadow /></group>
    </>
  )
}

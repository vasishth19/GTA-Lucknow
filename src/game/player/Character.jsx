import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react'
import { Kit, vmat } from '../world/shapes.js'

export const LOOKS = [
  { shirt: '#20242c', legs: '#33415c', skin: '#b9825c', hair: '#15100d', bag: null, crown: true }, // 0 player
  { shirt: '#e9e6df', legs: '#2f3138', skin: '#a8714b', hair: '#171210' }, // office
  { shirt: '#3f7fb5', legs: '#26344f', skin: '#bd8a62', hair: '#1b1411', bag: '#7b2d26' }, // student
  { shirt: '#c2456b', legs: '#e9d7c3', skin: '#b98059', hair: '#120d0b', long: true }, // woman kurta
  { shirt: '#6d8f4e', legs: '#cfc8b6', skin: '#9c6a48', hair: '#8c8884' }, // elder
  { shirt: '#8d7a55', legs: '#8d7a55', skin: '#a8714b', hair: '#171210', cap: '#f4f4f0', belt: true }, // police
  { shirt: '#b8893f', legs: '#4a3b30', skin: '#95633f', hair: '#171210', cap: '#a3312a' }, // driver / coolie
  { shirt: '#e8b43a', legs: '#7a2f5a', skin: '#c08c66', hair: '#120d0b', long: true }, // woman saree
  { shirt: '#f2f0ea', legs: '#f2f0ea', skin: '#a97452', hair: '#3a3430', cap: '#ffffff' }, // shopkeeper
  { shirt: '#d9531e', legs: '#23262d', skin: '#ae7a55', hair: '#171210', bag: '#d9531e' }, // delivery
]

const cache = new Map()
function parts(i) {
  if (cache.has(i)) return cache.get(i)
  const c = LOOKS[i]
  const torso = new Kit()
  torso.round(0.48, 0.64, 0.28, 0.13, c.shirt, 0, 1.2, 0).cyl(0.07, 0.08, 0.12, c.skin, 0, 1.55, 0, 8).sphere(0.17, c.skin, 0, 1.73, 0, 12).dome(0.185, c.hair, 0, 1.76, -0.015, 12).box(0.05, 0.05, 0.05, c.skin, 0, 1.72, 0.17)
  for (const s of [-1, 1]) torso.box(0.035, 0.03, 0.02, '#111111', s * 0.06, 1.75, 0.16)
  if (c.long) torso.box(0.34, 0.45, 0.12, c.hair, 0, 1.56, -0.13).cyl(0.26, 0.38, 0.62, c.shirt, 0, 0.72, 0, 10)
  if (c.cap) torso.cyl(0.18, 0.19, 0.1, c.cap, 0, 1.91, 0, 12)
  if (c.bag) torso.box(0.36, 0.42, 0.2, c.bag, 0, 1.22, -0.25)
  if (c.belt) torso.box(0.52, 0.08, 0.3, '#2a1e14', 0, 0.93, 0)
  if (c.crown) torso.box(0.18, 0.05, 0.02, '#e8bd3c', 0, 1.3, -0.15).cone(0.04, 0.09, '#e8bd3c', -0.07, 1.36, -0.15).cone(0.04, 0.12, '#e8bd3c', 0, 1.37, -0.15).cone(0.04, 0.09, '#e8bd3c', 0.07, 1.36, -0.15)
  const leg = new Kit().capsule(0.095, 0.64, c.legs, 0, -0.4, 0).round(0.19, 0.11, 0.31, 0.05, '#24191a', 0, -0.85, 0.05).build()
  const arm = new Kit().capsule(0.072, 0.24, c.shirt, 0, -0.16, 0).capsule(0.056, 0.24, c.skin, 0, -0.45, 0).sphere(0.065, c.skin, 0, -0.62, 0, 8).build()
  const out = { torso: torso.build(), leg, arm }
  cache.set(i, out)
  return out
}

// ref exposes pose(state, t) so walking, waving etc. animate without re-rendering
const Character = forwardRef(function Character({ look, seated }, ref) {
  const p = useMemo(() => parts(look), [look])
  const legs = [useRef(), useRef()], arms = [useRef(), useRef()], root = useRef()
  const blend = useRef([0, 0, 0, 0])
  useImperativeHandle(ref, () => ({
    pose(state, t, dt = 0.016) {
      let l0 = 0, l1 = 0, a0 = 0, a1 = 0, bob = 0
      if (state === 'walk' || state === 'run') {
        const f = state === 'run' ? 11 : 7, amp = state === 'run' ? 0.95 : 0.55
        l0 = Math.sin(t * f) * amp; l1 = -l0; a0 = -l0 * 0.9; a1 = l0 * 0.9
        bob = Math.abs(Math.cos(t * f)) * (state === 'run' ? 0.08 : 0.04)
      } else if (state === 'jump') { l0 = -0.5; l1 = 0.35; a0 = a1 = -2.2 }
      else if (state === 'punch') { a1 = -1.6 }
      else if (state === 'wave') { a1 = -2.6 + Math.sin(t * 9) * 0.35 }
      else if (state === 'chat') { a0 = -0.5 + Math.sin(t * 3) * 0.4; a1 = -0.2 + Math.sin(t * 2.1) * 0.25 }
      else if (state === 'photo') { a0 = a1 = -1.6 }
      else if (state === 'serve') { a0 = -1 + Math.sin(t * 4) * 0.3; a1 = -0.9 - Math.sin(t * 4) * 0.3 }
      else if (state === 'bat') { a0 = -0.9 + Math.sin(t * 4); a1 = a0 }
      else if (state === 'dance') { a0 = -2.4 + Math.sin(t * 8) * 0.6; a1 = -2.4 - Math.sin(t * 8) * 0.6; bob = Math.abs(Math.sin(t * 8)) * 0.14 }
      else { a0 = Math.sin(t * 1.5) * 0.05; a1 = -a0 }
      const k = Math.min(1, dt * 14), b = blend.current
      ;[l0, l1, a0, a1].forEach((v, i) => { b[i] += (v - b[i]) * k })
      legs[0].current.rotation.x = b[0]; legs[1].current.rotation.x = b[1]
      arms[0].current.rotation.x = b[2]; arms[1].current.rotation.x = b[3]
      root.current.position.y = bob
    },
  }), [])
  return (
    <group ref={root}>
      <mesh geometry={p.torso} material={vmat} castShadow />
      {[-1, 1].map((s, i) => <mesh key={'l' + s} ref={legs[i]} geometry={p.leg} material={vmat} position={[s * 0.13, 0.9, 0]} rotation-x={seated ? -1.35 : 0} castShadow />)}
      {[-1, 1].map((s, i) => <mesh key={'a' + s} ref={arms[i]} geometry={p.arm} material={vmat} position={[s * 0.33, 1.48, 0]} rotation-x={seated ? -1.1 : 0} castShadow />)}
    </group>
  )
})
export default Character

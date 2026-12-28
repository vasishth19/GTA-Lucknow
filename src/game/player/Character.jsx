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
  torso.round(0.5, 0.42, 0.27, 0.12, c.shirt, 0, 1.31, 0).round(0.38, 0.34, 0.23, 0.1, c.shirt, 0, 1.05, 0).round(0.4, 0.18, 0.25, 0.08, c.legs, 0, 0.92, 0)
    .cyl(0.065, 0.075, 0.13, c.skin, 0, 1.56, 0, 12).sphere(0.15, c.skin, 0, 1.73, 0, 20).sphere(0.11, c.skin, 0, 1.68, 0.035, 14).dome(0.165, c.hair, 0, 1.755, -0.012, 20).box(0.035, 0.06, 0.05, c.skin, 0, 1.71, 0.15).box(0.07, 0.014, 0.02, '#7a3b33', 0, 1.65, 0.14)
  for (const s of [-1, 1]) torso.box(0.03, 0.018, 0.02, '#14100e', s * 0.052, 1.74, 0.143).box(0.055, 0.012, 0.02, c.hair, s * 0.052, 1.768, 0.145).sphere(0.032, c.skin, s * 0.15, 1.72, 0, 8).sphere(0.095, c.shirt, s * 0.24, 1.45, 0, 12)
  if (c.long) torso.box(0.34, 0.45, 0.12, c.hair, 0, 1.56, -0.13).cyl(0.26, 0.38, 0.62, c.shirt, 0, 0.72, 0, 10)
  if (c.cap) torso.cyl(0.18, 0.19, 0.1, c.cap, 0, 1.91, 0, 12)
  if (c.bag) torso.box(0.36, 0.42, 0.2, c.bag, 0, 1.22, -0.25)
  if (c.belt) torso.box(0.52, 0.08, 0.3, '#2a1e14', 0, 0.93, 0)
  if (c.crown) torso.box(0.18, 0.05, 0.02, '#e8bd3c', 0, 1.3, -0.15).cone(0.04, 0.09, '#e8bd3c', -0.07, 1.36, -0.15).cone(0.04, 0.12, '#e8bd3c', 0, 1.37, -0.15).cone(0.04, 0.09, '#e8bd3c', 0.07, 1.36, -0.15)
  const thigh = new Kit().capsule(0.095, 0.27, c.legs, 0, -0.21, 0).build()
  const shin = new Kit().capsule(0.074, 0.28, c.legs, 0, -0.19, 0).round(0.16, 0.11, 0.29, 0.05, '#24191a', 0, -0.42, 0.05).build()
  const upper = new Kit().capsule(0.068, 0.18, c.shirt, 0, -0.15, 0).build()
  const fore = new Kit().capsule(0.05, 0.19, c.skin, 0, -0.13, 0).round(0.09, 0.11, 0.1, 0.035, c.skin, 0, -0.31, 0).build()
  const out = { torso: torso.build(), thigh, shin, upper, fore }
  cache.set(i, out)
  return out
}

// ref exposes pose(state, t) so walking, waving etc. animate without re-rendering
const Character = forwardRef(function Character({ look, seated }, ref) {
  const p = useMemo(() => parts(look), [look])
  const root = useRef(), upper = useRef(), gun = useRef()
  const hips = [useRef(), useRef()], knees = [useRef(), useRef()], arms = [useRef(), useRef()], elbows = [useRef(), useRef()]
  const mem = useRef({ b: new Array(9).fill(0), state: '', from: 0 })
  useImperativeHandle(ref, () => ({
    pose(state, t, dt = 0.016) {
      const m = mem.current
      if (state !== m.state) { m.state = state; m.from = t }
      // hip L/R, knee L/R, shoulder L/R, elbow L/R, torso twist
      let v = [0, 0, 0.04, 0.04, Math.sin(t * 1.5) * 0.04, -Math.sin(t * 1.5) * 0.04, -0.15, -0.15, 0], bob = 0, speed = 14
      if (state === 'walk' || state === 'run') {
        const run = state === 'run', f = run ? 11 : 7, amp = run ? 0.85 : 0.5, w = Math.sin(t * f), c = Math.cos(t * f)
        v = [w * amp, -w * amp, 0.1 + Math.max(0, -c) * (run ? 1.6 : 0.9), 0.1 + Math.max(0, c) * (run ? 1.6 : 0.9), -w * amp * 0.9, w * amp * 0.9, run ? -1.5 : -0.3, run ? -1.5 : -0.3, w * 0.08]
        bob = Math.abs(c) * (run ? 0.07 : 0.035)
      } else if (state === 'punch' || state === 'punch2') {
        // guard up, snap the fist out, pull it back
        const e = Math.sin(Math.PI * Math.min(1, (t - m.from) / 0.34)), r = state === 'punch'
        const hit = -0.55 - e * 0.95, bend = -2.2 + e * 2.1
        v = [-0.35, 0.25, 0.35, 0.3, r ? -0.55 : hit, r ? hit : -0.55, r ? -2.2 : bend, r ? bend : -2.2, (r ? -1 : 1) * e * 0.5]
        speed = 30
      } else if (state === 'shoot') v = [-0.2, 0.2, 0.2, 0.15, -1.25, -1.55, -0.7, 0, -0.15]
      else if (state === 'jump') v = [-0.6, 0.2, 1.1, 0.7, -1.9, -1.9, -0.5, -0.5, 0]
      else if (state === 'wave') v[5] = -2.5, v[7] = -0.6 + Math.sin(t * 9) * 0.45
      else if (state === 'chat' || state === 'serve') v[4] = -0.35 + Math.sin(t * 3) * 0.2, v[6] = -1.2 + Math.sin(t * 2.3) * 0.35, v[7] = -0.9
      else if (state === 'photo') v[4] = v[5] = -1.2, v[6] = v[7] = -1
      else if (state === 'bat') v[4] = v[5] = -0.9 + Math.sin(t * 4), v[6] = v[7] = -0.5
      else if (state === 'dance') { v[4] = -2.4 + Math.sin(t * 8) * 0.6; v[5] = -2.4 - Math.sin(t * 8) * 0.6; v[6] = v[7] = -0.7; bob = Math.abs(Math.sin(t * 8)) * 0.14 }
      if (seated) v = [-1.4, -1.4, 1.4, 1.4, -0.8, -0.8, -0.5, -0.5, 0]
      const k = Math.min(1, dt * speed)
      v.forEach((x, i) => { m.b[i] += (x - m.b[i]) * k })
      const set = (list, a) => list.forEach((o, i) => { o.current.rotation.x = m.b[a + i] })
      set(hips, 0); set(knees, 2); set(arms, 4); set(elbows, 6)
      upper.current.rotation.y = m.b[8]
      gun.current.visible = state === 'shoot'
      root.current.position.y = bob
    },
  }), [seated])
  const mesh = (geometry) => <mesh geometry={geometry} material={vmat} castShadow />
  return (
    <group ref={root}>
      {[-1, 1].map((s, i) => (
        <group key={s} ref={hips[i]} position={[s * 0.11, 0.9, 0]} rotation-x={seated ? -1.4 : 0}>
          {mesh(p.thigh)}
          <group ref={knees[i]} position={[0, -0.42, 0]} rotation-x={seated ? 1.4 : 0}>{mesh(p.shin)}</group>
        </group>
      ))}
      <group ref={upper}>
        {mesh(p.torso)}
        {[-1, 1].map((s, i) => (
          <group key={s} ref={arms[i]} position={[s * 0.31, 1.45, 0]} rotation-x={seated ? -0.8 : 0}>
            {mesh(p.upper)}
            <group ref={elbows[i]} position={[0, -0.31, 0]} rotation-x={seated ? -0.5 : 0}>
              {mesh(p.fore)}
              {s > 0 && <mesh ref={gun} visible={false} position={[0, -0.43, 0.02]}><boxGeometry args={[0.07, 0.26, 0.11]} /><meshStandardMaterial color="#17181c" /></mesh>}
            </group>
          </group>
        ))}
      </group>
    </group>
  )
})
export default Character

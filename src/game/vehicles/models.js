import { Kit, vmat, carMat, glowMat } from '../world/shapes.js'

// half-extents used for colliders: [x, y, z]; forward is +z
export const TYPES = {
  hatchback: { name: 'Hatchback', size: [0.9, 0.75, 1.85], max: 27, accel: 11, turn: 2.0 },
  sedan: { name: 'Sedan', size: [0.95, 0.75, 2.25], max: 31, accel: 12, turn: 1.85 },
  suv: { name: 'SUV', size: [1.05, 0.95, 2.3], max: 29, accel: 11, turn: 1.7 },
  motorcycle: { name: 'Motorcycle', size: [0.4, 0.7, 1.05], max: 30, accel: 15, turn: 2.5 },
  scooter: { name: 'Scooter', size: [0.4, 0.7, 0.95], max: 20, accel: 10, turn: 2.6 },
  auto: { name: 'Auto-rickshaw', size: [0.8, 0.95, 1.35], max: 17, accel: 8, turn: 2.4 },
  erickshaw: { name: 'E-rickshaw', size: [0.8, 1.0, 1.35], max: 11, accel: 6, turn: 2.3 },
  bus: { name: 'City bus', size: [1.35, 1.6, 4.8], max: 19, accel: 6, turn: 1.1 },
}

const GLASS = '#1d2b38', TYRE = '#121214', RIM = '#b9bec6'
const cache = new Map()

export function vehicleGeo(type, color) {
  const key = type + color
  if (cache.has(key)) return cache.get(key)
  const b = new Kit(), l = new Kit(), win = new Kit()
  const wheel = (x, z, r = 0.34, w = 0.26) => b.cyl(r, r, w, TYRE, x, r, z, 14, 0, 0, Math.PI / 2).cyl(r * 0.55, r * 0.55, w + 0.02, RIM, x, r, z, 10, 0, 0, Math.PI / 2)
  const lights = (w, y, z) => { for (const s of [-1, 1]) { l.box(0.3, 0.16, 0.08, '#fff2c0', s * w, y, z); l.box(0.3, 0.14, 0.08, '#ff3322', s * w, y, -z) } }
  const [hx, , hz] = TYPES[type].size
  if (type === 'hatchback' || type === 'sedan' || type === 'suv') {
    const suv = type === 'suv', base = suv ? 0.9 : 0.72
    b.round(hx * 2, suv ? 0.75 : 0.55, hz * 2, 0.22, color, 0, base, 0)
    for (const s of [-1, 1]) b.round(0.22, 0.14, 0.2, 0.06, color, s * (hx + 0.08), base + 0.38, type === 'sedan' ? hz * 0.45 : hz * 0.28)
    for (const s of [-1, 1]) for (const e of [-1, 1]) b.cyl(suv ? 0.5 : 0.42, suv ? 0.5 : 0.42, 0.08, '#17181c', s * (hx - 0.03), suv ? 0.42 : 0.34, e * (hz - 0.55), 14, 0, 0, Math.PI / 2)
    const len = type === 'sedan' ? hz * 1.05 : hz * 1.3, z = type === 'sedan' ? -0.15 : -0.45
    const h = suv ? 0.7 : 0.55, y = base + (suv ? 0.37 : 0.27) + h / 2
    win.round(hx * 1.78, h, len, 0.2, GLASS, 0, y, z)
    b.round(hx * 1.82, 0.14, len * 0.86, 0.07, color, 0, y + h / 2 + 0.02, z)
    for (const s of [-1, 1]) for (const dz of [-len / 2 + 0.06, 0, len / 2 - 0.06]) b.box(0.08, h, 0.1, color, s * hx * 0.89, y, z + dz)
    b.box(hx * 2.02, 0.2, 0.2, '#22242a', 0, base - 0.2, hz).box(hx * 2.02, 0.2, 0.2, '#22242a', 0, base - 0.2, -hz)
    b.box(0.6, 0.18, 0.05, '#f4f4f4', 0, base - 0.05, -hz - 0.02)
    for (const s of [-1, 1]) for (const e of [-1, 1]) wheel(s * (hx - 0.08), e * (hz - 0.55), suv ? 0.42 : 0.34)
    lights(hx - 0.28, base + 0.08, hz + 0.01)
  } else if (type === 'motorcycle' || type === 'scooter') {
    const sc = type === 'scooter'
    wheel(0, hz - 0.3, sc ? 0.26 : 0.34, 0.14); wheel(0, -hz + 0.3, sc ? 0.26 : 0.34, 0.14)
    if (sc) b.box(0.45, 0.5, 0.75, color, 0, 0.6, -0.35).box(0.45, 0.08, 0.6, color, 0, 0.34, 0.2).box(0.45, 0.75, 0.14, color, 0, 0.72, 0.52)
    else b.round(0.26, 0.3, 1.2, 0.1, '#2b2d33', 0, 0.55, 0).round(0.44, 0.34, 0.6, 0.15, color, 0, 0.82, 0.18)
    b.box(0.34, 0.12, 0.65, '#151515', 0, 0.9, -0.38).cyl(0.04, 0.04, 0.75, RIM, 0, 0.75, hz - 0.36, 6, -0.3).box(0.7, 0.06, 0.06, '#222', 0, 1.13, hz - 0.47)
    l.sphere(0.11, '#fff2c0', 0, 0.98, hz - 0.36, 8).box(0.14, 0.1, 0.06, '#ff3322', 0, 0.75, -hz + 0.1)
  } else if (type === 'auto' || type === 'erickshaw') {
    const e = type === 'erickshaw'
    const body = e ? color : '#1f7a3d', roof = e ? '#d8d8d8' : '#f2c21a'
    b.round(1.5, 0.55, 1.9, 0.2, body, 0, 0.68, -0.35).round(0.8, 0.75, 0.6, 0.25, body, 0, 0.8, 0.9)
    b.round(1.56, 0.22, 2.4, 0.11, roof, 0, 1.85, -0.1).box(1.5, 0.75, 0.1, roof, 0, 1.4, -1.28)
    for (const s of [-1, 1]) for (const z of [-1.2, -0.3, 0.75]) b.box(0.07, 0.9, 0.07, '#222', s * 0.72, 1.35, z)
    b.box(1.2, 0.5, 0.05, GLASS, 0, 1.45, 0.82).box(1.3, 0.14, 0.45, '#3a2b22', 0, 1.02, -0.8).box(0.45, 0.14, 0.4, '#222', 0, 1.02, 0.25)
    wheel(0, 1.05, 0.28, 0.16); wheel(-0.72, -0.9, 0.3, 0.18); wheel(0.72, -0.9, 0.3, 0.18)
    l.sphere(0.12, '#fff2c0', 0, 0.98, 1.2, 8)
    for (const s of [-1, 1]) l.box(0.18, 0.14, 0.06, '#ff3322', s * 0.6, 0.7, -1.31)
  } else {
    win.box(2.66, 1.0, 9.5, GLASS, 0, 2.2, 0)
    b.round(2.7, 1.1, 9.6, 0.3, color, 0, 1.15, 0).box(2.72, 0.45, 9.6, '#f1f1ee', 0, 2.92, 0)
    for (const s of [-1, 1]) for (let z = -4.7; z <= 4.8; z += 1.57) b.box(0.08, 1, 0.14, '#f1f1ee', s * 1.34, 2.2, z)
    b.box(2.74, 0.18, 9.62, '#f2c21a', 0, 1.45, 0)
    for (const s of [-1, 1]) for (const z of [-3.3, 3.2]) wheel(s * 1.22, z, 0.55, 0.36)
    l.box(1.6, 0.3, 0.06, '#ffb52e', 0, 2.9, 4.82)
    lights(0.95, 0.95, 4.82)
  }
  const out = { body: b.build(), lamps: l.build(), glass: win.parts.length ? win.build() : null }
  cache.set(key, out)
  return out
}

export const PAINT = ['#c0392b', '#e8e8e6', '#2c5f9e', '#2b2d33', '#8d9499', '#d98326', '#2e7d6b', '#6b2f47']
export const paintFor = (type, i) => (type === 'bus' ? ['#b8322a', '#1f6fa8'][i % 2] : type === 'erickshaw' ? '#2e7d6b' : type === 'auto' ? '#1f7a3d' : PAINT[i % PAINT.length])
export { carMat, glowMat, vmat }

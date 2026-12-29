import { ROADS } from './map.js'
// Operational Red Line (north-south), 21 stations, listed from the airport.
export const RED_LINE = [
  'CCS International Airport', 'Amausi', 'Transport Nagar', 'Krishna Nagar', 'Singar Nagar', 'Alambagh',
  'Alambagh ISBT', 'Mawaiya', 'Durgapuri', 'Charbagh', 'Hussain Ganj', 'Sachivalaya', 'Hazratganj',
  'KD Singh Babu Stadium', 'Vishwavidyalaya', 'IT College', 'Badshahnagar', 'Lekhraj Market',
  'Bhootnath Market', 'Indira Nagar', 'Munshi Pulia',
]
export const HINDI = {
  Alambagh: 'आलमबाग़', 'Alambagh ISBT': 'आलमबाग़ बस स्टेशन', Charbagh: 'चारबाग़', Hazratganj: 'हज़रतगंज', Vishwavidyalaya: 'विश्वविद्यालय',
}
const DOORS = {
  'CCS International Airport': [-470, 410], Amausi: [-430, 370], 'Transport Nagar': [-390, 345], 'Krishna Nagar': [-365, 370], 'Singar Nagar': [-318, 345],
  Mawaiya: [-245, 340], Durgapuri: [-228, 300], 'Hussain Ganj': [-140, 120], Sachivalaya: [-105, 60], 'KD Singh Babu Stadium': [-70, -70],
  'IT College': [20, -340], Badshahnagar: [150, -340], 'Lekhraj Market': [220, -335], 'Bhootnath Market': [285, -320], 'Indira Nagar': [350, -325], 'Munshi Pulia': [420, -345],
}
export const PLAYABLE = [
  ...Object.entries(DOORS).map(([name, door]) => ({ name, door })),
  { name: 'Alambagh', door: [-270, 414] },
  { name: 'Alambagh ISBT', door: [-312, 414] },
  { name: 'Charbagh', door: [-214, 250] },
  { name: 'Hazratganj', door: [-78, 14] },
  { name: 'Vishwavidyalaya', door: [-78, -354] },
]

// Slide every entrance (and its escalator, lift and upper deck) clear of the roads.
const onAnyRoad = (x, z) => ROADS.some((r) => {
  const [along, across] = r.axis === 'x' ? [[x - 8, x + 8], [z - 3, z + 11]] : [[z - 3, z + 11], [x - 8, x + 8]]
  return along[1] > r.a && along[0] < r.b && across[1] > r.c - 9 && across[0] < r.c + 9
})
const SHIFTS = []
for (let dx = -45; dx <= 45; dx += 3) for (let dz = -45; dz <= 45; dz += 3) SHIFTS.push([dx, dz])
SHIFTS.sort((a, b) => Math.hypot(...a) - Math.hypot(...b))
for (const s of PLAYABLE) {
  const [x, z] = s.door
  const move = SHIFTS.find(([dx, dz]) => !onAnyRoad(x + dx, z + dz))
  if (move) s.door = [x + move[0], z + move[1]]
}

// UPMRC slabs by number of stations travelled
export function metroFare(from, to) {
  const n = Math.abs(RED_LINE.indexOf(to) - RED_LINE.indexOf(from))
  return n <= 1 ? 10 : n === 2 ? 15 : n <= 6 ? 20 : n <= 9 ? 30 : n <= 13 ? 40 : n <= 17 ? 50 : 60
}

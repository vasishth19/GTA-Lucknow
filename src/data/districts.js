export const DISTRICTS = [
  { id: 'hazratganj', name: 'Hazratganj', hindi: 'हज़रतगंज', x: 0, z: 0, r: 130, style: 'ganj', blurb: 'Ganjing, showrooms and black-and-white signboards' },
  { id: 'charbagh', name: 'Charbagh', hindi: 'चारबाग़', x: -165, z: 260, r: 110, style: 'station', blurb: 'Railway rush, coolies and autos' },
  { id: 'alambagh', name: 'Alambagh', hindi: 'आलमबाग़', x: -300, z: 400, r: 140, style: 'transit', blurb: 'Bus terminal and metro' },
  { id: 'aminabad', name: 'Aminabad', hindi: 'अमीनाबाद', x: -245, z: 90, r: 110, style: 'bazaar', blurb: 'Crowded bazaar lanes' },
  { id: 'oldcity', name: 'Chowk · Husainabad', hindi: 'चौक · हुसैनाबाद', x: -450, z: -40, r: 165, style: 'old', blurb: 'Nawabi architecture and kebabs' },
  { id: 'gomti', name: 'Gomti Nagar', hindi: 'गोमती नगर', x: 390, z: -30, r: 170, style: 'modern', blurb: 'Wide roads, glass and green parks' },
  { id: 'kaiserbagh', name: 'Kaiserbagh · Residency', hindi: 'क़ैसरबाग़', x: -175, z: -80, r: 90, style: 'ganj', blurb: 'Old ruins and quiet history' },
  { id: 'narhi', name: 'Narhi · Zoo', hindi: 'नरही', x: 200, z: -80, r: 90, style: 'bazaar', blurb: 'Family outings and snack carts' },
  { id: 'ekana', name: 'Shaheed Path · Ekana', hindi: 'शहीद पथ', x: 290, z: 320, r: 170, style: 'modern', blurb: 'Malls and match-day crowds' },
  { id: 'university', name: 'University & IET', hindi: 'विश्वविद्यालय', x: 40, z: -390, r: 160, style: 'campus', blurb: 'Students, chai and bunked classes' },
]

export function districtAt(x, z) {
  let best = null
  for (const d of DISTRICTS) {
    const s = Math.hypot(x - d.x, z - d.z) / d.r
    if (s < 1.15 && (!best || s < best.s)) best = { d, s }
  }
  return best ? best.d : null
}

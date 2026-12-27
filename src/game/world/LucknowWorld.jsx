import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import Roads from './Roads.jsx'
import StreetLights from './StreetLights.jsx'
import Landmarks from './Landmarks.jsx'
import CityDetail from './CityDetail.jsx'
import GeoArea from './GeoArea.jsx'
import CustomBuildings from './CustomBuildings.jsx'
import { BuildingColliders, DistrictBuildings } from './Buildings.jsx'
import { DISTRICTS } from '../../data/districts.js'
import { PLAYABLE } from '../../data/metro.js'
import { useGame } from '../../store/gameStore.js'
import { live } from '../live.js'

const LOAD = 330 // metres beyond a district's radius before its detail is unloaded
const scan = () => {
  const c = useGame.getState().screen === 'menu' ? { x: -450, z: -10 } : live.player
  return Object.fromEntries(DISTRICTS.map((d) => [d.id, Math.hypot(c.x - d.x, c.z - d.z) < d.r + LOAD]))
}

export default function LucknowWorld() {
  const [near, setNear] = useState(scan)
  const t = useRef(0)
  useFrame((_, dt) => {
    if ((t.current -= dt) > 0) return
    t.current = 0.5
    const next = scan()
    if (DISTRICTS.some((d) => next[d.id] !== near[d.id])) setNear(next)
  })
  return (
    <group>
      <Roads />
      <BuildingColliders />
      {DISTRICTS.map((d) => near[d.id] && <DistrictBuildings key={d.id} district={d.id} />)}
      <DistrictBuildings district="between" />
      <StreetLights />
      <Landmarks near={near} doors={PLAYABLE} />
      <CityDetail />
      <GeoArea />
      <CustomBuildings />
    </group>
  )
}

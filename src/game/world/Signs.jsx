import { useMemo } from 'react'
import { PLACES } from '../../data/places.js'
import { canvasTex } from './textures.js'
export default function Signs() {
  const signs = useMemo(() => PLACES.filter((p) => p.sign).map((p) => ({ ...p, tex: canvasTex(512, 96, (g) => {
    g.fillStyle = '#7a2e1d'; g.fillRect(0, 0, 512, 96)
    g.fillStyle = '#ffe2a8'; g.font = 'bold 36px sans-serif'; g.textAlign = 'center'; g.fillText(p.name, 256, 60, 490)
  }) })), [])
  return signs.map((p) => <sprite key={p.id} position={[p.sign[0], 4.5, p.sign[1]]} scale={[8, 1.5, 1]}><spriteMaterial map={p.tex} /></sprite>)
}

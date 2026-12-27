import { useEffect, useState } from 'react'
import { useGame } from '../store/gameStore.js'
import { world } from './GameCanvas.jsx'
import { BRAND } from '../data/brand.js'

const FILTERS = { Natural: 'none', Golden: 'sepia(0.35) saturate(1.3) contrast(1.05)', Vivid: 'saturate(1.5) contrast(1.1)', 'Old Lucknow': 'sepia(0.85) contrast(1.05)', Noir: 'grayscale(1) contrast(1.25)' }

export default function PhotoMode() {
  const [filter, setFilter] = useState('Natural')
  useEffect(() => {
    const el = world.gl?.domElement
    if (el) el.style.filter = FILTERS[filter]
    return () => { if (el) el.style.filter = '' }
  }, [filter])
  const save = () => {
    const src = world.gl.domElement
    const c = document.createElement('canvas')
    c.width = src.width
    c.height = src.height
    const g = c.getContext('2d')
    g.filter = FILTERS[filter]
    g.drawImage(src, 0, 0)
    g.filter = 'none'
    g.font = `italic 800 ${Math.round(c.height / 24)}px "Segoe UI", sans-serif`
    g.fillStyle = '#ffffffd0'
    g.textAlign = 'right'
    g.fillText(`${BRAND.first} ${BRAND.second}`, c.width - 24, c.height - 24)
    const a = document.createElement('a')
    a.href = c.toDataURL('image/png')
    a.download = `lucknow-${Date.now()}.png`
    a.click()
    useGame.getState().toast('Photo saved to your Downloads folder')
  }
  return (
    <div className="photo">
      <span>Drag to look · wheel to zoom</span>
      {Object.keys(FILTERS).map((f) => <button key={f} className={f === filter ? 'on' : ''} onClick={() => setFilter(f)}>{f}</button>)}
      <button onClick={save}>📷 Save photo</button>
      <button onClick={() => useGame.getState().set({ panel: null })}>Close (O)</button>
    </div>
  )
}

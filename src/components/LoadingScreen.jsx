import { useEffect, useState } from 'react'
import { useGame } from '../store/gameStore.js'
import { world } from './GameCanvas.jsx'
import { PHRASES } from '../data/dialogue.js'

export default function LoadingScreen() {
  const [p, setP] = useState(5)
  const [tip] = useState(() => PHRASES[Math.floor(Math.random() * PHRASES.length)])
  useEffect(() => {
    const id = setInterval(() => setP((v) => {
      const next = Math.min(100, v + (world.ready ? 14 : v < 80 ? 4 : 0))
      if (next >= 100) { clearInterval(id); setTimeout(() => useGame.getState().set({ screen: 'play' }), 150) }
      return next
    }), 90)
    return () => clearInterval(id)
  }, [])
  return (
    <div className="screen loading">
      <h2>मुस्कुराइए, आप लखनऊ में हैं</h2>
      <div className="bar"><i style={{ width: p + '%' }} /></div>
      <p>Loading the city… {p}%</p>
      <p className="tip">“{tip[0]}” — {tip[1]}</p>
    </div>
  )
}

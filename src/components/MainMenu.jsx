import { useState } from 'react'
import { useGame } from '../store/gameStore.js'
import { startAudio } from '../game/audio/audio.js'
import { Settings, Controls } from './Panels.jsx'
import Install from './Install.jsx'
import { BRAND } from '../data/brand.js'

export default function MainMenu() {
  const hasSave = useGame((s) => s.hasSave)
  const [view, setView] = useState(null)
  const go = (fn) => () => { startAudio(); useGame.getState()[fn]() }
  return (
    <div className="screen menu">
      <div className="brand">
        <small>THE CITY OF TEHZEEB · VERSION {BRAND.version}</small>
        <h1>{BRAND.first} <span>{BRAND.second}</span></h1>
        <p>{BRAND.tagline}</p>
        <div className="author">Built by <b>Vansh Chaturvedi</b></div>
      </div>
      <nav>
        <button onClick={go('newGame')}>New Game</button>
        <button onClick={go('continueGame')} disabled={!hasSave}>Continue</button>
        <button onClick={() => setView(view === 'settings' ? null : 'settings')}>Settings</button>
        <button onClick={() => setView(view === 'controls' ? null : 'controls')}>Controls</button>
      </nav>
      {view && <div className="card side">{view === 'settings' ? <Settings /> : <Controls />}</div>}
      <Install />
      <footer>Stylised fan prototype · original code-built art · not to scale · not affiliated with Rockstar Games</footer>
    </div>
  )
}

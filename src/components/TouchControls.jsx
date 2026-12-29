// On-screen buttons for phones and tablets; they press the same "keys" as the keyboard.
import { useEffect } from 'react'
import { press } from '../hooks/useKeyboard.js'

function Btn({ code, children }) {
  const up = () => press(code, false)
  return (
    <button onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); press(code, true) }} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up} onContextMenu={(e) => e.preventDefault()}>{children}</button>
  )
}

export default function TouchControls() {
  useEffect(() => () => ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft', 'Space'].forEach((k) => press(k, false)), [])
  return (
    <div className="touch">
      <div className="pad">
        <Btn code="KeyW">▲</Btn>
        <div><Btn code="KeyA">◀</Btn><Btn code="KeyS">▼</Btn><Btn code="KeyD">▶</Btn></div>
      </div>
      <div className="acts">
        <Btn code="KeyE">Enter / Exit</Btn><Btn code="KeyX">Punch</Btn><Btn code="KeyK">Shoot</Btn><Btn code="KeyZ">Land</Btn><Btn code="KeyB">Buy</Btn><Btn code="KeyL">Search</Btn><Btn code="Space">Jump / Brake</Btn><Btn code="ShiftLeft">Run</Btn><Btn code="KeyJ">Missions</Btn><Btn code="KeyG">Job</Btn><Btn code="Escape">Menu</Btn>
      </div>
    </div>
  )
}

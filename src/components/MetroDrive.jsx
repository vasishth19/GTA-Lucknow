// Cab view: drive the Red Line and stop at every station.
import { useEffect, useRef, useState } from 'react'
import { RED_LINE, HINDI, PLAYABLE } from '../data/metro.js'
import { useGame } from '../store/gameStore.js'
import { keys, press } from '../hooks/useKeyboard.js'
import { leaveStation } from '../game/interact.js'
import { live } from '../game/live.js'
import { LINE_X, GAP } from '../game/world/MetroLine.jsx'
import { chime } from '../game/audio/audio.js'

const LINE = RED_LINE.map((s) => s.name || s)

export default function MetroDrive() {
  const metro = useGame((s) => s.metro)
  const start = Math.max(0, LINE.indexOf(metro?.station))
  const dir = start < LINE.length - 1 ? 1 : -1
  const t = useRef({ at: start, pos: 0, v: 0, last: performance.now() })
  const [, draw] = useState(0)
  useEffect(() => {
    const id = setInterval(() => {
      const s = t.current, now = performance.now(), d = Math.min(0.1, (now - s.last) / 1000)
      s.last = now
      s.v = Math.max(0, Math.min(40, s.v + (keys.KeyW ? 9 : keys.KeyS ? -14 : -0.6) * d))
      s.pos += s.v * d
      const next = LINE[s.at + dir]
      if (next && s.pos > GAP - 25 && s.v < 1) {
        s.at += dir; s.pos = 0; s.v = 0; chime()
        const g = useGame.getState()
        g.set({ money: g.money + 30 })
        g.toast(`${next}: good stop, +₹30`, 'mission')
      } else if (next && s.pos > GAP + 30) {
        s.at += dir; s.pos = 0
        useGame.getState().toast(`You overshot ${next}`, 'warn')
      }
      live.train = { x: LINE_X + (s.at + (dir * s.pos) / GAP) * GAP }
      draw((n) => n + 1)
    }, 60)
    live.train = { x: LINE_X + t.current.at * GAP }
    live.camYaw = 0.5
    return () => { live.train = null; clearInterval(id); press('KeyW', false); press('KeyS', false) }
  }, [dir])
  const s = t.current, next = LINE[s.at + dir], left = Math.round(GAP - s.pos)
  const view = (yaw) => { live.camYaw = yaw; live.camPitch = 0.25 }
  const exit = () => {
    live.train = null
    const name = PLAYABLE.some((p) => p.name === LINE[s.at]) ? LINE[s.at] : metro.station
    leaveStation(name)
  }
  const hold = (code, label) => <button onPointerDown={() => press(code, true)} onPointerUp={() => press(code, false)} onPointerLeave={() => press(code, false)}>{label}</button>
  return (
    <div className="card drivebar">
      <h3>Driving the Red Line <em>{Math.round(s.v * 2)} km/h</em></h3>
      <p>{next ? <>Next: <b>{next}</b> in {left} m. {left < 90 ? 'Brake now and stop.' : ''}</> : <b>End of the line. Well driven!</b>}</p>
      <progress max={GAP} value={s.pos} />
      <div className="choices">{hold('KeyW', 'Power (W)')}{hold('KeyS', 'Brake (S)')}<button onClick={() => view(0)}>Side view</button><button onClick={() => view(Math.PI / 2)}>Rear view</button><button onClick={() => view(-Math.PI / 2)}>Front view</button><button onClick={exit}>Get off at {LINE[s.at]}</button></div>
      <ol className="line-map">{LINE.map((n, i) => <li key={n}>{i === s.at ? <b>🚇 {n}</b> : <span>{n}</span>} <small>{HINDI[n]}</small></li>)}</ol>
    </div>
  )
}

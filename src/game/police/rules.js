// Traffic police: fines for jumping a red light or speeding. No violence, no wanted stars.
import { NODES, isSignal, signalState } from '../../data/map.js'
import { useGame } from '../../store/gameStore.js'
import { live } from '../live.js'
import { tone } from '../audio/audio.js'

let inBox = null, lastSpeeding = -99

function violate(text, fine) {
  const st = useGame.getState()
  st.crime(fine, text)
  tone(1500, 0.35, 'square', 0.05)
  useGame.getState().complain()
  const m = st.mission
  if (m?.id === 'rules' && !m.result) {
    const violations = m.violations + 1
    st.set({ mission: { ...m, violations } })
    if (violations >= 3) st.failMission('Three traffic violations')
  }
}

export function watchDriving(p, s, heading) {
  const box = NODES.find((n) => isSignal(n) && Math.abs(n.x - p.x) < 8 && Math.abs(n.z - p.z) < 8)
  if (box && inBox !== box.id && Math.abs(s) > 3) {
    const axis = Math.abs(Math.sin(heading)) > 0.7 ? 'x' : 'z'
    if (signalState(live.clock, axis) === 'red') violate('Red light jumped', 50)
  }
  inBox = box ? box.id : null
  const mission = useGame.getState().mission
  const limit = mission?.id === 'rules' && !mission.result ? 55 : 80
  if (Math.abs(s) * 3.6 > limit && live.clock - lastSpeeding > 8) {
    lastSpeeding = live.clock
    violate(`Over ${limit} km/h`, 30)
  }
}

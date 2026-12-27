import { useGame } from '../store/gameStore.js'
import { MISSIONS } from '../game/missions/MissionData.js'

export default function MissionPanel() {
  const { mission, startMission, set } = useGame()
  if (!mission) return null
  const m = MISSIONS.find((x) => x.id === mission.id)
  if (mission.result) {
    const ok = mission.result.ok
    return (
      <div className={'card result ' + (ok ? 'ok' : 'bad')}>
        <h2>{ok ? 'Mission Complete!' : 'Mission Failed'}</h2>
        <p>{m.title}</p>
        <p className="big">{ok ? `+ ₹${mission.result.reward}` : mission.result.reason}</p>
        {!ok && <button onClick={() => startMission(m.id)}>Try again</button>}
        <button onClick={() => set({ mission: null })}>Continue</button>
      </div>
    )
  }
  const step = m.anyOrder ? `${m.brief} (${m.steps.length - mission.remaining.length}/${m.steps.length})` : m.steps[mission.remaining[0]].label
  return (
    <div className="objective">
      <small>{m.title}</small>
      <b>{step}</b>
      {m.vehicle && <span>Vehicle required · slow down at the marker</span>}
      {mission.left != null && <span className={mission.left < 20 ? 'urgent' : ''}>⏱ {Math.ceil(mission.left)}s</span>}
      {m.rules && <span>Violations: {mission.violations}/3</span>}
      <button onClick={() => set({ mission: null })}>Abandon</button>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { useGame } from '../store/gameStore.js'
import { startAudio } from '../game/audio/audio.js'
import { Settings, Controls } from './Panels.jsx'
import { goTo } from '../game/live.js'
import { PLACES } from '../data/places.js'
import { MISSIONS } from '../game/missions/MissionData.js'
import Install from './Install.jsx'
import { BRAND } from '../data/brand.js'

const GROUPS = [
  ['Food', /kabab|kulfi|chai|cafe|biryani|tunday/i],
  ['Markets and malls', /market|mall|bazaar|ganj|aminabad|chowk|hindola|nakkhas|puram|lulu/i],
  ['Temples, mosques and ghats', /mandir|masjid|temple|ghat|setu|cathedral|gurudwara|imambara|eidgah/i],
  ['Parks and nature', /park|zoo|garden|forest|upvan|marine|riverfront/i],
  ['Travel', /station|airport|bus|charbagh|chauraha/i],
  ['Study and health', /university|college|hospital|iim|sgpgi|kgmu|iet|city/i],
  ['Heritage and more', /./],
]

export default function MainMenu() {
  const hasSave = useGame((s) => s.hasSave)
  const [view, setView] = useState(null)
  const go = (fn) => () => { startAudio(); useGame.getState()[fn]() }
  const play = go(hasSave ? 'continueGame' : 'newGame')
  useEffect(() => {
    const esc = (e) => { if (e.code === 'Escape') setView(null) }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [])
  const tab = (id, name) => <button className={view === id ? 'on' : ''} onClick={() => setView(view === id ? null : id)}>{name}</button>
  return (
    <div className="lk" style={view ? undefined : { background: 'linear-gradient(90deg, rgba(8,8,12,.85), rgba(8,8,12,0) 55%)' }}>
      <aside>
        <h1>{BRAND.first} <span>{BRAND.second}</span></h1>
        <div className="author">Built by <b>Vansh Chaturvedi</b></div>
        <nav>
          <button onClick={go('newGame')}>Start game</button>
          {hasSave && <button onClick={go('continueGame')}>Continue</button>}
          {tab('places', 'Choose a place')}{tab('missions', 'Missions')}{tab('settings', 'Settings')}{tab('controls', 'Controls')}{tab('credits', 'Credits')}
        </nav>
      </aside>
      <main>
        {view === 'places' && <ChoosePlace start={(spot) => { play(); goTo(spot[0], spot[1]) }} />}
        {view === 'missions' && <MissionMenu start={(id) => { play(); useGame.getState().startMission(id) }} />}
        {view === 'settings' && <Settings />}
        {view === 'controls' && <Controls />}
        {view === 'credits' && <><h2>Credits</h2><p>Game by <b>Vansh Chaturvedi</b></p><p>Built with React, Three.js, Rapier, Zustand and Vite.</p></>}
      </main>
      <Install />
      <footer>Fan-made game, not connected to Rockstar Games. Characters are fictional; the map is not to scale.</footer>
    </div>
  )
}

function ChoosePlace({ start }) {
  const [q, setQ] = useState('')
  let left = PLACES.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()))
  const groups = GROUPS.map(([title, rule]) => {
    const mine = left.filter((p) => rule.test(p.name))
    left = left.filter((p) => !mine.includes(p))
    return [title, mine]
  })
  return (
    <>
      <h2>Choose a place</h2>
      <input className="find" placeholder={`Search ${PLACES.length} places`} value={q} onChange={(e) => setQ(e.target.value)} />
      {groups.map(([title, list]) => list.length > 0 && (
        <section key={title}>
          <small>{title}</small>
          <div className="grid">{list.map((p) => <button key={p.id} onClick={() => start(p.spot)}>{p.name}</button>)}</div>
        </section>
      ))}
    </>
  )
}

function MissionMenu({ start }) {
  const done = useGame((s) => s.done)
  const [m, setM] = useState(MISSIONS[0])
  return (
    <>
      <h2>Missions</h2>
      <div className="split">
        <div className="rows">{MISSIONS.map((x) => <button key={x.id} className={x === m ? 'on' : ''} onClick={() => setM(x)}>{x.title}<em>{done.includes(x.id) ? 'Done' : 'Ready'}</em></button>)}</div>
        <div>
          <h3>{m.title}</h3>
          <p>{m.brief}</p>
          <p>Given by <b>{m.giver}</b><br />Pays <b>₹{m.reward}</b></p>
          <button className="go" onClick={() => start(m.id)}>Set waypoint and play</button>
        </div>
      </div>
    </>
  )
}

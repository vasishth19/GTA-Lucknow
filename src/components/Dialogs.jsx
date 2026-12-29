import { useEffect, useState } from 'react'
import { useGame } from '../store/gameStore.js'
import { ROLE_NAMES, startRide, leaveStation } from '../game/interact.js'
import { stationsBetween } from '../game/metro/Metro.jsx'
import { RED_LINE, PLAYABLE, HINDI, metroFare } from '../data/metro.js'
import { PHRASES } from '../data/dialogue.js'
import { goTo } from '../game/live.js'
import { chime, speak } from '../game/audio/audio.js'
import { byId } from '../data/landmarks.js'

export function Talk() {
  const { talk, money, set, toast } = useGame()
  const [reply, setReply] = useState(null)
  const meaning = PHRASES.find((p) => p[0] === talk.line)?.[1]
  const close = () => set({ panel: null, talk: null })
  const say = (text) => { setReply(text); speak(text, talk.seed) }
  const pay = (cost, patch, msg) => {
    const g = useGame.getState()
    if (g.money < cost) return say('Arre janaab, paise toh poore laaiye!')
    set({ money: g.money - cost, ...patch(g) })
    toast(msg)
    say('Badi meherbani, huzoor!')
  }
  const ride = (id, cost) => {
    if (money < cost) return say('Paise nahi hain toh paidal chaliye, janaab!')
    set({ money: money - cost, panel: null, talk: null })
    goTo(byId[id].spot[0], byId[id].spot[1])
    toast(`Reached ${byId[id].name} (−₹${cost})`)
  }
  return (
    <div className="card talk">
      <small>{ROLE_NAMES[talk.role] || 'local'}</small>
      <p className="line">“{reply || talk.line}”</p>
      {!reply && meaning && <p className="meaning">{meaning}</p>}
      <div className="choices">
        {talk.role === 'vendor' && <>
          <button onClick={() => pay(10, (g) => ({ stamina: 100, health: Math.min(100, g.health + 10) }), 'Kadak chai! Stamina restored')}>Chai · ₹10</button>
          <button onClick={() => pay(30, (g) => ({ health: Math.min(100, g.health + 40) }), 'Garam samose! Health restored')}>Do samose · ₹30</button>
        </>}
        {talk.role === 'shop' && <>
          <button onClick={() => { const price = Math.max(300, talk.price - 50); set({ talk: { ...talk, price } }); say(price > 300 ? `Aapke liye ₹${price}, huzoor.` : 'Bas ₹300 aakhri daam, isse kam nahi!') }}>Negotiate</button>
          <button onClick={() => pay(talk.price, () => ({}), 'You bought a chikankari kurta')}>Buy kurta · ₹{talk.price}</button>
        </>}
        {(talk.role === 'auto' || talk.role === 'erickshaw') && <>
          <button onClick={() => ride('charbagh', 60)}>Charbagh · ₹60</button>
          <button onClick={() => ride('ganj', 50)}>Hazratganj · ₹50</button>
          <button onClick={() => ride('busadda', 80)}>Alambagh · ₹80</button>
        </>}
        <button onClick={() => say('Aadaab! Muskuraiye, aap Lucknow mein hain.')}>Say Aadaab</button>
        <button onClick={() => say('Seedhe jaaiye janaab, chauraahe se mud jaaiye. Naksha (M) dekh lijiye!')}>Ask the way</button>
        <button onClick={close}>Goodbye (E)</button>
      </div>
    </div>
  )
}

export function Ticket() {
  const { metro, set, money } = useGame()
  const here = metro.station
  return (
    <div className="card wide">
      <h3>{here} · Ticket counter <em>₹{money}</em></h3>
      <p>Red Line (operational): CCS Airport ↔ Munshi Pulia. Highlighted stations can be visited in this version.</p>
      <ol className="line-map">
        {RED_LINE.map((s) => {
          const open = PLAYABLE.some((p) => p.name === s)
          return <li key={s} className={s === here ? 'here' : open ? 'open' : ''}>{s === here ? <b>{s} (you)</b> : open ? <button onClick={() => startRide(s)}>{s} · ₹{metroFare(here, s)}</button> : <span>{s}</span>}</li>
        })}
      </ol>
      <button onClick={() => set({ panel: null, metro: null })}>Cancel</button>
    </div>
  )
}

export function Ride() {
  const metro = useGame((s) => s.metro)
  const [stops] = useState(() => stationsBetween(metro.station, metro.dest))
  const [i, setI] = useState(0)
  useEffect(() => {
    chime()
    const s = stops[i]
    speak(`Agla station ${HINDI[s] || s} hai.`, 2)
    const id = setTimeout(() => {
      if (i < stops.length - 1) setI(i + 1)
      else {
        leaveStation(metro.dest)
        useGame.getState().toast(`Arrived at ${metro.dest}`)
      }
    }, 2400)
    return () => clearTimeout(id)
  }, [i]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="screen ride">
      <div className="windows">{Array.from({ length: 4 }, (_, k) => <span key={k} />)}</div>
      <h2>अगला स्टेशन: {HINDI[stops[i]] || stops[i]}</h2>
      <p>Yatri kripya dhyan dein — Agla station {stops[i]} hai.</p>
      <small>{i + 1} / {stops.length} → {metro.dest}</small>
    </div>
  )
}

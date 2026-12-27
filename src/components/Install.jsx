import { useEffect, useState } from 'react'
let saved = null
const subs = new Set()
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); saved = e; subs.forEach((f) => f(e)) })

export default function Install() {
  const [ev, setEv] = useState(saved)
  const [hide, setHide] = useState(false)
  useEffect(() => { subs.add(setEv); return () => subs.delete(setEv) }, [])
  const ios = /iphone|ipad/i.test(navigator.userAgent) && !navigator.standalone
  if (hide || (!ev && !ios)) return null
  return (
    <div className="install">
      <span>{ev ? 'Play it like an app' : 'To install: tap Share, then Add to Home Screen'}</span>
      {ev && <button onClick={async () => { ev.prompt(); await ev.userChoice; saved = null; setEv(null) }}>Install game</button>}
      <button onClick={() => setHide(true)}>Not now</button>
    </div>
  )
}

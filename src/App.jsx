import GameCanvas from './components/GameCanvas.jsx'
import MainMenu from './components/MainMenu.jsx'
import GameHUD from './components/GameHUD.jsx'
import LoadingScreen from './components/LoadingScreen.jsx'
import { useGame } from './store/gameStore.js'
import { useEffect } from 'react'
import { BRAND } from './data/brand.js'
import { loadManifest } from './game/assets.js'
import { TYPES } from './game/vehicles/models.js'

export default function App() {
  const screen = useGame((s) => s.screen)
  useEffect(() => { loadManifest((type) => TYPES[type].size[2] * 2) }, [])
  useEffect(() => { document.title = `${BRAND.first} ${BRAND.second} — The City of Tehzeeb` }, [])
  return (
    <>
      <GameCanvas />
      {screen === 'menu' && <MainMenu />}
      {screen === 'loading' && <LoadingScreen />}
      {screen === 'play' && <GameHUD />}
    </>
  )
}

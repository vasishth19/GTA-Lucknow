import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles/game.css'
import './styles/menu.css'

createRoot(document.getElementById('root')).render(<App />)

if (import.meta.env.PROD && 'serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('./sw.js')

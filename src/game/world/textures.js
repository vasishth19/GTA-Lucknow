import * as THREE from 'three'

export function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat) }
  return t
}

const cache = new Map()
export function signTex(main, sub, bg = '#0c0c0c', fg = '#ffffff') {
  const key = main + sub + bg + fg
  if (!cache.has(key))
    cache.set(key, canvasTex(512, 128, (g, w, h) => {
      g.fillStyle = bg
      g.fillRect(0, 0, w, h)
      g.strokeStyle = fg
      g.lineWidth = 5
      g.strokeRect(6, 6, w - 12, h - 12)
      g.fillStyle = fg
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.font = `700 ${sub ? 50 : 62}px "Noto Sans Devanagari", "Nirmala UI", sans-serif`
      g.fillText(main, w / 2, sub ? 46 : 66, w - 30)
      if (sub) { g.font = '600 32px "Segoe UI", sans-serif'; g.fillText(sub, w / 2, 96, w - 30) }
    }))
  return cache.get(key)
}

// One storey-and-bay facade tile; repeated over a building.
export function facadeTex(style) {
  const key = 'f' + style
  if (cache.has(key)) return cache.get(key)
  const draw = (lit) => (g) => {
    const w = 128, h = 128
    g.setTransform(2, 0, 0, 2, 0, 0)
    g.fillStyle = lit ? '#000' : '#fff'
    g.fillRect(0, 0, w, h)
    if (!lit && custom.wall) g.drawImage(custom.wall, 0, 0, 128, 128)
    for (let i = 0; i < 2; i++) {
      const x = 10 + i * 64
      const on = (i + style.length) % 2 === 0
      const fill = lit ? (on ? '#ffcf80' : '#1a1208') : style === 'modern' ? '#4b6b85' : '#3a2d28'
      if (!lit && style !== 'modern') { g.fillStyle = '#c9bba8'; g.fillRect(x - 3, 27, 50, 70) }
      g.fillStyle = fill
      g.beginPath()
      if (style === 'ganj' || style === 'old' || style === 'station') {
        g.moveTo(x, 94); g.lineTo(x, 52); g.quadraticCurveTo(x + 22, 18, x + 44, 52); g.lineTo(x + 44, 94)
      } else if (style === 'modern') g.rect(x - 8, 20, 60, 90)
      else g.rect(x, 38, 44, 52)
      g.fill()
      // frames, glazing bars and sills
      if (style !== 'modern') {
        g.strokeStyle = lit ? '#000' : '#8a7a68'
        g.lineWidth = 2
        g.stroke()
        g.beginPath(); g.moveTo(x + 22, 40); g.lineTo(x + 22, 94); g.moveTo(x, 66); g.lineTo(x + 44, 66); g.stroke()
        if (!lit) { g.fillStyle = '#efe7da'; g.fillRect(x - 5, 94, 54, 5); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x - 5, 99, 54, 4) }
      } else {
        g.fillStyle = lit ? '#000' : 'rgba(255,255,255,0.18)'
        g.beginPath(); g.moveTo(x - 8, 110); g.lineTo(x + 20, 20); g.lineTo(x + 34, 20); g.lineTo(x + 6, 110); g.fill()
        g.fillStyle = lit ? '#000' : '#cfd8de'; g.fillRect(x + 21, 20, 2, 90); g.fillRect(x - 8, 62, 60, 2)
      }
    }
    if (!lit) {
      g.fillStyle = '#d8cfc2'; g.fillRect(0, 112, w, 10)
      g.fillStyle = 'rgba(0,0,0,0.15)'; g.fillRect(0, 122, w, 6)
      for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(70,55,40,${Math.random() * 0.12})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 1 + Math.random() * 5) }
    }
  }
  const pair = { map: canvasTex(256, 256, draw(false), [1, 1]), glow: canvasTex(256, 256, draw(true), [1, 1]) }
  pair.redraw = () => { draw(false)(pair.map.image.getContext('2d')); pair.map.needsUpdate = true }
  cache.set(key, pair)
  return pair
}

// user-supplied images for walls, roads and ground
export const custom = {}
export const surfaceListeners = new Set()
export function overrideTexture(kind, img) {
  custom[kind] = img
  if (kind === 'wall') cache.forEach((v) => v.redraw?.())
  surfaceListeners.forEach((fn) => fn())
}

export const keys = {}
const handlers = new Set()
export const onKey = (fn) => { handlers.add(fn); return () => handlers.delete(fn) }

window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault()
  keys[e.code] = true
  if (!e.repeat) handlers.forEach((h) => h(e.code))
})
// used by the on-screen touch buttons
export const press = (code, down) => {
  if (down && !keys[code]) handlers.forEach((h) => h(code))
  keys[code] = down
}
window.addEventListener('keyup', (e) => { keys[e.code] = false })
window.addEventListener('blur', () => { for (const k in keys) keys[k] = false })

export const axis = () => ({
  f: (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0),
  r: (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0),
  run: keys.ShiftLeft || keys.ShiftRight,
  jump: keys.Space,
})
document.addEventListener('visibilitychange', () => { for (const k in keys) keys[k] = false })

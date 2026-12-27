// All sound is synthesised in the browser: no recordings, nothing to license.
let ctx, master, engine, engineGain, traffic, rain
let volume = 0.6
let voicesOn = true

function noise(filterType, freq, gain) {
  const len = ctx.sampleRate * 2
  const buf = ctx.createBuffer(1, len, ctx.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
  const src = ctx.createBufferSource()
  src.buffer = buf
  src.loop = true
  const f = ctx.createBiquadFilter()
  f.type = filterType
  f.frequency.value = freq
  const g = ctx.createGain()
  g.gain.value = gain
  src.connect(f).connect(g).connect(master)
  src.start()
  return g
}

export function startAudio() {
  if (ctx) return ctx.resume()
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return
  ctx = new AC()
  master = ctx.createGain()
  master.gain.value = volume
  master.connect(ctx.destination)
  traffic = noise('lowpass', 260, 0.05)
  rain = noise('highpass', 2500, 0)
  engine = ctx.createOscillator()
  engine.type = 'sawtooth'
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 420
  engineGain = ctx.createGain()
  engineGain.gain.value = 0
  engine.connect(lp).connect(engineGain).connect(master)
  engine.start()
}

export function setVolume(v, voices) {
  volume = v
  voicesOn = voices
  if (master) master.gain.value = v
  if (!voices) window.speechSynthesis?.cancel()
}

export function tone(freq, dur = 0.25, type = 'sine', gain = 0.12, delay = 0) {
  if (!ctx) return
  const t = ctx.currentTime + delay
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.value = freq
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(master)
  o.start(t)
  o.stop(t + dur + 0.05)
}
export const horn = (dist = 0, base = 400) => {
  const g = 0.14 * Math.max(0, 1 - dist / 90)
  if (g > 0.005) { tone(base, 0.28, 'square', g * 0.5); tone(base * 1.26, 0.28, 'square', g * 0.4) }
}
export const chime = () => [660, 880, 1320].forEach((f, i) => tone(f, 0.5, 'sine', 0.1, i * 0.18))
export const success = () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'triangle', 0.14, i * 0.12))
export const bird = () => [0, 0.09, 0.2].forEach((d) => tone(2600 + Math.random() * 900, 0.07, 'sine', 0.03, d))
export const cricket = () => [0, 0.06, 0.12, 0.18].forEach((d) => tone(4300, 0.03, 'sine', 0.012, d))
export const drum = () => [0, 0.25, 0.375, 0.5, 0.75].forEach((d) => tone(90, 0.12, 'triangle', 0.18, d))

export function ambience({ speed, driving, crowd, raining, paused }) {
  if (!ctx) return
  const t = ctx.currentTime
  engine.frequency.setTargetAtTime(48 + Math.abs(speed) * 1.9, t, 0.08)
  engineGain.gain.setTargetAtTime(driving && !paused ? 0.05 : 0, t, 0.1)
  traffic.gain.setTargetAtTime(paused ? 0 : 0.03 + crowd * 0.09, t, 0.5)
  rain.gain.setTargetAtTime(raining && !paused ? 0.07 : 0, t, 0.6)
}

// Real recordings listed in assets/audio/voices.json win; otherwise the device's Hindi voice.
let clips = {}, clip = null
const said = new Map()
fetch('./assets/audio/voices.json').then((r) => r.json()).then((j) => { clips = j }).catch(() => {})

function tts(text, seed) {
  const s = window.speechSynthesis
  if (!s || s.speaking) return
  const u = new SpeechSynthesisUtterance(text)
  const all = s.getVoices()
  let hi = all.filter((x) => /^hi/i.test(x.lang))
  if (!hi.length) hi = all.filter((x) => /en-IN/i.test(x.lang))
  const natural = hi.filter((x) => /natural|neural|google|online/i.test(x.name))
  const pool = natural.length ? natural : hi
  const v = pool[seed % (pool.length || 1)]
  if (v) u.voice = v
  u.lang = v?.lang || 'hi-IN'
  u.pitch = 0.92 + (seed % 5) * 0.05
  u.rate = 0.95 + (seed % 3) * 0.04
  u.volume = volume
  s.speak(u)
}

export function speak(text, seed = 0, force = false) {
  if (!voicesOn || (clip && !clip.paused && !clip.ended)) return
  if (!force && Date.now() - (said.get(text) || 0) < 60000) return
  said.set(text, Date.now())
  if (!clips[text]) return tts(text, seed)
  clip = new Audio('./assets/audio/' + clips[text])
  clip.volume = volume
  clip.play().catch(() => { clip = null; tts(text, seed) })
}
// Car radio: three original loops synthesised on the fly.
export const STATIONS = ['Radio off', 'Radio Tehzeeb', 'Ganj Beats', 'Chai Lo-fi']
let station = 0, timer = null, step = 0
const note = (n) => 220 * Math.pow(2, n / 12)
function beat() {
  const i = step++ % 16
  if (station === 1) { // plucked melody over a drone
    if (i % 8 === 0) tone(note(-12), 1.9, 'triangle', 0.05)
    const m = [0, 2, 4, 7, 9, 12, 9, 7, 4, 7, 9, 12, 14, 12, 9, 4]
    if (i % 2 === 0 || i % 5 === 0) tone(note(m[(i + Math.floor(step / 16) * 3) % 16]), 0.45, 'triangle', 0.07)
  } else if (station === 2) {
    if (i % 4 === 0) tone(62, 0.18, 'sine', 0.22)
    if (i % 8 === 4) tone(190, 0.1, 'square', 0.05)
    tone(7000, 0.02, 'square', 0.012)
    if (i % 2 === 0) tone(note([-17, -17, -5, -14][Math.floor(i / 4)]), 0.16, 'sawtooth', 0.04)
  } else if (station === 3) {
    if (i % 8 === 0) for (const n of [[0, 4, 7, 11], [-3, 0, 4, 7], [-7, -3, 0, 4], [-5, -1, 2, 5]][Math.floor(step / 8) % 4]) tone(note(n), 1.8, 'sine', 0.035)
    if (i % 4 === 2) tone(150, 0.07, 'triangle', 0.08)
  }
}
export function radio(n) {
  station = n % STATIONS.length
  clearInterval(timer)
  timer = station ? setInterval(beat, station === 2 ? 125 : 190) : null
  return STATIONS[station]
}
export const radioStation = () => station

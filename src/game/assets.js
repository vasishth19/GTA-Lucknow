// Lets downloaded models and textures replace the built-in ones.
// Two ways in: the "My assets" tab (any build), or public/assets/assets.json (npm run dev / preview).
import { create } from 'zustand'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { overrideTexture } from './world/textures.js'

export const useAssets = create(() => ({ vehicles: {}, character: null, buildings: [], textures: {}, traffic: false }))

async function loadModel(buffer, name) {
  if (/\.fbx$/i.test(name)) {
    const obj = new FBXLoader().parse(buffer, '')
    return { scene: obj, animations: obj.animations }
  }
  const gltf = await new GLTFLoader().parseAsync(buffer, '')
  return { scene: gltf.scene, animations: gltf.animations }
}

// Scale to the wanted size, centre it and stand it on the ground.
function fit(scene, size, axis, yaw = 0) {
  const holder = new THREE.Group()
  holder.add(scene)
  scene.rotation.y += yaw
  scene.updateMatrixWorld(true)
  let box = new THREE.Box3().setFromObject(holder)
  const dim = box.getSize(new THREE.Vector3())
  if (axis === 'length' && dim.x > dim.z) { // vehicles must point along z
    scene.rotation.y += Math.PI / 2
    scene.updateMatrixWorld(true)
    box = new THREE.Box3().setFromObject(holder)
    box.getSize(dim)
  }
  const s = size / Math.max(0.001, axis === 'length' ? dim.z : dim.y)
  const c = box.getCenter(new THREE.Vector3())
  scene.position.x -= c.x
  scene.position.z -= c.z
  scene.position.y -= box.min.y
  holder.scale.setScalar(s)
  holder.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = !o.isSkinnedMesh } })
  return { object: holder, size: [dim.x * s, dim.y * s, dim.z * s] }
}

export async function setVehicle(type, buffer, name, length, yaw = 0) {
  const { scene } = await loadModel(buffer, name)
  const { object } = fit(scene, length, 'length', yaw)
  useAssets.setState((s) => ({ vehicles: { ...s.vehicles, [type]: object } }))
}
export const turnVehicle = (type) => {
  const v = useAssets.getState().vehicles[type]
  if (v) v.rotation.y += Math.PI
}

// files: [{name, buffer}] — a skinned model plus optional extra animation files named idle/walk/run
export async function setCharacter(files) {
  let model = null
  const clips = {}
  for (const f of files) {
    const m = await loadModel(f.buffer, f.name)
    let hasMesh = false
    m.scene.traverse((o) => { if (o.isMesh) hasMesh = true })
    for (const clip of m.animations) {
      const key = ['idle', 'walk', 'run'].find((k) => (f.name + ' ' + clip.name).toLowerCase().includes(k)) || 'idle'
      clips[key] ||= clip
    }
    if (hasMesh && !model) model = m.scene
  }
  if (!model) throw new Error('None of these files contains a character mesh')
  const { object } = fit(model, 1.8, 'height')
  useAssets.setState({ character: { object, clips } })
}

export async function addBuilding(buffer, name, height, x, z, yaw = 0) {
  const { scene } = await loadModel(buffer, name)
  const { object, size } = fit(scene, height, 'height', yaw)
  useAssets.setState((s) => ({ buildings: [...s.buildings, { id: s.buildings.length + 1, object, size, x, z }] }))
}

export function setTexture(kind, url) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      overrideTexture(kind, img)
      useAssets.setState((s) => ({ textures: { ...s.textures, [kind]: img } }))
      resolve()
    }
    img.onerror = () => reject(new Error('Not a readable image'))
    img.src = url
  })
}

// Permanent assets listed in public/assets/assets.json (needs a local server, not double-click).
export async function loadManifest(lengthOf) {
  if (location.protocol === 'file:') return
  try {
    const res = await fetch('assets/assets.json')
    if (!res.ok) return
    const m = await res.json()
    const get = async (path) => {
      const r = await fetch('assets/' + path)
      if (!r.ok) throw new Error(path + ' not found')
      return r.arrayBuffer()
    }
    const safe = async (fn) => { try { await fn() } catch (e) { console.warn('Asset skipped:', e.message) } }
    for (const [type, v] of Object.entries(m.vehicles || {})) await safe(async () => setVehicle(type, await get(v.file), v.file, lengthOf(type), ((v.turn || 0) * Math.PI) / 180))
    if (m.character?.length) await safe(async () => setCharacter(await Promise.all(m.character.map(async (f) => ({ name: f, buffer: await get(f) })))))
    for (const b of m.buildings || []) await safe(async () => addBuilding(await get(b.file), b.file, b.height || 12, b.x, b.z, ((b.turn || 0) * Math.PI) / 180))
    for (const [kind, file] of Object.entries(m.textures || {})) await safe(() => setTexture(kind, 'assets/' + file))
  } catch (e) {
    console.warn('assets.json could not be read:', e.message)
  }
}

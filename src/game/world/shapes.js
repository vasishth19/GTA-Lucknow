// Builds one merged, vertex-coloured geometry from many simple parts = one draw call.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export class Kit {
  constructor() { this.parts = [] }
  add(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    let g = geo.index ? geo.toNonIndexed() : geo
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)))
    const c = new THREE.Color(color)
    const n = g.attributes.position.count
    const col = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3)
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    g.deleteAttribute('uv')
    this.parts.push(g)
    return this
  }
  box(w, h, d, color, x, y, z, rx, ry, rz) { return this.add(new THREE.BoxGeometry(w, h, d), color, x, y, z, rx, ry, rz) }
  round(w, h, d, r, color, x, y, z, rx, ry, rz) { return this.add(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.05, h / 2.05, d / 2.05)), color, x, y, z, rx, ry, rz) }
  capsule(r, len, color, x, y, z, rx, ry, rz) { return this.add(new THREE.CapsuleGeometry(r, len, 3, 8), color, x, y, z, rx, ry, rz) }
  cyl(rt, rb, h, color, x, y, z, seg = 10, rx, ry, rz) { return this.add(new THREE.CylinderGeometry(rt, rb, h, seg), color, x, y, z, rx, ry, rz) }
  sphere(r, color, x, y, z, seg = 10) { return this.add(new THREE.SphereGeometry(r, seg, Math.max(6, seg - 2)), color, x, y, z) }
  dome(r, color, x, y, z, seg = 14) { return this.add(new THREE.SphereGeometry(r, seg, 8, 0, Math.PI * 2, 0, Math.PI / 2), color, x, y, z) }
  cone(r, h, color, x, y, z, seg = 8) { return this.add(new THREE.ConeGeometry(r, h, seg), color, x, y, z) }
  // small domed pavilion, a signature of Awadhi architecture
  chhatri(x, y, z, s, wall, cap) {
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) this.cyl(0.12 * s, 0.12 * s, 1.6 * s, wall, x + dx * 0.7 * s, y + 0.8 * s, z + dz * 0.7 * s, 6)
    this.box(2 * s, 0.22 * s, 2 * s, wall, x, y + 1.7 * s, z)
    this.dome(0.95 * s, cap, x, y + 1.8 * s, z, 10)
    this.cone(0.14 * s, 0.7 * s, '#d9b64a', x, y + 3 * s, z, 6)
    return this
  }
  // pointed Mughal arch drawn as a flat recessed panel facing +z
  arch(w, h, color, x, y, z, ry = 0, depth = 0.2) {
    const s = new THREE.Shape()
    s.moveTo(-w / 2, 0)
    s.lineTo(-w / 2, h * 0.62)
    s.quadraticCurveTo(-w / 2, h * 0.88, 0, h)
    s.quadraticCurveTo(w / 2, h * 0.88, w / 2, h * 0.62)
    s.lineTo(w / 2, 0)
    return this.add(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 6 }), color, x, y, z, 0, ry, 0)
  }
  build() {
    const g = mergeGeometries(this.parts, false)
    g.computeBoundingSphere()
    this.parts = []
    return g
  }
}

export const vmat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0.04 })
export const carMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.45 })
export const glowMat = new THREE.MeshStandardMaterial({ vertexColors: true, emissive: '#ffd58a', emissiveIntensity: 0, roughness: 0.6 })

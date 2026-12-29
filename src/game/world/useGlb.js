import { useEffect, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

// Loads public/assets/models/<name>.glb if you add one, sized to `length` along z. Null until then.
export function useGlb(name, length) {
  const [model, setModel] = useState(null)
  useEffect(() => {
    new GLTFLoader().load(`./assets/models/${name}.glb`, ({ scene }) => {
      const holder = new THREE.Group()
      holder.add(scene)
      let size = new THREE.Box3().setFromObject(holder).getSize(new THREE.Vector3())
      if (size.x > size.z) scene.rotation.y = Math.PI / 2
      const box = new THREE.Box3().setFromObject(holder)
      size = box.getSize(new THREE.Vector3())
      const c = box.getCenter(new THREE.Vector3())
      scene.position.set(-c.x, -box.min.y, -c.z)
      holder.scale.setScalar(length / size.z)
      setModel(holder)
    }, undefined, () => {})
  }, [name, length])
  return model
}

// Soft glow around lamps, windows and signs. Only mounted on High / Ultra.
import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { night } from './Atmosphere.jsx'

export default function Effects() {
  const { gl, scene, camera, size, viewport } = useThree()
  const fx = useMemo(() => {
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 })
    const composer = new EffectComposer(gl, target)
    composer.addPass(new RenderPass(scene, camera))
    const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.2, 0.5, 0.95)
    composer.addPass(bloom)
    composer.addPass(new OutputPass())
    return { composer, bloom }
  }, [gl, scene, camera])
  useEffect(() => {
    fx.composer.setPixelRatio(viewport.dpr)
    fx.composer.setSize(size.width, size.height)
  }, [fx, size, viewport.dpr])
  useEffect(() => () => { fx.composer.dispose(); fx.bloom.dispose() }, [fx])
  useFrame(() => {
    fx.bloom.strength = 0.08 + night.factor * 0.5
    fx.bloom.threshold = 1.2 - night.factor * 0.12
    fx.composer.render()
  }, 1)
  return null
}

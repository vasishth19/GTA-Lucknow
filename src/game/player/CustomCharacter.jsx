import { forwardRef, useImperativeHandle, useMemo } from 'react'
import * as THREE from 'three'

// Plays idle / walk / run clips from a downloaded (for example Mixamo) character.
const CustomCharacter = forwardRef(function CustomCharacter({ data }, ref) {
  const { mixer, actions } = useMemo(() => {
    const mixer = new THREE.AnimationMixer(data.object)
    const actions = {}
    for (const [k, clip] of Object.entries(data.clips)) actions[k] = mixer.clipAction(clip)
    return { mixer, actions }
  }, [data])
  let current = null
  useImperativeHandle(ref, () => ({
    pose(state, t, dt = 0.016) {
      const key = state === 'run' ? 'run' : state === 'walk' ? 'walk' : 'idle'
      const next = actions[key] || actions.walk || actions.idle
      if (next && next !== current) {
        current?.fadeOut(0.2)
        next.reset().fadeIn(0.2).play()
        current = next
      }
      mixer.update(dt)
    },
  }), [mixer, actions])
  return <primitive object={data.object} />
})
export default CustomCharacter

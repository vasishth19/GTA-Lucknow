// Gradient sky with sun, moon glow and stars, drawn around the camera.
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export const sky = {
  top: new THREE.Color('#5d7fc0'), horizon: new THREE.Color('#e59a72'), sunColor: new THREE.Color('#ffd09a'),
  sunDir: new THREE.Vector3(0, 0.3, 1), night: 0, cloud: 0,
}

export default function Sky() {
  const ref = useRef()
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: sky.top }, horizon: { value: sky.horizon }, sunColor: { value: sky.sunColor }, sunDir: { value: sky.sunDir }, night: { value: 0 }, cloud: { value: 0 }, time: { value: 0 } },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `
      uniform vec3 top, horizon, sunColor, sunDir; uniform float night, cloud, time; varying vec3 d;
      float hash(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164))) * 43758.5453); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
        return mix(mix(hash(vec3(i,0.0)),hash(vec3(i+vec2(1,0),0.0)),f.x), mix(hash(vec3(i+vec2(0,1),0.0)),hash(vec3(i+vec2(1,1),0.0)),f.x), f.y); }
      void main(){
        vec3 n = normalize(d);
        float h = max(n.y, 0.0);
        vec3 c = mix(horizon, top, pow(h, 0.55));
        float s = max(dot(n, normalize(sunDir)), 0.0);
        c += sunColor * (pow(s, 900.0) * 3.0 + pow(s, 12.0) * 0.25) * (1.0 - cloud * 0.8);
        vec2 uv = n.xz / (n.y + 0.18) * 1.6 + vec2(time * 0.006, 0.0);
        float cl = smoothstep(0.55 - cloud * 0.3, 0.95, noise(uv) * 0.6 + noise(uv * 2.7) * 0.3 + noise(uv * 6.0) * 0.1);
        c = mix(c, mix(horizon, vec3(1.0), 0.35 * (1.0 - night)), cl * smoothstep(0.02, 0.2, h) * 0.75);
        vec3 cell = floor(n * 260.0);
        c += vec3(step(0.997, hash(cell)) * night * smoothstep(0.1, 0.3, h) * (1.0 - cloud));
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }), [])
  useFrame(({ camera }, dt) => {
    ref.current.position.copy(camera.position)
    mat.uniforms.night.value = sky.night
    mat.uniforms.cloud.value = sky.cloud
    mat.uniforms.time.value += dt
  })
  return <mesh ref={ref} material={mat} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[700, 32, 16]} /></mesh>
}

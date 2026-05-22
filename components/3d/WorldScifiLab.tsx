'use client'

import { useRef, useMemo } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import * as THREE from 'three'
import { TextureLoader } from 'three'
import { Float } from '@react-three/drei'

const ROCK_COUNT = 22

interface RockData {
  pos: [number, number, number]
  rot: [number, number, number]
  scale: number
  orbitRadius: number
  orbitSpeed: number
  orbitOffset: number
  orbitAxis: THREE.Vector3
}

export default function WorldScifiLab({ visible }: { visible: boolean }) {
  const groupRef = useRef<THREE.Group>(null)
  const timeRef = useRef(0)
  const meteoriteTexture = useLoader(TextureLoader, '/textures/meteorite.jpg')

  // Hollow porous rock material
  const rockMat = useMemo(() => new THREE.MeshStandardMaterial({
    map: meteoriteTexture,
    roughness: 0.92,
    metalness: 0.08,
    color: new THREE.Color(0.5, 0.42, 0.35),
    side: THREE.DoubleSide, // DoubleSide so holes look through
  }), [meteoriteTexture])

  // Void background shader
  const voidMat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float noise(vec2 p){
        vec2 i=floor(p); vec2 f=fract(p); f=f*f*(3.0-2.0*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
      }
      void main(){
        float n=noise(vUv*4.0+uTime*0.025);
        vec3 col=mix(vec3(0.0),vec3(0.02,0.01,0.04),n*0.6);
        float r=1.0-length(vUv-0.5)*1.6;
        gl_FragColor=vec4(col,n*0.4*max(r,0.0));
      }
    `,
    uniforms: { uTime: { value: 0 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  }), [])

  const rocks = useMemo<RockData[]>(() => {
    return Array.from({ length: ROCK_COUNT }, (_, i) => {
      const angle = (i / ROCK_COUNT) * Math.PI * 2
      const radius = 4.5 + Math.random() * 4
      return {
        pos: [
          Math.cos(angle) * radius,
          (Math.random() - 0.5) * 5,
          Math.sin(angle) * radius,
        ] as [number, number, number],
        rot: [
          Math.random() * Math.PI * 2,
          Math.random() * Math.PI * 2,
          Math.random() * Math.PI * 2,
        ] as [number, number, number],
        scale: 0.4 + Math.random() * 1.2,
        orbitRadius: radius,
        orbitSpeed: 0.06 + Math.random() * 0.1,
        orbitOffset: angle,
        orbitAxis: new THREE.Vector3(
          Math.random() - 0.5,
          1,
          Math.random() - 0.5,
        ).normalize(),
      }
    })
  }, [])

  const rockRefs = useRef<THREE.Mesh[]>([])

  useFrame((_, delta) => {
    timeRef.current += delta
    voidMat.uniforms.uTime.value = timeRef.current

    rocks.forEach((r, i) => {
      const mesh = rockRefs.current[i]
      if (!mesh) return
      const t = timeRef.current * r.orbitSpeed + r.orbitOffset
      mesh.position.x = Math.cos(t) * r.orbitRadius
      mesh.position.z = Math.sin(t) * r.orbitRadius
      mesh.position.y = r.pos[1] + Math.sin(t * 0.7) * 0.8
      mesh.rotation.x += delta * 0.2
      mesh.rotation.y += delta * 0.15
    })
  })

  if (!visible) return null

  return (
    <group ref={groupRef} position={[0, 0, -24]}>

      {/* Void background */}
      {[-1, 0, 1].map((i) => (
        <mesh key={i} position={[0, 0, -8 + i * 5]}>
          <planeGeometry args={[44, 30]} />
          <primitive object={voidMat.clone()} attach="material" />
        </mesh>
      ))}

      {/* Orbiting hollow rocks */}
      {rocks.map((r, i) => (
        <mesh
          key={i}
          ref={(el) => { if (el) rockRefs.current[i] = el }}
          position={r.pos}
          rotation={r.rot}
          scale={r.scale}
          castShadow
        >
          {/* Thin hollow sphere — looks like porous asteroid */}
          <sphereGeometry args={[1, 10, 8]} />
          <primitive object={rockMat.clone()} attach="material" />
        </mesh>
      ))}

      {/* Central large hollow rock — hero piece */}
      <Float speed={0.5} rotationIntensity={1.2} floatIntensity={0.6}>
        <mesh scale={2.4} castShadow>
          <sphereGeometry args={[1, 8, 6]} />
          <meshStandardMaterial
            map={meteoriteTexture}
            roughness={0.95}
            metalness={0.05}
            color={new THREE.Color(0.45, 0.38, 0.3)}
            side={THREE.DoubleSide}
          />
        </mesh>
      </Float>

      {/* Dust / debris particles around rocks */}
      <DustParticles />

      {/* Moody rim lighting */}
      <pointLight position={[8, 4, 4]} color="#4a3020" intensity={2.5} distance={25} />
      <pointLight position={[-8, -2, 4]} color="#201510" intensity={1.5} distance={20} />
      <pointLight position={[0, 8, -4]} color="#0a0508" intensity={1.0} distance={18} />
      <ambientLight color="#080504" intensity={0.7} />
    </group>
  )
}

function DustParticles() {
  const ref = useRef<THREE.Points>(null)
  const COUNT = 400

  const { positions, sizes } = useMemo(() => {
    const positions = new Float32Array(COUNT * 3)
    const sizes = new Float32Array(COUNT)
    for (let i = 0; i < COUNT; i++) {
      const angle = Math.random() * Math.PI * 2
      const r = 3 + Math.random() * 7
      positions[i * 3]     = Math.cos(angle) * r
      positions[i * 3 + 1] = (Math.random() - 0.5) * 8
      positions[i * 3 + 2] = Math.sin(angle) * r
      sizes[i] = 0.3 + Math.random() * 1.0
    }
    return { positions, sizes }
  }, [])

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.03
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" array={positions} count={COUNT} itemSize={3} />
        <bufferAttribute attach="attributes-size" array={sizes} count={COUNT} itemSize={1} />
      </bufferGeometry>
      <pointsMaterial
        size={0.04}
        color={new THREE.Color(0.6, 0.5, 0.4)}
        transparent
        opacity={0.4}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  )
}
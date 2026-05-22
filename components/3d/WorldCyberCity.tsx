
'use client'

import { useRef, useMemo } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import * as THREE from 'three'
import { TextureLoader } from 'three'

export default function WorldCyberCity({ visible }: { visible: boolean }) {
  const groupRef = useRef<THREE.Group>(null)
  const timeRef = useRef(0)

  const scifiTex = useLoader(TextureLoader, '/textures/scifilab.jpg')

  // Neon window material — emissive panels
  const neonColors = [
    new THREE.Color(0.0, 0.8, 1.0),
    new THREE.Color(0.5, 0.0, 1.0),
    new THREE.Color(0.0, 1.0, 0.6),
    new THREE.Color(1.0, 0.1, 0.5),
  ]

  const buildings = useMemo(() => {
    const arr = []
    for (let x = -14; x <= 14; x += 2.8) {
      for (let z = -14; z <= 2; z += 2.8) {
        const height = 2 + Math.random() * 12
        const w = 1.4 + Math.random() * 0.8
        const d = 1.4 + Math.random() * 0.8
        const colorIdx = Math.floor(Math.random() * neonColors.length)
        arr.push({ x, z, height, w, d, colorIdx })
      }
    }
    return arr
  }, [])

  // Animated window light material
  const windowMats = useMemo(() =>
    neonColors.map((col) =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(0.01, 0.01, 0.02),
        emissive: col,
        emissiveIntensity: 0.5,
        metalness: 0.95,
        roughness: 0.05,
      })
    ), [])

  // Building shell material with scifi texture
  const buildingMat = useMemo(() => new THREE.MeshStandardMaterial({
    map: scifiTex,
    emissive: new THREE.Color(0.0, 0.02, 0.06),
    emissiveIntensity: 0.15,
    metalness: 0.92,
    roughness: 0.12,
  }), [scifiTex])

  // Holographic grid floor
  const gridMat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main(){
        vec2 grid = abs(fract(vUv * 24.0 - 0.5) - 0.5) / fwidth(vUv * 24.0);
        float line = min(grid.x, grid.y);
        float gridAlpha = 1.0 - min(line, 1.0);
        // Scan line pulse
        float scan = sin(vUv.y * 40.0 - uTime * 2.0) * 0.5 + 0.5;
        gridAlpha += scan * 0.04;
        // Color — cyan grid
        vec3 col = mix(vec3(0.0,0.02,0.05), vec3(0.0,0.7,1.0), gridAlpha * 0.9);
        float dist = length(vUv - 0.5);
        float fade = 1.0 - smoothstep(0.3, 0.5, dist);
        gl_FragColor = vec4(col, gridAlpha * 0.55 * fade);
      }
    `,
    uniforms: { uTime: { value: 0 } },
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
  }), [])

  // Flying car / drone lights
  const drones = useMemo(() =>
    Array.from({ length: 18 }, (_, i) => ({
      x: (Math.random() - 0.5) * 28,
      y: 3 + Math.random() * 9,
      z: (Math.random() - 0.5) * 18,
      speed: 0.4 + Math.random() * 0.8,
      offset: Math.random() * Math.PI * 2,
      color: neonColors[Math.floor(Math.random() * neonColors.length)],
    })), [])

  useFrame((_, delta) => {
    timeRef.current += delta
    gridMat.uniforms.uTime.value = timeRef.current

    // Flicker windows randomly
    windowMats.forEach((mat, i) => {
      mat.emissiveIntensity = 0.4 + Math.sin(timeRef.current * (1.5 + i * 0.3) + i) * 0.2
    })
  })

  if (!visible) return null

  return (
    <group ref={groupRef} position={[0, -5, -6]}>

      {/* Holographic floor grid */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[40, 28]} />
        <primitive object={gridMat} attach="material" />
      </mesh>

      {/* Dark reflective floor base */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[40, 28]} />
        <meshStandardMaterial
          color="#000308"
          metalness={0.95}
          roughness={0.05}
          envMapIntensity={1.5}
        />
      </mesh>

      {/* Buildings */}
      {buildings.map((b, i) => (
        <group key={i} position={[b.x, b.height / 2, b.z]}>
          {/* Main body */}
          <mesh castShadow scale={[b.w, b.height, b.d]}>
            <boxGeometry args={[1, 1, 1]} />
            <primitive object={buildingMat.clone()} attach="material" />
          </mesh>

          {/* Neon window strips */}
          {Array.from({ length: Math.floor(b.height / 1.5) }, (_, j) => (
            <mesh key={j} position={[0, -b.height / 2 + j * 1.5 + 0.75, b.d / 2 + 0.01]} scale={[b.w * 0.7, 0.12, 0.01]}>
              <boxGeometry />
              <primitive object={windowMats[b.colorIdx].clone()} attach="material" />
            </mesh>
          ))}

          {/* Rooftop antenna */}
          {b.height > 8 && (
            <mesh position={[0, b.height / 2 + 0.5, 0]} scale={[0.06, 1, 0.06]}>
              <boxGeometry />
              <meshStandardMaterial
                color="#000"
                emissive={neonColors[b.colorIdx]}
                emissiveIntensity={1.5}
              />
            </mesh>
          )}
        </group>
      ))}

      {/* Drone lights */}
      {drones.map((d, i) => (
        <group
          key={i}
          position={[
            d.x + Math.sin(timeRef.current * d.speed + d.offset) * 4,
            d.y,
            d.z + Math.cos(timeRef.current * d.speed * 0.7 + d.offset) * 3,
          ]}
        >
          <pointLight color={d.color} intensity={0.6} distance={5} />
          <mesh scale={0.06}>
            <sphereGeometry args={[1, 8, 8]} />
            <meshStandardMaterial emissive={d.color} emissiveIntensity={3} color="#000" />
          </mesh>
        </group>
      ))}

      {/* Ambient + key lights */}
      <pointLight position={[0, 12, -4]} color="#001122" intensity={3} distance={40} />
      <pointLight position={[-8, 4, 0]} color="#00ffcc" intensity={0.4} distance={20} />
      <pointLight position={[8, 4, 0]} color="#8800ff" intensity={0.4} distance={20} />
      <ambientLight color="#000810" intensity={0.8} />
    </group>
  )
}
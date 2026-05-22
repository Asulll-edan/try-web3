'use client'

import { useRef, useMemo } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import * as THREE from 'three'
import { TextureLoader } from 'three'

export default function WorldGalaxy({ visible }: { visible: boolean }) {
  const groupRef = useRef<THREE.Group>(null)
  const timeRef = useRef(0)

  const roadTex = useLoader(TextureLoader, '/textures/road.jpg')

  // Road texture setup
  useMemo(() => {
    roadTex.wrapS = THREE.RepeatWrapping
    roadTex.wrapT = THREE.RepeatWrapping
    roadTex.repeat.set(2, 18)
  }, [roadTex])

  // Road shader — animated light trails
  const roadMat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main(){
        vUv = uv;
        vWorldPos = (modelMatrix * vec4(position,1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform sampler2D uRoadTex;
      varying vec2 vUv;
      varying vec3 vWorldPos;

      void main(){
        // Scrolling road texture
        vec2 scrollUv = vec2(vUv.x * 2.0, vUv.y * 18.0 - uTime * 0.6);
        vec4 road = texture2D(uRoadTex, scrollUv);

        // Center lane dividers — animated dashes
        float laneL = abs(vUv.x - 0.38);
        float laneR = abs(vUv.x - 0.62);
        float dash = step(0.4, fract(vUv.y * 12.0 - uTime * 1.2));
        float laneLine = (step(laneL, 0.012) + step(laneR, 0.012)) * dash;

        // Edge neon lines
        float edgeL = step(abs(vUv.x - 0.04), 0.018);
        float edgeR = step(abs(vUv.x - 0.96), 0.018);

        // Light trail streaks — moving cars
        float trail1 = smoothstep(0.02, 0.0, abs(vUv.x - 0.28)) *
                       smoothstep(0.0, 0.04, fract(vUv.y * 0.8 - uTime * 0.9)) *
                       (1.0 - smoothstep(0.04, 0.12, fract(vUv.y * 0.8 - uTime * 0.9)));
        float trail2 = smoothstep(0.02, 0.0, abs(vUv.x - 0.72)) *
                       smoothstep(0.0, 0.04, fract(vUv.y * 0.6 - uTime * 1.3 + 0.5)) *
                       (1.0 - smoothstep(0.04, 0.12, fract(vUv.y * 0.6 - uTime * 1.3 + 0.5)));
        float trail3 = smoothstep(0.015, 0.0, abs(vUv.x - 0.5)) *
                       smoothstep(0.0, 0.03, fract(vUv.y * 1.1 - uTime * 0.7 + 0.3)) *
                       (1.0 - smoothstep(0.03, 0.09, fract(vUv.y * 1.1 - uTime * 0.7 + 0.3)));

        vec3 roadCol = road.rgb * vec3(0.25, 0.22, 0.28);
        roadCol += laneLine * vec3(0.8, 0.75, 0.4) * 0.6;
        roadCol += (edgeL + edgeR) * vec3(0.0, 0.7, 1.0) * 0.9;
        roadCol += trail1 * vec3(1.0, 0.85, 0.2) * 1.4;
        roadCol += trail2 * vec3(0.3, 0.7, 1.0) * 1.4;
        roadCol += trail3 * vec3(1.0, 0.2, 0.5) * 1.2;

        // Perspective fade — darker far end
        float depthFade = 1.0 - vUv.y * 0.5;
        roadCol *= depthFade;

        gl_FragColor = vec4(roadCol, 1.0);
      }
    `,
    uniforms: {
      uTime: { value: 0 },
      uRoadTex: { value: roadTex },
    },
  }), [roadTex])

  // Side buildings / environment
  const sideMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#050510',
    emissive: new THREE.Color(0.02, 0.02, 0.08),
    emissiveIntensity: 0.4,
    metalness: 0.9,
    roughness: 0.2,
  }), [])

  const buildings = useMemo(() =>
    Array.from({ length: 20 }, (_, i) => ({
      side: i % 2 === 0 ? -1 : 1,
      z: -i * 2.2,
      height: 3 + Math.random() * 8,
      color: [
        new THREE.Color(0, 0.6, 1),
        new THREE.Color(0.6, 0, 1),
        new THREE.Color(0, 1, 0.6),
      ][Math.floor(Math.random() * 3)],
    })), [])

  useFrame((_, delta) => {
    timeRef.current += delta
    roadMat.uniforms.uTime.value = timeRef.current
  })

  if (!visible) return null

  return (
    <group ref={groupRef} position={[0, -3, -12]}>

      {/* Main road — wide, stretching into distance */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -10]}>
        <planeGeometry args={[8, 45, 2, 64]} />
        <primitive object={roadMat} attach="material" />
      </mesh>

      {/* Road shoulder — dark pavement */}
      {[-1, 1].map((side) => (
        <mesh key={side} rotation={[-Math.PI / 2, 0, 0]} position={[side * 7, -0.01, -10]}>
          <planeGeometry args={[6, 45]} />
          <meshStandardMaterial color="#030308" metalness={0.7} roughness={0.4} />
        </mesh>
      ))}

      {/* Side buildings */}
      {buildings.map((b, i) => (
        <group key={i} position={[b.side * 8, b.height / 2 - 0.5, b.z]}>
          <mesh castShadow scale={[1.8, b.height, 1.8]}>
            <boxGeometry />
            <primitive object={sideMat.clone()} attach="material" />
          </mesh>
          {/* Neon strip */}
          <mesh position={[b.side * -0.9, 0, 0]} scale={[0.05, b.height * 0.8, 0.05]}>
            <boxGeometry />
            <meshStandardMaterial
              color="#000"
              emissive={b.color}
              emissiveIntensity={1.8}
            />
          </mesh>
          <pointLight position={[b.side * -1.2, b.height * 0.3, 0]} color={b.color} intensity={0.5} distance={8} />
        </group>
      ))}

      {/* Fog at horizon */}
      <mesh position={[0, 2, -32]}>
        <planeGeometry args={[40, 12]} />
        <meshBasicMaterial color="#000510" transparent opacity={0.85} depthWrite={false} />
      </mesh>

      {/* Overhead light arcs */}
      {Array.from({ length: 8 }, (_, i) => (
        <group key={i} position={[0, 4, -i * 5.5]}>
          <mesh scale={[8.5, 0.04, 0.04]}>
            <boxGeometry />
            <meshStandardMaterial color="#000" emissive={new THREE.Color(0, 0.5, 1)} emissiveIntensity={1.2} />
          </mesh>
          <pointLight position={[0, -0.5, 0]} color="#003366" intensity={0.8} distance={10} />
        </group>
      ))}

      {/* Ground fog */}
      <fog attach="fog" args={['#000510', 20, 60]} />

      <ambientLight color="#000510" intensity={0.6} />
      <pointLight position={[0, 8, 0]} color="#001133" intensity={2} distance={35} />
    </group>
  )
}
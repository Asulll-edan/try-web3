'use client'

import { useRef, useMemo } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import * as THREE from 'three'
import { TextureLoader } from 'three'
import { Float } from '@react-three/drei'

const METEOR_COUNT = 28

interface MeteorData {
  pos: [number, number, number]
  rot: [number, number, number]
  scale: number
  speed: number
  orbitRadius: number
  orbitSpeed: number
  orbitOffset: number
  type: number
}

export default function WorldAbstract({ visible }: { visible: boolean }) {
  const groupRef = useRef<THREE.Group>(null)
  const timeRef = useRef(0)
  const meteoriteTexture = useLoader(TextureLoader, '/textures/meteorite.jpg')

  const fireMat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: `
      varying vec3 vPosition;
      varying vec3 vNormal;
      varying vec2 vUv;
      void main() {
        vPosition = position;
        vNormal = normalize(normalMatrix * normal);
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform sampler2D uTex;
      varying vec3 vPosition;
      varying vec3 vNormal;
      varying vec2 vUv;

      float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float noise(vec2 p){
        vec2 i=floor(p); vec2 f=fract(p);
        f=f*f*(3.0-2.0*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
      }

      void main() {
        // Base rock texture
        vec4 rockTex = texture2D(uTex, vUv);

        // Fire/lava in cracks — based on texture darkness
        float crackIntensity = 1.0 - rockTex.r * 0.8 - rockTex.g * 0.1;
        crackIntensity = pow(max(crackIntensity, 0.0), 1.8);

        // Animated fire noise
        float fireNoise = noise(vUv * 6.0 + vec2(0.0, uTime * 0.4));
        float fireNoise2 = noise(vUv * 12.0 - vec2(uTime * 0.2, uTime * 0.3)) * 0.5;
        float fire = (fireNoise + fireNoise2) * crackIntensity;

        // Fire color gradient — white core → orange → red → dark
        vec3 fireCore   = vec3(1.0,  0.95, 0.7);
        vec3 fireOrange = vec3(1.0,  0.45, 0.05);
        vec3 fireRed    = vec3(0.8,  0.1,  0.0);
        vec3 fireDark   = vec3(0.15, 0.02, 0.0);

        vec3 fireColor = mix(fireDark, fireRed, smoothstep(0.0, 0.3, fire));
        fireColor = mix(fireColor, fireOrange, smoothstep(0.3, 0.6, fire));
        fireColor = mix(fireColor, fireCore, smoothstep(0.6, 1.0, fire));

        // Combine rock + fire
        vec3 finalColor = mix(rockTex.rgb * vec3(0.4, 0.35, 0.3), fireColor, fire * 0.85);

        // Fresnel rim glow — hot edge
        vec3 viewDir = normalize(cameraPosition - vPosition);
        float fresnel = pow(1.0 - max(dot(viewDir, vNormal), 0.0), 2.5);
        finalColor += vec3(1.0, 0.3, 0.0) * fresnel * 0.4 * (0.8 + sin(uTime * 2.0) * 0.2);

        // Emissive pulse
        float pulse = 0.5 + sin(uTime * 1.5 + vPosition.x * 2.0) * 0.5;
        finalColor += fireColor * crackIntensity * 0.3 * pulse;

        gl_FragColor = vec4(finalColor, 1.0);
      }
    `,
    uniforms: {
      uTime: { value: 0 },
      uTex: { value: meteoriteTexture },
    },
  }), [meteoriteTexture])

  const meteors = useMemo<MeteorData[]>(() => {
    return Array.from({ length: METEOR_COUNT }, (_, i) => ({
      pos: [
        (Math.random() - 0.5) * 22,
        (Math.random() - 0.5) * 14,
        (Math.random() - 0.5) * 12,
      ] as [number, number, number],
      rot: [
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
      ] as [number, number, number],
      scale: 0.3 + Math.random() * 1.4,
      speed: 0.2 + Math.random() * 0.6,
      orbitRadius: 2 + Math.random() * 8,
      orbitSpeed: (Math.random() - 0.5) * 0.3,
      orbitOffset: Math.random() * Math.PI * 2,
      type: Math.floor(Math.random() * 3),
    }))
  }, [])

  useFrame((_, delta) => {
    timeRef.current += delta
    fireMat.uniforms.uTime.value = timeRef.current
    if (groupRef.current) {
      groupRef.current.children.forEach((child, i) => {
        if (i < METEOR_COUNT) {
          const m = meteors[i]
          child.rotation.x += delta * m.speed * 0.4
          child.rotation.y += delta * m.speed * 0.3
          // Gentle drift
          child.position.x = m.pos[0] + Math.sin(timeRef.current * m.orbitSpeed + m.orbitOffset) * 1.2
          child.position.y = m.pos[1] + Math.cos(timeRef.current * m.orbitSpeed * 0.7 + m.orbitOffset) * 0.8
        }
      })
    }
  })

  if (!visible) return null

  return (
    <group position={[0, 0, -30]}>
      {/* Ambient fire glow in scene */}
      <pointLight position={[0, 0, 0]} color="#ff4400" intensity={3} distance={30} />
      <pointLight position={[-6, 3, 4]} color="#ff6600" intensity={2} distance={20} />
      <pointLight position={[6, -3, 2]} color="#ff2200" intensity={1.5} distance={18} />
      <pointLight position={[0, 0, 8]} color="#ff8800" intensity={1} distance={15} />
      <ambientLight color="#0a0300" intensity={0.5} />

      {/* Meteor field */}
      <group ref={groupRef}>
        {meteors.map((m, i) => (
          <mesh
            key={i}
            position={m.pos}
            rotation={m.rot}
            scale={m.scale}
            castShadow
          >
            {m.type === 0 && <dodecahedronGeometry args={[1, 1]} />}
            {m.type === 1 && <icosahedronGeometry args={[1, 1]} />}
            {m.type === 2 && <octahedronGeometry args={[1, 1]} />}
            <primitive object={fireMat.clone()} attach="material" />
          </mesh>
        ))}
      </group>

      {/* Large hero meteor in center */}
      <Float speed={0.6} rotationIntensity={0.8} floatIntensity={0.5}>
        <mesh position={[0, 0, 2]} scale={2.8} castShadow>
          <icosahedronGeometry args={[1, 2]} />
          <primitive object={fireMat} attach="material" />
        </mesh>
      </Float>

      {/* Floating fire particles */}
      <FireParticles />

      {/* Subtle background fog */}
      <mesh position={[0, 0, -8]}>
        <planeGeometry args={[60, 40]} />
        <meshBasicMaterial color="#0a0200" transparent opacity={0.6} depthWrite={false} />
      </mesh>
    </group>
  )
}

function FireParticles() {
  const ref = useRef<THREE.Points>(null)
  const COUNT = 600

  const { positions, colors } = useMemo(() => {
    const positions = new Float32Array(COUNT * 3)
    const colors = new Float32Array(COUNT * 3)
    for (let i = 0; i < COUNT; i++) {
      const i3 = i * 3
      positions[i3]     = (Math.random() - 0.5) * 28
      positions[i3 + 1] = (Math.random() - 0.5) * 18
      positions[i3 + 2] = (Math.random() - 0.5) * 14
      // Fire colors
      const t = Math.random()
      colors[i3]     = 1.0
      colors[i3 + 1] = t * 0.5
      colors[i3 + 2] = 0.0
    }
    return { positions, colors }
  }, [])

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.02
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" array={positions} count={COUNT} itemSize={3} />
        <bufferAttribute attach="attributes-color" array={colors} count={COUNT} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={0.06}
        vertexColors
        transparent
        opacity={0.7}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  )
}
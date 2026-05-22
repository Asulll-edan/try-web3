'use client'


import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useControls } from 'leva'

const PARTICLE_COUNT = 18_000

export default function ParticleField() {
  const meshRef = useRef<THREE.Points>(null)

  const { particleSize, particleOpacity, spread } = useControls('Particles', {
    particleSize: { value: 0.012, min: 0.003, max: 0.08, step: 0.001 },
    particleOpacity: { value: 0.5, min: 0, max: 1, step: 0.05 },
    spread: { value: 220, min: 80, max: 500, step: 10 },
  })

  const { positions, colors, sizes } = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3)
    const colors = new Float32Array(PARTICLE_COUNT * 3)
    const sizes = new Float32Array(PARTICLE_COUNT)

    const colorOptions = [
      new THREE.Color(0xffd4a0), // warm gold
      new THREE.Color(0xffe0c0), // warm white
      new THREE.Color(0xffffff), // white
      new THREE.Color(0xffcc88), // amber
      new THREE.Color(0xffeedd), // pale warm
    ]

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3

      // Spherical distribution with galaxy-arm bias
      const radius = Math.pow(Math.random(), 0.5) * spread
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)

      // Add arm spiral
      const arm = Math.floor(Math.random() * 3)
      const armOffset = (arm / 3) * Math.PI * 2
      const armTheta = theta + armOffset + radius * 0.015

      positions[i3] = radius * Math.sin(phi) * Math.cos(armTheta)
      positions[i3 + 1] = (radius * Math.cos(phi) * 0.12) + (Math.random() - 0.5) * 8
      positions[i3 + 2] = radius * Math.sin(phi) * Math.sin(armTheta)

      const col = colorOptions[Math.floor(Math.random() * colorOptions.length)]
      const brightness = 0.4 + Math.random() * 0.6
      colors[i3] = col.r * brightness
      colors[i3 + 1] = col.g * brightness
      colors[i3 + 2] = col.b * brightness

      sizes[i] = Math.random() * 1.5 + 0.3
    }

    return { positions, colors, sizes }
  }, [spread])

  const shaderMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: `
          attribute float size;
          attribute vec3 aColor;
          varying vec3 vColor;
          uniform float uTime;
          uniform float uBaseSize;
          void main() {
            vColor = aColor;
            vec3 pos = position;
            pos.y += sin(pos.x * 0.01 + uTime * 0.3) * 0.8;
            pos.x += cos(pos.z * 0.01 + uTime * 0.2) * 0.6;
            vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
            gl_PointSize = size * uBaseSize * (300.0 / -mvPos.z);
            gl_Position = projectionMatrix * mvPos;
          }
        `,
        fragmentShader: `
          varying vec3 vColor;
          uniform float uOpacity;
          void main() {
            float d = distance(gl_PointCoord, vec2(0.5));
            if (d > 0.5) discard;
            float a = smoothstep(0.5, 0.1, d);
            gl_FragColor = vec4(vColor, a * uOpacity);
          }
        `,
        uniforms: {
          uTime: { value: 0 },
          uBaseSize: { value: particleSize * 100 },
          uOpacity: { value: particleOpacity },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        vertexColors: true,
      }),
    [], // eslint-disable-line react-hooks/exhaustive-deps
  )

  useFrame((_, delta) => {
    shaderMaterial.uniforms.uTime.value += delta
    shaderMaterial.uniforms.uBaseSize.value = particleSize * 100
    shaderMaterial.uniforms.uOpacity.value = particleOpacity
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.008
    }
  })

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          array={positions}
          count={PARTICLE_COUNT}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aColor"
          array={colors}
          count={PARTICLE_COUNT}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-size"
          array={sizes}
          count={PARTICLE_COUNT}
          itemSize={1}
        />
      </bufferGeometry>
      <primitive object={shaderMaterial} attach="material" />
    </points>
  )
}
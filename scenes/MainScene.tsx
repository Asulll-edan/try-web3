'use client'

import { useRef, useState, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { Stars, AdaptiveDpr, Environment } from '@react-three/drei'
import dynamic from 'next/dynamic'
import { ScrollTrigger } from '@/lib/gsap'
import { getWorldIndexFromProgress } from '@/lib/cameraPath'

const Planet = dynamic(() => import('@/components/3d/Planet'), { ssr: false })
const ParticleField = dynamic(() => import('@/components/3d/ParticleField'), { ssr: false })
const WorldManager = dynamic(() => import('@/scenes/WorldManager'), { ssr: false })
const CameraRig = dynamic(() => import('@/scenes/CameraRig'), { ssr: false })
const Effects = dynamic(() => import('@/components/postprocessing/Effects'), { ssr: false })
const HeroSection = dynamic(() => import('@/components/sections/HeroSection'), { ssr: false })
const FloatingCards = dynamic(() => import('@/components/sections/FloatingCards'), { ssr: false })
const Nav = dynamic(() => import('@/components/ui/Nav'), { ssr: false })
const AudioButton = dynamic(() => import('@/components/ui/AudioButton'), { ssr: false })

function SceneContent({
  scrollProgress,
  worldIndex,
}: {
  scrollProgress: number
  worldIndex: number
}) {
  return (
    <>
      <fog attach="fog" args={['#000005', 40, 220]} />
      <ambientLight intensity={0.03} />

      {/* HDR environment — night sky */}
      <Environment
        files="/assets/qwantani_night_puresky_2k.hdr"
        background
        backgroundBlurriness={0.04}
        backgroundIntensity={0.6}
        environmentIntensity={0.4}
      />

      <AdaptiveDpr pixelated />
      <CameraRig scrollProgress={scrollProgress} />
      <Planet />
      <ParticleField />

      {/* Extra stars layer on top of HDR */}
      <Stars
        radius={180}
        depth={60}
        count={4000}
        factor={2.5}
        saturation={0.2}
        fade
        speed={0.2}
      />

      <WorldManager worldIndex={worldIndex} />
      <Effects worldIndex={worldIndex} scrollProgress={scrollProgress} />
    </>
  )
}

export default function MainScene() {
  const [scrollProgress, setScrollProgress] = useState(0)
  const [worldIndex, setWorldIndex] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => {
      ScrollTrigger.create({
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1.2,
        onUpdate: (self) => {
          setScrollProgress(self.progress)
          setWorldIndex(getWorldIndexFromProgress(self.progress))
        },
      })
      ScrollTrigger.refresh()
    }, 300)

    return () => clearTimeout(timer)
  }, [])

  return (
    <>
      {/* Fixed 3D canvas */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 0 }}>
        <Canvas
          dpr={[0.5, 2]}
          camera={{ fov: 55, near: 0.1, far: 1000, position: [0, 0, 18] }}
          gl={{
            antialias: true,
            toneMapping: 4,
            toneMappingExposure: 0.9,
          }}
          shadows
        >
          <SceneContent scrollProgress={scrollProgress} worldIndex={worldIndex} />
        </Canvas>
      </div>

      {/* Fixed UI overlay */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 10, pointerEvents: 'none' }}>
        <Nav worldIndex={worldIndex} />
        <HeroSection visible={worldIndex === 0} />
        <FloatingCards worldIndex={worldIndex} scrollProgress={scrollProgress} />
        <AudioButton />

        {/* Scanlines */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.025) 2px, rgba(0,0,0,0.025) 4px)',
            pointerEvents: 'none',
            opacity: 0.35,
            zIndex: 50,
          }}
        />

        {/* Vignette */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.55) 100%)',
            pointerEvents: 'none',
            zIndex: 49,
          }}
        />

        {worldIndex === 0 && (
          <div
            style={{
              position: 'absolute',
              bottom: '40px',
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '12px',
              pointerEvents: 'none',
            }}
          >
            <span
              style={{
                fontFamily: 'var(--font-orbitron)',
                fontSize: '9px',
                letterSpacing: '0.3em',
                color: 'rgba(255,255,255,0.25)',
                textTransform: 'uppercase',
              }}
            >
              Scroll to Explore
            </span>
            <div
              style={{
                width: '1px',
                height: '40px',
                background: 'linear-gradient(to bottom, rgba(180,150,120,0.6), transparent)',
                animation: 'pulseDown 2s ease-in-out infinite',
              }}
            />
          </div>
        )}
      </div>

      <style>{`
        @keyframes pulseDown {
          0%,100% { opacity:0.3; transform:scaleY(0.8); }
          50% { opacity:1; transform:scaleY(1); }
        }
      `}</style>
    </>
  )
}
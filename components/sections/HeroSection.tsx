'use client'

import { useEffect, useRef } from 'react'
import { gsap } from '@/lib/gsap'

export default function HeroSection({ visible }: { visible: boolean }) {
  const nameRef = useRef<HTMLDivElement>(null)
  const subtitleRef = useRef<HTMLDivElement>(null)
  const lineRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (visible) {
      const tl = gsap.timeline()
      tl.fromTo(
        nameRef.current,
        { opacity: 0, y: 40, filter: 'blur(12px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.4, ease: 'power3.out' },
      )
        .fromTo(
          lineRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.8, ease: 'power2.out' },
          '-=0.6',
        )
        .fromTo(
          subtitleRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 1, ease: 'power2.out' },
          '-=0.4',
        )
    } else {
      gsap.to([nameRef.current, subtitleRef.current], {
        opacity: 0,
        y: -20,
        duration: 0.6,
        ease: 'power2.in',
      })
    }
  }, [visible])

  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center"
      style={{ pointerEvents: 'none' }}
    >
      {/* Name */}
      <div ref={nameRef} style={{ opacity: 0, textAlign: 'center' }}>
        <h1
          style={{
            fontFamily: 'var(--font-orbitron)',
            fontSize: 'clamp(48px, 9vw, 110px)',
            fontWeight: 900,
            color: '#ffffff',
            letterSpacing: '0.15em',
            lineHeight: 1,
            textTransform: 'uppercase',
            textShadow:
              '0 0 40px rgba(0,200,255,0.3), 0 0 80px rgba(0,200,255,0.15)',
          }}
        >
          RAFI
        </h1>
      </div>

      {/* Accent line */}
      <div
        ref={lineRef}
        style={{
          width: '120px',
          height: '1px',
          background:
            'linear-gradient(90deg, transparent, rgba(0,200,255,0.8), rgba(150,0,255,0.8), transparent)',
          margin: '20px 0',
          transformOrigin: 'left',
          transform: 'scaleX(0)',
        }}
      />

      {/* Subtitle */}
      <div ref={subtitleRef} style={{ opacity: 0, textAlign: 'center' }}>
        <p
          style={{
            fontFamily: 'var(--font-dm-sans)',
            fontSize: 'clamp(12px, 1.4vw, 15px)',
            color: 'rgba(0,200,255,0.65)',
            letterSpacing: '0.4em',
            textTransform: 'uppercase',
            fontWeight: 300,
          }}
        >
          Creative Developer &nbsp;·&nbsp; Digital Craftsman
        </p>
      </div>
    </div>
  )
}
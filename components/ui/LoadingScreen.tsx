'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from '@/lib/gsap'

export default function LoadingScreen() {
  const containerRef = useRef<HTMLDivElement>(null)
  const fillRef = useRef<HTMLDivElement>(null)
  const percentRef = useRef<HTMLSpanElement>(null)
  const [done, setDone] = useState(false)

  useEffect(() => {
    const obj = { val: 0 }

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.to(containerRef.current, {
          opacity: 0,
          duration: 1.2,
          ease: 'power2.inOut',
          onComplete: () => setDone(true),
        })
      },
    })

    tl.to(obj, {
      val: 100,
      duration: 2.8,
      ease: 'power1.inOut',
      onUpdate: () => {
        const v = Math.round(obj.val)
        if (fillRef.current) fillRef.current.style.width = `${v}%`
        if (percentRef.current) percentRef.current.textContent = `${v}%`
      },
    })

    return () => { tl.kill() }
  }, [])

  if (done) return null

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#000005]"
      style={{ gap: '28px' }}
    >
      {/* Animated grid lines */}
      <div className="absolute inset-0 overflow-hidden opacity-10">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="absolute top-0 bottom-0 w-px bg-white/20"
            style={{ left: `${(i + 1) * 12.5}%` }}
          />
        ))}
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="absolute left-0 right-0 h-px bg-white/20"
            style={{ top: `${(i + 1) * 16.6}%` }}
          />
        ))}
      </div>

      {/* Logo */}
      <div
        className="relative"
        style={{
          fontFamily: 'var(--font-orbitron)',
          fontSize: 'clamp(32px, 6vw, 64px)',
          fontWeight: 900,
          color: '#fff',
          letterSpacing: '0.4em',
          textTransform: 'uppercase',
          animation: 'fadeIn 1s 0.3s both',
        }}
      >
        RAFI
        <span
          className="absolute -inset-2"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(0,200,255,0.15) 0%, transparent 70%)',
            filter: 'blur(8px)',
            zIndex: -1,
          }}
        />
      </div>

      <div
        style={{
          fontFamily: 'var(--font-dm-sans)',
          fontSize: '11px',
          letterSpacing: '0.3em',
          color: 'rgba(0,200,255,0.6)',
          textTransform: 'uppercase',
          animation: 'fadeIn 1s 0.6s both',
        }}
      >
        Initializing Universe
      </div>

      {/* Progress bar */}
      <div
        style={{
          width: '280px',
          animation: 'fadeIn 1s 0.9s both',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '1px',
            background: 'rgba(255,255,255,0.08)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div
            ref={fillRef}
            style={{
              height: '100%',
              width: '0%',
              background:
                'linear-gradient(90deg, transparent, rgba(0,200,255,0.9), rgba(150,0,255,0.9))',
              boxShadow: '0 0 10px rgba(0,200,255,0.6)',
              transition: 'none',
            }}
          />
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: '10px',
            fontFamily: 'var(--font-orbitron)',
            fontSize: '10px',
            color: 'rgba(255,255,255,0.25)',
            letterSpacing: '0.1em',
          }}
        >
          <span>LOADING</span>
          <span ref={percentRef} style={{ color: 'rgba(0,200,255,0.7)' }}>0%</span>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}
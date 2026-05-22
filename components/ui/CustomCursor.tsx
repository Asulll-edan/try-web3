'use client'

import { useEffect, useRef } from 'react'
import { gsap } from '@/lib/gsap'

export default function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ring = ringRef.current
    const dot = dotRef.current
    if (!ring || !dot) return

    const onMove = (e: MouseEvent) => {
      gsap.to(dot, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.05,
        ease: 'none',
      })
      gsap.to(ring, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.18,
        ease: 'power2.out',
      })
    }

    const onEnterLink = () => {
      gsap.to(ring, {
        scale: 2.2,
        borderColor: 'rgba(0,200,255,1)',
        duration: 0.3,
        ease: 'power2.out',
      })
    }

    const onLeaveLink = () => {
      gsap.to(ring, {
        scale: 1,
        borderColor: 'rgba(0,200,255,0.7)',
        duration: 0.3,
        ease: 'power2.out',
      })
    }

    window.addEventListener('mousemove', onMove)

    const links = document.querySelectorAll('a, button, [data-magnetic]')
    links.forEach((el) => {
      el.addEventListener('mouseenter', onEnterLink)
      el.addEventListener('mouseleave', onLeaveLink)
    })

    return () => {
      window.removeEventListener('mousemove', onMove)
      links.forEach((el) => {
        el.removeEventListener('mouseenter', onEnterLink)
        el.removeEventListener('mouseleave', onLeaveLink)
      })
    }
  }, [])

  return (
    <>
      <div
        ref={ringRef}
        style={{
          position: 'fixed',
          width: 24,
          height: 24,
          borderRadius: '50%',
          border: '1px solid rgba(0,200,255,0.7)',
          transform: 'translate(-50%, -50%)',
          mixBlendMode: 'screen',
          willChange: 'transform',
          pointerEvents: 'none',
          zIndex: 9999,
          top: 0,
          left: 0,
        }}
      />
      <div
        ref={dotRef}
        style={{
          position: 'fixed',
          width: 4,
          height: 4,
          borderRadius: '50%',
          background: 'rgba(0,200,255,1)',
          transform: 'translate(-50%, -50%)',
          mixBlendMode: 'screen',
          willChange: 'transform',
          pointerEvents: 'none',
          zIndex: 9999,
          top: 0,
          left: 0,
          boxShadow: '0 0 6px rgba(0,200,255,0.8)',
        }}
      />
    </>
  )
}
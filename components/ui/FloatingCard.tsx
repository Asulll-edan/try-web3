'use client'

import { useEffect, useRef } from 'react'
import { gsap } from '@/lib/gsap'

interface FloatingCardProps {
  children: React.ReactNode
  visible: boolean
  className?: string
style?: React.CSSProperties  // tambah ini
  delay?: number
}

export default function FloatingCard({
  children,
  visible,
  className = '',
  style,
  delay = 0,
}: FloatingCardProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (visible) {
      gsap.to(el, {
        opacity: 1,
        y: 0,
        scale: 1,
        filter: 'blur(0px)',
        duration: 1.0,
        delay,
        ease: 'power3.out',
      })
    } else {
      gsap.to(el, {
        opacity: 0,
        y: 24,
        scale: 0.96,
        filter: 'blur(6px)',
        duration: 0.6,
        ease: 'power2.in',
      })
    }
  }, [visible, delay])

  return (
    <div
      ref={ref}
      className={className}
      style={{
        background: 'rgba(255,255,255,0.03)',
        backdropFilter: 'blur(28px)',
        WebkitBackdropFilter: 'blur(28px)',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: '16px',
        padding: '28px 32px',
        opacity: 0,
        transform: 'translateY(24px) scale(0.96)',
        filter: 'blur(6px)',
        willChange: 'transform, opacity, filter',
        boxShadow:
          '0 8px 32px rgba(0,0,0,0.4), inset 0 0 0 1px rgba(255,255,255,0.04)',
          ...style,
      }}
    >
      {/* Corner accents */}
      <span
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '20px',
          height: '20px',
          borderTop: '1px solid rgba(0,200,255,0.4)',
          borderLeft: '1px solid rgba(0,200,255,0.4)',
          borderRadius: '16px 0 0 0',
        }}
      />
      <span
        style={{
          position: 'absolute',
          bottom: 0,
          right: 0,
          width: '20px',
          height: '20px',
          borderBottom: '1px solid rgba(150,0,255,0.4)',
          borderRight: '1px solid rgba(150,0,255,0.4)',
          borderRadius: '0 0 16px 0',
        }}
      />
      {children}
    </div>
  )
}
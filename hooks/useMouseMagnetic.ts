'use client'

import { useEffect, useRef } from 'react'
import { gsap } from '@/lib/gsap'

export function useMouseMagnetic(
  ref: React.RefObject<HTMLElement | null>,
  strength: number = 0.4,
) {
  useEffect(() => {
    const el = ref.current
    if (!el) return

    const handleMouseMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dx = e.clientX - cx
      const dy = e.clientY - cy
      const dist = Math.sqrt(dx * dx + dy * dy)
      const radius = Math.max(rect.width, rect.height) * 1.5

      if (dist < radius) {
        const pull = (1 - dist / radius) * strength
        gsap.to(el, {
          x: dx * pull,
          y: dy * pull,
          duration: 0.4,
          ease: 'power2.out',
        })
      }
    }

    const handleMouseLeave = () => {
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: 0.6,
        ease: 'elastic.out(1, 0.4)',
      })
    }

    window.addEventListener('mousemove', handleMouseMove)
    el.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      el.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [ref, strength])
}
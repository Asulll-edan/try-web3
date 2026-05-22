'use client'

import { useEffect, useRef } from 'react'
import { createLenis, getLenis } from '@/lib/lenis'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import type Lenis from 'lenis'

export function useLenisInit() {
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    const lenis = createLenis()

    lenis.on('scroll', ScrollTrigger.update)

    gsap.ticker.add((time: number) => {
      lenis.raf(time * 1000)
    })
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove((time: number) => {
        lenis.raf(time * 1000)
      })
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])
}

export function useLenis(): Lenis | null {
  return getLenis()
}
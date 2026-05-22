'use client'

import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { createCameraPath, getCameraLookAtPath, getWorldIndexFromProgress } from '@/lib/cameraPath'

interface ScrollCameraResult {
  scrollProgress: number
  worldIndex: number
  cameraPosition: THREE.Vector3
  cameraTarget: THREE.Vector3
}

export function useScrollCamera(
  containerRef: React.RefObject<HTMLElement | null>,
): ScrollCameraResult {
  const [scrollProgress, setScrollProgress] = useState(0)
  const [worldIndex, setWorldIndex] = useState(0)
  const posRef = useRef(new THREE.Vector3(0, 0, 18))
  const targetRef = useRef(new THREE.Vector3(0, 0, 0))
  const curveRef = useRef(createCameraPath())
  const lookCurveRef = useRef(getCameraLookAtPath())

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const trigger = ScrollTrigger.create({
      trigger: container,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1.5,
      onUpdate: (self) => {
        const p = self.progress
        setScrollProgress(p)
        setWorldIndex(getWorldIndexFromProgress(p))

        const pos = curveRef.current.getPointAt(Math.min(p, 0.999))
        const look = lookCurveRef.current.getPointAt(Math.min(p, 0.999))
        posRef.current.copy(pos)
        targetRef.current.copy(look)
      },
    })

    return () => {
      trigger.kill()
    }
  }, [containerRef])

  return {
    scrollProgress,
    worldIndex,
    cameraPosition: posRef.current,
    cameraTarget: targetRef.current,
  }
}
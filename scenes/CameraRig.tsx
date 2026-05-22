'use client'


import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { createCameraPath, getCameraLookAtPath } from '@/lib/cameraPath'

interface CameraRigProps {
  scrollProgress: number
}

const PATH = createCameraPath()
const LOOK_PATH = getCameraLookAtPath()

export default function CameraRig({ scrollProgress }: CameraRigProps) {
  const { camera } = useThree()
  const targetPos = useRef(new THREE.Vector3())
  const targetLook = useRef(new THREE.Vector3())
  const currentPos = useRef(new THREE.Vector3(0, 0, 18))
  const currentLook = useRef(new THREE.Vector3())

  useFrame((_, delta) => {
    const t = Math.min(scrollProgress, 0.999)

    // Get desired positions from path
    PATH.getPointAt(t, targetPos.current)
    LOOK_PATH.getPointAt(t, targetLook.current)

    // Smooth lerp (cinematic feel)
    const lerpSpeed = delta * 2.5
    currentPos.current.lerp(targetPos.current, lerpSpeed)
    currentLook.current.lerp(targetLook.current, lerpSpeed)

    camera.position.copy(currentPos.current)
    camera.lookAt(currentLook.current)
  })

  return null
}
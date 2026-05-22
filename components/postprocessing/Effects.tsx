'use client'

import { useMemo } from 'react'
import {
  EffectComposer,
  Bloom,
  DepthOfField,
  Vignette,
  Noise,
} from '@react-three/postprocessing'
import { BlendFunction, KernelSize } from 'postprocessing'
import { useControls } from 'leva'

interface EffectsProps {
  worldIndex: number
  scrollProgress: number
}

export default function Effects({ worldIndex, scrollProgress }: EffectsProps) {
  const { bloomIntensity, dofFocusDistance, dofFocalLength } = useControls('Postprocessing', {
    bloomIntensity: { value: 1.2, min: 0, max: 5, step: 0.1 },
    dofFocusDistance: { value: 0.01, min: 0, max: 1, step: 0.001 },
    dofFocalLength: { value: 0.02, min: 0.001, max: 0.1, step: 0.001 },
  })

  const bloomByWorld = [1.2, 1.4, 2.0, 2.6, 1.8, 2.8, 1.0]
  const currentBloom = bloomByWorld[worldIndex] ?? bloomIntensity

  return (
    <EffectComposer multisampling={0}>
      <Bloom
        intensity={currentBloom}
        luminanceThreshold={0.2}
        luminanceSmoothing={0.9}
        kernelSize={KernelSize.LARGE}
        blendFunction={BlendFunction.ADD}
      />
      <DepthOfField
        focusDistance={dofFocusDistance}
        focalLength={dofFocalLength}
        bokehScale={2.0}
      />
      <Noise opacity={0.022} blendFunction={BlendFunction.OVERLAY} />
      <Vignette eskil={false} offset={0.2} darkness={0.8} />
    </EffectComposer>
  )
}
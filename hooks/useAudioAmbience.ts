'use client'

import { useEffect, useRef, useState } from 'react'

interface AudioAmbienceResult {
  isPlaying: boolean
  toggle: () => void
  isReady: boolean
}

export function useAudioAmbience(src: string): AudioAmbienceResult {
  const audioCtxRef = useRef<AudioContext | null>(null)
  const sourceRef = useRef<AudioBufferSourceNode | null>(null)
  const gainRef = useRef<GainNode | null>(null)
  const bufferRef = useRef<AudioBuffer | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
        audioCtxRef.current = ctx

        const gain = ctx.createGain()
        gain.gain.value = 0.3
        gain.connect(ctx.destination)
        gainRef.current = gain

        const res = await fetch(src)
        const arrayBuf = await res.arrayBuffer()
        const audioBuf = await ctx.decodeAudioData(arrayBuf)
        bufferRef.current = audioBuf
        setIsReady(true)
      } catch {
        // audio not available, silent fail
      }
    }

    load()

    return () => {
      sourceRef.current?.stop()
      audioCtxRef.current?.close()
    }
  }, [src])

  const toggle = () => {
    const ctx = audioCtxRef.current
    const buf = bufferRef.current
    const gain = gainRef.current
    if (!ctx || !buf || !gain) return

    if (isPlaying) {
      gain.gain.setTargetAtTime(0, ctx.currentTime, 0.5)
      setTimeout(() => {
        sourceRef.current?.stop()
        setIsPlaying(false)
      }, 600)
    } else {
      if (ctx.state === 'suspended') ctx.resume()
      const src = ctx.createBufferSource()
      src.buffer = buf
      src.loop = true
      src.connect(gain)
      src.start()
      sourceRef.current = src
      gain.gain.setTargetAtTime(0.3, ctx.currentTime, 1)
      setIsPlaying(true)
    }
  }

  return { isPlaying, toggle, isReady }
}
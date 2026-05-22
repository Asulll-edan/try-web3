'use client'

import { useRef } from 'react'
import { useAudioAmbience } from '@/hooks/useAudioAmbience'
import { useMouseMagnetic } from '@/hooks/useMouseMagnetic'

export default function AudioButton() {
  const { isPlaying, toggle, isReady } = useAudioAmbience('/audio/ambience.mp3')
  const ref = useRef<HTMLButtonElement>(null)
  useMouseMagnetic(ref, 0.5)

  return (
    <button
      ref={ref}
      onClick={toggle}
      data-magnetic
      style={{
        position: 'fixed',
        bottom: '36px',
        right: '36px',
        width: '48px',
        height: '48px',
        borderRadius: '50%',
        border: '1px solid rgba(255,255,255,0.12)',
        background: 'rgba(0,0,0,0.3)',
        backdropFilter: 'blur(12px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'none',
        zIndex: 30,
        pointerEvents: 'all',
        transition: 'border-color 0.3s, box-shadow 0.3s',
        ...(isPlaying && {
          borderColor: 'rgba(0,200,255,0.4)',
          boxShadow: '0 0 16px rgba(0,200,255,0.15)',
        }),
      }}
      title={isPlaying ? 'Mute' : 'Sound On'}
    >
      {/* Waveform bars */}
      <div style={{ display: 'flex', gap: '2px', alignItems: 'center', height: '14px' }}>
        {[0.5, 1, 0.7, 1, 0.5].map((h, i) => (
          <div
            key={i}
            style={{
              width: '2px',
              height: `${h * 14}px`,
              background: isPlaying ? 'rgba(0,200,255,0.7)' : 'rgba(255,255,255,0.25)',
              borderRadius: '1px',
              animation: isPlaying ? `barPulse ${0.6 + i * 0.15}s ease-in-out infinite alternate` : 'none',
              transition: 'background 0.3s',
            }}
          />
        ))}
      </div>
      <style>{`
        @keyframes barPulse {
          from { transform: scaleY(0.5); }
          to   { transform: scaleY(1.2); }
        }
      `}</style>
    </button>
  )
}
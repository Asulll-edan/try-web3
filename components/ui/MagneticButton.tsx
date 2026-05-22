'use client'

import { useRef } from 'react'
import { useMouseMagnetic } from '@/hooks/useMouseMagnetic'

interface MagneticButtonProps {
  children: React.ReactNode
  onClick?: () => void
  className?: string
  variant?: 'primary' | 'ghost'
}

export default function MagneticButton({
  children,
  onClick,
  className = '',
  variant = 'ghost',
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null)
  useMouseMagnetic(ref, 0.5)

  const base = `
    relative inline-flex items-center justify-center
    px-8 py-3 rounded-full
    font-[family-name:var(--font-orbitron)] text-xs tracking-[0.2em] uppercase
    transition-all duration-300 cursor-none
    overflow-hidden
  `

  const styles = {
    primary: `
      bg-transparent
      border border-[rgba(0,200,255,0.4)]
      text-[rgba(0,200,255,0.9)]
      hover:border-[rgba(0,200,255,0.8)]
      hover:shadow-[0_0_24px_rgba(0,200,255,0.2)]
    `,
    ghost: `
      bg-transparent
      border border-[rgba(255,255,255,0.12)]
      text-[rgba(255,255,255,0.6)]
      hover:border-[rgba(255,255,255,0.3)]
      hover:text-white
    `,
  }

  return (
    <button
      ref={ref}
      onClick={onClick}
      className={`${base} ${styles[variant]} ${className}`}
      data-magnetic
    >
      <span className="relative z-10">{children}</span>
      {/* Hover fill effect */}
      <span
        className="absolute inset-0 -translate-x-full group-hover:translate-x-0 transition-transform duration-500"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(0,200,255,0.06), transparent)',
        }}
      />
    </button>
  )
}
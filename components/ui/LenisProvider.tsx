'use client'

import { useEffect } from 'react'
import { useLenisInit } from '@/hooks/useLenis'

export default function LenisProvider({ children }: { children: React.ReactNode }) {
  useLenisInit()
  return <>{children}</>
}
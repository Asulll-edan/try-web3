'use client'

import dynamic from 'next/dynamic'

const MainScene = dynamic(() => import('@/scenes/MainScene'), { ssr: false })
const LoadingScreen = dynamic(() => import('@/components/ui/LoadingScreen'), { ssr: false })
const CustomCursor = dynamic(() => import('@/components/ui/CustomCursor'), { ssr: false })

export default function Home() {
  return (
    <>
      {/* Scroll content — body needs this height to enable scrolling */}
      <div style={{ height: '700vh', position: 'relative', zIndex: 1 }} />

      {/* Fixed layers */}
      <LoadingScreen />
      <CustomCursor />
      <MainScene />
    </>
  )
}
'use client'

import dynamic from 'next/dynamic'

const WorldCyberCity = dynamic(() => import('@/components/3d/WorldCyberCity'), { ssr: false })
const WorldGalaxy = dynamic(() => import('@/components/3d/WorldGalaxy'), { ssr: false })
const WorldScifiLab = dynamic(() => import('@/components/3d/WorldScifiLab'), { ssr: false })
const WorldAbstract = dynamic(() => import('@/components/3d/WorldAbstract'), { ssr: false })

interface WorldManagerProps {
  worldIndex: number
}

export default function WorldManager({ worldIndex }: WorldManagerProps) {
  return (
    <>
      <WorldCyberCity visible={worldIndex === 2} />
      <WorldGalaxy visible={worldIndex === 3} />
      <WorldScifiLab visible={worldIndex === 4} />
      <WorldAbstract visible={worldIndex === 5} />
    </>
  )
}
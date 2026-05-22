import type { Metadata } from 'next'
import { Orbitron, DM_Sans } from 'next/font/google'
// @ts-ignore
import './globals.css'
import LenisProvider from '@/components/ui/LenisProvider'

const orbitron = Orbitron({
  subsets: ['latin'],
  weight: ['400', '700', '900'],
  variable: '--font-orbitron',
  display: 'swap',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  variable: '--font-dm-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Rafi — Creative Developer',
  description: 'Portfolio of Rafi — Immersive 3D web experiences and digital craftsmanship.',
  keywords: ['portfolio', 'creative developer', 'three.js', 'webgl', '3d'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${orbitron.variable} ${dmSans.variable}`}>
      <body>
        <LenisProvider>{children}</LenisProvider>
      </body>
    </html>
  )
}
import * as THREE from 'three'

export const WORLD_SECTIONS = [
  'hero',
  'about',
  'cyber-city',
  'galaxy',
  'scifi-lab',
  'abstract',
  'contact',
] as const

export type WorldSection = (typeof WORLD_SECTIONS)[number]

export function createCameraPath(): THREE.CatmullRomCurve3 {
  const points = [
    new THREE.Vector3(0, 0, 18),      // hero: far from planet
    new THREE.Vector3(2, 1, 12),      // approaching
    new THREE.Vector3(-1, 0.5, 7),    // about section
    new THREE.Vector3(0, 0, 3),       // entering planet
    new THREE.Vector3(0, -1, 0),      // inside planet
    new THREE.Vector3(-3, 2, -5),     // cyber city
    new THREE.Vector3(4, -1, -10),    // galaxy world
    new THREE.Vector3(0, 3, -16),     // sci-fi lab
    new THREE.Vector3(-2, 0, -22),    // abstract dimension
    new THREE.Vector3(0, 0, -28),     // contact
  ]

  const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.5)
  return curve
}

export function getCameraLookAtPath(): THREE.CatmullRomCurve3 {
  const targets = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0, -3),
    new THREE.Vector3(0, 0, -8),
    new THREE.Vector3(-3, 2, -12),
    new THREE.Vector3(4, -1, -18),
    new THREE.Vector3(0, 3, -24),
    new THREE.Vector3(-2, 0, -30),
    new THREE.Vector3(0, 0, -36),
  ]
  return new THREE.CatmullRomCurve3(targets, false, 'catmullrom', 0.5)
}

export function getWorldIndexFromProgress(progress: number): number {
  if (progress < 0.15) return 0  // hero
  if (progress < 0.28) return 1  // about
  if (progress < 0.42) return 2  // cyber city
  if (progress < 0.56) return 3  // galaxy
  if (progress < 0.70) return 4  // sci-fi lab
  if (progress < 0.85) return 5  // abstract
  return 6                        // contact
}
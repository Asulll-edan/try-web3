'use client'

interface NavProps {
  worldIndex: number
}

const WORLD_LABELS = [
  'Origin',
  'About',
  'Cyber City',
  'Galaxy',
  'Sci-Fi Lab',
  'Void',
  'Contact',
]

export default function Nav({ worldIndex }: NavProps) {
  return (
    <>
      <nav
        className="fixed top-0 left-0 w-full z-[30] flex items-center justify-between px-10 py-6"
        style={{ pointerEvents: 'none' }}
      >
        <span
          style={{
            fontFamily: 'var(--font-orbitron)',
            fontSize: '13px',
            letterSpacing: '0.3em',
            color: '#fff',
            fontWeight: 700,
            pointerEvents: 'all',
          }}
        >
          RAFI.DEV
        </span>

        <div
          style={{
            fontFamily: 'var(--font-orbitron)',
            fontSize: '9px',
            letterSpacing: '0.25em',
            color: 'rgba(0,200,255,0.6)',
            textTransform: 'uppercase',
            background: 'rgba(0,200,255,0.06)',
            border: '1px solid rgba(0,200,255,0.15)',
            padding: '6px 14px',
            borderRadius: '100px',
          }}
        >
          {WORLD_LABELS[worldIndex] ?? 'Origin'}
        </div>
      </nav>

      {/* Right side: world progress dots */}
      <div
        className="fixed right-8 top-1/2 -translate-y-1/2 z-[30]"
        style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
      >
        {WORLD_LABELS.map((label, i) => (
          <div
            key={i}
            title={label}
            style={{
              width: i === worldIndex ? '6px' : '3px',
              height: i === worldIndex ? '6px' : '3px',
              borderRadius: '50%',
              background:
                i === worldIndex
                  ? 'rgba(0,200,255,0.9)'
                  : i < worldIndex
                  ? 'rgba(255,255,255,0.25)'
                  : 'rgba(255,255,255,0.1)',
              boxShadow:
                i === worldIndex ? '0 0 8px rgba(0,200,255,0.6)' : 'none',
              transition: 'all 0.4s ease',
            }}
          />
        ))}
      </div>

      {/* Left side: progress line */}
      <div
        className="fixed left-0 top-0 w-[1px] h-full z-[30]"
        style={{ background: 'rgba(255,255,255,0.04)' }}
      />
    </>
  )
}
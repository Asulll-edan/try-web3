'use client'

import FloatingCard from '@/components/ui/FloatingCard'

interface FloatingCardsProps {
  worldIndex: number
  scrollProgress: number
}

const CARD_LABEL = {
  fontFamily: 'var(--font-orbitron)',
  fontSize: '9px',
  letterSpacing: '0.3em',
  color: 'rgba(0,200,255,0.5)',
  textTransform: 'uppercase' as const,
  marginBottom: '12px',
}

const CARD_TITLE = {
  fontFamily: 'var(--font-orbitron)',
  fontSize: 'clamp(17px, 2vw, 22px)',
  fontWeight: 700,
  color: '#fff',
  marginBottom: '10px',
  lineHeight: 1.2,
}

const CARD_BODY = {
  fontFamily: 'var(--font-dm-sans)',
  fontSize: '13px',
  color: 'rgba(255,255,255,0.45)',
  lineHeight: 1.75,
}

function Tag({ label, color = 'cyan' }: { label: string; color?: 'cyan' | 'purple' | 'green' }) {
  const colors = {
    cyan: { border: 'rgba(0,200,255,0.25)', text: 'rgba(0,200,255,0.7)' },
    purple: { border: 'rgba(150,0,255,0.3)', text: 'rgba(180,80,255,0.9)' },
    green: { border: 'rgba(0,255,150,0.25)', text: 'rgba(0,255,150,0.7)' },
  }
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '4px 12px',
        borderRadius: '100px',
        border: `1px solid ${colors[color].border}`,
        color: colors[color].text,
        fontSize: '10px',
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        margin: '3px',
        fontFamily: 'var(--font-orbitron)',
      }}
    >
      {label}
    </span>
  )
}

function SkillBar({ label, value }: { label: string; value: number }) {
  return (
    <div style={{ marginBottom: '10px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontFamily: 'var(--font-dm-sans)',
          fontSize: '11px',
          color: 'rgba(255,255,255,0.45)',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          marginBottom: '5px',
        }}
      >
        <span>{label}</span>
        <span style={{ color: 'rgba(0,200,255,0.6)' }}>{value}%</span>
      </div>
      <div
        style={{
          height: '1px',
          background: 'rgba(255,255,255,0.06)',
          borderRadius: '1px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${value}%`,
            background:
              'linear-gradient(90deg, rgba(0,200,255,0.6), rgba(150,0,255,0.6))',
            borderRadius: '1px',
          }}
        />
      </div>
    </div>
  )
}

export default function FloatingCards({ worldIndex, scrollProgress }: FloatingCardsProps) {
  const showAbout = worldIndex === 1
  const showCyber = worldIndex === 2
  const showGalaxy = worldIndex === 3
  const showLab = worldIndex === 4
  const showAbstractWorld = worldIndex === 5
  const showContact = worldIndex === 6

  return (
    <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 20 }}>

      {/* === ABOUT CARD (left) === */}
      <FloatingCard
        visible={showAbout}
        delay={0.1}
        className="absolute"
        style={{
          top: '50%',
          left: '4%',
          transform: 'translateY(-50%)',
          maxWidth: '340px',
          position: 'absolute',
          pointerEvents: showAbout ? 'all' : 'none',
        } as React.CSSProperties}
      >
        <div style={CARD_LABEL}>About</div>
        <div style={CARD_TITLE}>Rafi</div>
        <p style={CARD_BODY}>
          Creative developer building immersive web experiences at the intersection of design,
          code, and motion. Obsessed with pushing what's possible in the browser.
        </p>
        <div style={{ marginTop: '16px' }}>
          <Tag label="Web3" />
          <Tag label="Three.js" color="purple" />
          <Tag label="Creative Dev" color="green" />
        </div>
      </FloatingCard>

      {/* === BIO CARD (right, about world) === */}
      <FloatingCard
        visible={showAbout}
        delay={0.25}
        className="absolute"
        style={{
          top: '50%',
          right: '4%',
          transform: 'translateY(-50%)',
          maxWidth: '300px',
          position: 'absolute',
          pointerEvents: showAbout ? 'all' : 'none',
        } as React.CSSProperties}
      >
        <div style={CARD_LABEL}>Timeline</div>
        {[
          { year: '2024', event: 'Lead Developer at Studio X' },
          { year: '2023', event: 'WebGL Engineer · Creative Agency' },
          { year: '2022', event: 'Frontend Dev · Startup' },
          { year: '2021', event: 'Computer Science · University' },
        ].map((item) => (
          <div
            key={item.year}
            style={{
              display: 'flex',
              gap: '16px',
              alignItems: 'flex-start',
              marginBottom: '12px',
              borderBottom: '1px solid rgba(255,255,255,0.04)',
              paddingBottom: '12px',
            }}
          >
            <span
              style={{
                fontFamily: 'var(--font-orbitron)',
                fontSize: '10px',
                color: 'rgba(0,200,255,0.6)',
                letterSpacing: '0.1em',
                flexShrink: 0,
                paddingTop: '2px',
              }}
            >
              {item.year}
            </span>
            <span style={{ ...CARD_BODY, fontSize: '12px' }}>{item.event}</span>
          </div>
        ))}
      </FloatingCard>

      {/* === SKILLS CARD (cyber city, left) === */}
      <FloatingCard
        visible={showCyber}
        delay={0.1}
        className="absolute"
        style={{
          top: '50%',
          left: '4%',
          transform: 'translateY(-50%)',
          maxWidth: '320px',
          position: 'absolute',
          pointerEvents: showCyber ? 'all' : 'none',
        } as React.CSSProperties}
      >
        <div style={CARD_LABEL}>Skills</div>
        <div style={CARD_TITLE}>Tech Stack</div>
        <SkillBar label="Three.js / WebGL" value={95} />
        <SkillBar label="React / Next.js" value={90} />
        <SkillBar label="GSAP / Motion" value={88} />
        <SkillBar label="TypeScript" value={85} />
        <SkillBar label="GLSL Shaders" value={78} />
        <SkillBar label="Node.js / API" value={75} />
      </FloatingCard>

      {/* === ACHIEVEMENTS (cyber city, right) === */}
      <FloatingCard
        visible={showCyber}
        delay={0.25}
        className="absolute"
        style={{
          top: '50%',
          right: '4%',
          transform: 'translateY(-50%)',
          maxWidth: '300px',
          position: 'absolute',
          pointerEvents: showCyber ? 'all' : 'none',
        } as React.CSSProperties}
      >
        <div style={CARD_LABEL}>Achievements</div>
        {[
          { icon: '⬡', title: 'Awwwards SOTD', desc: '3× Site of the Day recognition' },
          { icon: '◈', title: 'FWA', desc: 'Favourite Website Award 2024' },
          { icon: '◇', title: '50+ Projects', desc: 'Shipped across 12 countries' },
          { icon: '△', title: 'Open Source', desc: '2.4k GitHub stars' },
        ].map((a, i) => (
          <div
            key={i}
            style={{ display: 'flex', gap: '12px', marginBottom: '12px', alignItems: 'flex-start' }}
          >
            <span style={{ fontSize: '14px', color: 'rgba(0,200,255,0.5)', flexShrink: 0 }}>
              {a.icon}
            </span>
            <div>
              <div
                style={{
                  fontFamily: 'var(--font-orbitron)',
                  fontSize: '11px',
                  color: 'rgba(255,255,255,0.75)',
                  marginBottom: '2px',
                }}
              >
                {a.title}
              </div>
              <div style={{ ...CARD_BODY, fontSize: '11px' }}>{a.desc}</div>
            </div>
          </div>
        ))}
      </FloatingCard>

      {/* === PROJECTS (galaxy world, bottom-left) === */}
      <FloatingCard
        visible={showGalaxy}
        delay={0.1}
        className="absolute"
        style={{
          bottom: '8%',
          left: '4%',
          maxWidth: '360px',
          position: 'absolute',
          pointerEvents: showGalaxy ? 'all' : 'none',
        } as React.CSSProperties}
      >
        <div style={CARD_LABEL}>Projects</div>
        {[
          {
            title: 'Cosmos Explorer',
            desc: 'Interactive WebGL universe with procedural planets',
            tags: ['Three.js', 'GLSL'],
          },
          {
            title: 'Neon Grid OS',
            desc: 'Cyberpunk-themed OS interface in the browser',
            tags: ['React', 'CSS'],
          },
          {
            title: 'Quantum Particles',
            desc: '500k particle physics simulation with GPU compute',
            tags: ['WebGPU', 'WGSL'],
          },
        ].map((p, i) => (
          <div
            key={i}
            style={{
              paddingBottom: '14px',
              marginBottom: '14px',
              borderBottom: i < 2 ? '1px solid rgba(255,255,255,0.04)' : 'none',
            }}
          >
            <div
              style={{
                fontFamily: 'var(--font-orbitron)',
                fontSize: '12px',
                color: '#fff',
                marginBottom: '4px',
              }}
            >
              {p.title}
            </div>
            <p style={{ ...CARD_BODY, fontSize: '12px', marginBottom: '8px' }}>{p.desc}</p>
            <div>
              {p.tags.map((t) => (
                <Tag key={t} label={t} />
              ))}
            </div>
          </div>
        ))}
      </FloatingCard>

      {/* === QUOTE (galaxy, right) === */}
      <FloatingCard
        visible={showGalaxy}
        delay={0.3}
        className="absolute"
        style={{
          top: '30%',
          right: '4%',
          maxWidth: '280px',
          position: 'absolute',
          pointerEvents: showGalaxy ? 'all' : 'none',
        } as React.CSSProperties}
      >
        <div style={CARD_LABEL}>Manifesto</div>
        <blockquote
          style={{
            fontFamily: 'var(--font-dm-sans)',
            fontSize: '15px',
            color: 'rgba(255,255,255,0.7)',
            lineHeight: 1.8,
            fontWeight: 300,
            fontStyle: 'italic',
            borderLeft: '2px solid rgba(0,200,255,0.3)',
            paddingLeft: '16px',
          }}
        >
          "The best interfaces feel inevitable — as if they could not have been built any other way."
        </blockquote>
      </FloatingCard>

      {/* === LAB / EXPERIENCE card === */}
      <FloatingCard
        visible={showLab}
        delay={0.1}
        className="absolute"
        style={{
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          maxWidth: '380px',
          position: 'absolute',
          pointerEvents: showLab ? 'all' : 'none',
          textAlign: 'center',
        } as React.CSSProperties}
      >
        <div style={CARD_LABEL}>Experience</div>
        <div style={CARD_TITLE}>What Rafi Builds</div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '12px',
            marginTop: '8px',
          }}
        >
          {[
            { n: '50+', label: 'Shipped Projects' },
            { n: '3×', label: 'Awwwards SOTD' },
            { n: '4yr', label: 'Experience' },
            { n: '12', label: 'Countries' },
          ].map((stat) => (
            <div
              key={stat.label}
              style={{
                background: 'rgba(0,200,255,0.04)',
                border: '1px solid rgba(0,200,255,0.1)',
                borderRadius: '8px',
                padding: '12px',
              }}
            >
              <div
                style={{
                  fontFamily: 'var(--font-orbitron)',
                  fontSize: '22px',
                  fontWeight: 700,
                  color: '#fff',
                  textShadow: '0 0 20px rgba(0,200,255,0.4)',
                }}
              >
                {stat.n}
              </div>
              <div style={{ ...CARD_BODY, fontSize: '10px', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </FloatingCard>

      {/* === CONTACT CARD === */}
      <FloatingCard
        visible={showContact}
        delay={0.1}
        className="absolute"
        style={{
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          maxWidth: '400px',
          width: '90%',
          position: 'absolute',
          pointerEvents: showContact ? 'all' : 'none',
          textAlign: 'center',
        } as React.CSSProperties}
      >
        <div style={CARD_LABEL}>Contact</div>
        <div style={CARD_TITLE}>Let's Build Something</div>
        <p style={{ ...CARD_BODY, marginBottom: '24px' }}>
          Open for freelance projects, collaborations, and creative experiments.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {[
            { icon: '✦', label: 'rafi@dev.id', href: 'mailto:rafi@dev.id' },
            { icon: '◈', label: 'github.com/rafi', href: 'https://github.com' },
            { icon: '△', label: '@rafi.dev', href: '#' },
          ].map((link) => (
            <a
              key={link.label}
              href={link.href}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: '8px',
                color: 'rgba(255,255,255,0.6)',
                fontFamily: 'var(--font-dm-sans)',
                fontSize: '13px',
                textDecoration: 'none',
                transition: 'all 0.3s',
                cursor: 'none',
                pointerEvents: 'all',
              }}
            >
              <span style={{ color: 'rgba(0,200,255,0.5)', fontSize: '14px' }}>{link.icon}</span>
              {link.label}
            </a>
          ))}
        </div>
      </FloatingCard>
    </div>
  )
}
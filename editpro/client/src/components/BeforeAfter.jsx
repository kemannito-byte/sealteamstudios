import { useState, useRef } from 'react'

export default function BeforeAfter({ before, after, beforeLabel = 'Before', afterLabel = 'After', height = 480 }) {
  const [pos, setPos] = useState(50)
  const [dragging, setDragging] = useState(false)
  const ref = useRef(null)

  const move = (e) => {
    if (!dragging) return
    const rect = ref.current.getBoundingClientRect()
    const x = e.touches ? e.touches[0].clientX : e.clientX
    setPos(Math.max(3, Math.min(97, ((x - rect.left) / rect.width) * 100)))
  }

  return (
    <div
      ref={ref}
      onMouseMove={move} onMouseUp={() => setDragging(false)} onMouseLeave={() => setDragging(false)}
      onTouchMove={move} onTouchEnd={() => setDragging(false)}
      style={{ position: 'relative', width: '100%', height, overflow: 'hidden', borderRadius: 12, cursor: 'ew-resize', userSelect: 'none', background: '#1a1814' }}
    >
      {/* Before panel */}
      <div style={{ position: 'absolute', inset: 0 }}>
        {before ? <img src={before} alt="Before" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <DemoPanel type="before" />}
        <div style={{ position: 'absolute', bottom: 16, left: 16, background: 'rgba(26,24,20,0.75)', color: '#fff', fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', padding: '4px 12px', borderRadius: 20 }}>{beforeLabel}</div>
      </div>

      {/* After panel (clipped) */}
      <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        {after ? <img src={after} alt="After" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <DemoPanel type="after" />}
        <div style={{ position: 'absolute', bottom: 16, right: 16, background: 'rgba(184,151,90,0.85)', color: '#fff', fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', padding: '4px 12px', borderRadius: 20 }}>{afterLabel}</div>
      </div>

      {/* Divider line */}
      <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${pos}%`, width: 2, background: 'var(--gold)', transform: 'translateX(-50%)' }}>
        {/* Handle */}
        <div
          onMouseDown={() => setDragging(true)}
          onTouchStart={() => setDragging(true)}
          style={{
            position: 'absolute', top: '50%', left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 44, height: 44, borderRadius: '50%',
            background: 'var(--gold)', boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontSize: 16, fontWeight: 300, cursor: 'ew-resize',
            zIndex: 10,
          }}
        >◁▷</div>
      </div>
    </div>
  )
}

function DemoPanel({ type }) {
  const bg = type === 'before'
    ? 'linear-gradient(135deg, #2c2416 0%, #1a1208 100%)'
    : 'linear-gradient(135deg, #1a2535 0%, #0d1a28 100%)'

  return (
    <div style={{ width: '100%', height: '100%', background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
      <div style={{
        width: 280, height: 180,
        background: type === 'before' ? 'rgba(255,255,255,0.04)' : 'rgba(184,151,90,0.12)',
        borderRadius: 8,
        border: type === 'after' ? '1px solid rgba(184,151,90,0.2)' : '1px solid rgba(255,255,255,0.06)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{ width: '70%', height: '60%', background: type === 'before' ? 'rgba(100,80,50,0.2)' : 'rgba(184,151,90,0.2)', borderRadius: 4 }} />
      </div>
      <p style={{ fontSize: 13, color: type === 'before' ? 'rgba(255,255,255,0.2)' : 'rgba(184,151,90,0.5)', fontStyle: 'italic', fontFamily: 'var(--font-display)' }}>
        {type === 'before' ? 'Raw — flat, unprocessed' : 'Edited — colour graded, retouched'}
      </p>
    </div>
  )
}

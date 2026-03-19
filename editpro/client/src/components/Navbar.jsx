import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Menu, X } from 'lucide-react'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { user } = useAuth()
  const location = useLocation()

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  const links = [
    { to: '/services', label: 'Services' },
    { to: '/how-it-works', label: 'How It Works' },
    { to: '/pricing', label: 'Pricing' },
    { to: '/about', label: 'About' },
  ]

  const isActive = (to) => location.pathname === to

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      height: 'var(--nav-h)',
      background: scrolled ? 'rgba(250,249,246,0.95)' : 'transparent',
      backdropFilter: scrolled ? 'blur(16px)' : 'none',
      borderBottom: scrolled ? '1px solid var(--cream)' : 'none',
      transition: 'all 0.35s ease',
      display: 'flex', alignItems: 'center',
      padding: '0 clamp(1.5rem, 5vw, 4rem)',
    }}>
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none', marginRight: 'auto' }}>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--ink)', letterSpacing: '0.06em' }}>
          SEAL TEAM <span style={{ color: 'var(--gold)' }}>STUDIOS</span>
        </span>
      </Link>

      {/* Desktop links */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }} className="hide-mobile">
        {links.map(l => (
          <Link key={l.to} to={l.to} style={{
            fontSize: '13px', fontWeight: 400, letterSpacing: '0.06em',
            color: isActive(l.to) ? 'var(--gold)' : 'var(--ink-3)',
            borderBottom: isActive(l.to) ? '1px solid var(--gold)' : '1px solid transparent',
            paddingBottom: '2px', transition: 'color 0.2s',
          }}>{l.label}</Link>
        ))}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginLeft: '2.5rem' }} className="hide-mobile">
        {user ? (
          <Link to={user.role === 'admin' ? '/admin' : '/portal'}
            className="btn btn-primary btn-sm">
            Portal
          </Link>
        ) : (
          <>
            <Link to="/login" className="btn btn-ghost btn-sm">Sign in</Link>
            <Link to="/register?role=tasker" className="btn btn-secondary btn-sm" style={{ fontSize: '12px' }}>Join as Editor</Link>
            <Link to="/register" className="btn btn-primary btn-sm">Start Free Trial</Link>
          </>
        )}
      </div>

      {/* Mobile toggle */}
      <button onClick={() => setOpen(!open)} style={{ background: 'none', border: 'none', color: 'var(--ink)', display: 'none' }}
        className="show-mobile">
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>

      {/* Mobile menu */}
      {open && (
        <div style={{
          position: 'absolute', top: 'var(--nav-h)', left: 0, right: 0,
          background: 'var(--white)', borderBottom: '1px solid var(--cream)',
          padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem',
          boxShadow: 'var(--shadow)'
        }}>
          {links.map(l => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)}
              style={{ fontSize: '15px', color: 'var(--ink)', padding: '6px 0', borderBottom: '1px solid var(--cream)' }}>
              {l.label}
            </Link>
          ))}
          <div style={{ display: 'flex', gap: '10px', paddingTop: '8px' }}>
            {user ? (
              <Link to="/portal" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>Portal</Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost" style={{ flex: 1, justifyContent: 'center' }}>Sign in</Link>
                <Link to="/register?role=tasker" className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>Join Editor</Link>
                <Link to="/register" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>Start Free</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}

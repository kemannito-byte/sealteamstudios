import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer style={{
      background: 'var(--ink)', color: 'var(--dust)',
      padding: '4rem clamp(1.5rem, 5vw, 4rem) 2rem',
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '3rem', paddingBottom: '3rem', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: 'var(--white)', marginBottom: '1rem' }}>
              Edit<span style={{ color: 'var(--gold)' }}>Pro</span>
            </div>
            <p style={{ fontSize: '13px', lineHeight: 1.8, color: 'rgba(196,191,181,0.7)', maxWidth: 240 }}>
              Post-production partner for photographers and videographers who'd rather be shooting.
            </p>
          </div>
          <div>
            <p style={{ fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: '1rem' }}>Services</p>
            {['Wedding Editing', 'Portrait Retouching', 'Product Photos', 'Real Estate', 'Video Editing', 'Color Grading'].map(l => (
              <Link key={l} to="/services" style={{ display: 'block', fontSize: '13px', color: 'rgba(196,191,181,0.6)', marginBottom: '8px', transition: 'color 0.2s' }}
                onMouseEnter={e => e.target.style.color = 'var(--gold-light)'}
                onMouseLeave={e => e.target.style.color = 'rgba(196,191,181,0.6)'}>
                {l}
              </Link>
            ))}
          </div>
          <div>
            <p style={{ fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: '1rem' }}>Company</p>
            {[['About', '/about'], ['How It Works', '/how-it-works'], ['Pricing', '/pricing'], ['Client Portal', '/portal']].map(([l, to]) => (
              <Link key={l} to={to} style={{ display: 'block', fontSize: '13px', color: 'rgba(196,191,181,0.6)', marginBottom: '8px' }}>{l}</Link>
            ))}
          </div>
          <div>
            <p style={{ fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: '1rem' }}>Legal</p>
            {['Terms of Service', 'Privacy Policy', 'Editing Agreement', 'NDA Template'].map(l => (
              <a key={l} href="#" style={{ display: 'block', fontSize: '13px', color: 'rgba(196,191,181,0.6)', marginBottom: '8px' }}>{l}</a>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <p style={{ fontSize: '12px', color: 'rgba(196,191,181,0.4)' }}>© 2025 SEAL TEAM STUDIOS. All rights reserved.</p>
          <p style={{ fontSize: '12px', color: 'rgba(196,191,181,0.4)' }}>Built for photographers, by an editor who gets it.</p>
        </div>
      </div>
    </footer>
  )
}

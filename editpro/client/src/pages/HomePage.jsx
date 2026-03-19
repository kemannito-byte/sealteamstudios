import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import BeforeAfter from '../components/BeforeAfter'
import { ArrowRight, Check, Clock, Image, Users } from 'lucide-react'

const STATS = [
  { icon: Image, val: '12,000+', label: 'Images edited' },
  { icon: Clock, val: '48h', label: 'Average turnaround' },
  { icon: Users, val: '98%', label: 'Client retention' },
  { icon: Check, val: '6 yrs', label: 'In post-production' },
]

const SERVICES_PREVIEW = [
  { icon: '◈', title: 'Wedding & Events', desc: 'Color correction, retouching, culling. Style-matched to you.', tag: 'Photo' },
  { icon: '◉', title: 'Portrait Retouching', desc: 'Natural beauty work for headshots, commercial and editorial.', tag: 'Photo' },
  { icon: '▶', title: 'Wedding Highlights', desc: 'Cinematic storytelling reels delivered in your style.', tag: 'Video' },
  { icon: '◐', title: 'Color Grading', desc: 'Film-quality grade using DaVinci Resolve for any project.', tag: 'Video' },
]

const TESTIMONIALS = [
  { name: 'Sarah Mitchell', role: 'Wedding Photographer, NYC', quote: 'EditPro gave me back 20 hours a week. My galleries look better and I shoot more weddings every season.', initials: 'SM' },
  { name: 'James Okafor', role: 'Portrait & Commercial, London', quote: 'The style match was perfect from the first test edit. Like hiring an editor who already knows my taste.', initials: 'JO' },
  { name: 'Luna Reyes', role: 'Wedding Videographer, LA', quote: 'My highlight reels come back faster than I could cut them myself, and clients love the results.', initials: 'LR' },
]

const STEPS = [
  { n: '01', title: 'Free Test Edit', desc: 'Send your style samples. Get a free edit on your raw file before committing.' },
  { n: '02', title: 'Secure Upload', desc: 'Drop your raw files through our encrypted portal with live tracking.' },
  { n: '03', title: 'We Edit', desc: 'Progress updates at every stage. Revisions included, no surprises.' },
  { n: '04', title: 'You Deliver', desc: 'Files returned in your format. Pay on delivery.' },
]

export default function HomePage() {
  const [roiH, setRoiH] = useState(20)
  const [roiR, setRoiR] = useState(150)
  const roiValue = roiH * roiR
  const roiCost = Math.round(roiH * 12)
  const roiNet = roiValue - roiCost

  return (
    <div style={{ background: 'var(--paper)' }}>
      <Navbar />

      {/* HERO */}
      <section style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center',
        padding: 'calc(var(--nav-h) + 3rem) clamp(1.5rem, 5vw, 4rem) 4rem',
        position: 'relative', overflow: 'hidden'
      }} className="grid-bg">
        <div style={{ position: 'absolute', top: '15%', right: '-10%', width: '55vw', height: '65vh', background: 'radial-gradient(ellipse, rgba(184,151,90,0.07) 0%, transparent 60%)', pointerEvents: 'none' }} />

        <div style={{ maxWidth: 1200, margin: '0 auto', width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center' }}>
          <div style={{ animation: 'fadeUp 0.7s ease both' }}>
            <div className="section-label" style={{ marginBottom: '1.5rem' }}>Post-Production Partner</div>
            <h1 style={{ marginBottom: '1.5rem' }}>
              You shoot.<br />
              <em style={{ color: 'var(--gold)', fontStyle: 'italic' }}>I finish.</em>
            </h1>
            <p style={{ fontSize: '1.1rem', lineHeight: 1.9, color: 'var(--mid)', marginBottom: '2.5rem', maxWidth: 440 }}>
              Professional photo and video editing for photographers and videographers who'd rather be behind the lens than behind the screen.
            </p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <Link to="/register" className="btn btn-primary btn-lg">
                Start Free Trial <ArrowRight size={16} />
              </Link>
              <Link to="/how-it-works" className="btn btn-ghost btn-lg">How It Works</Link>
            </div>
            <p style={{ marginTop: '1rem', fontSize: '12px', color: 'var(--dust)' }}>✓ Free test edit &nbsp;·&nbsp; No credit card required &nbsp;·&nbsp; Style-matched</p>
          </div>

          <div style={{ animation: 'fadeUp 0.7s 0.15s ease both' }}>
            <BeforeAfter height={400} />
            <p style={{ textAlign: 'center', marginTop: '0.75rem', fontSize: '12px', color: 'var(--dust)', fontStyle: 'italic' }}>Drag to compare · Real editing work</p>
          </div>
        </div>
      </section>

      {/* STATS BAR */}
      <section style={{ background: 'var(--ink)', padding: '2.5rem clamp(1.5rem, 5vw, 4rem)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '2rem' }}>
          {STATS.map(({ icon: Icon, val, label }) => (
            <div key={label} style={{ textAlign: 'center' }}>
              <Icon size={20} color="var(--gold)" style={{ margin: '0 auto 8px' }} />
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--white)', lineHeight: 1 }}>{val}</div>
              <div style={{ fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(196,191,181,0.5)', marginTop: '4px' }}>{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* SERVICES PREVIEW */}
      <section style={{ padding: '6rem clamp(1.5rem, 5vw, 4rem)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <div className="section-label" style={{ justifyContent: 'center', marginBottom: '1rem' }}>What I Do</div>
            <h2>From raw file to finished gallery</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1px', background: 'var(--cream)' }}>
            {SERVICES_PREVIEW.map(s => (
              <div key={s.title} className="card" style={{ borderRadius: 0, border: 'none', padding: '2rem', transition: 'background 0.2s', cursor: 'default' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--cream)'}
                onMouseLeave={e => e.currentTarget.style.background = 'var(--white)'}>
                <div style={{ fontSize: '1.8rem', marginBottom: '1rem', color: 'var(--gold)' }}>{s.icon}</div>
                <span style={{ fontSize: '10px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--dust)', background: 'var(--cream)', padding: '2px 10px', borderRadius: 20 }}>{s.tag}</span>
                <h3 style={{ fontSize: '1.1rem', margin: '0.75rem 0 0.5rem' }}>{s.title}</h3>
                <p style={{ fontSize: '13px', color: 'var(--mid)', lineHeight: 1.7 }}>{s.desc}</p>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
            <Link to="/services" className="btn btn-secondary">View all services <ArrowRight size={14} /></Link>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section style={{ padding: '6rem clamp(1.5rem, 5vw, 4rem)', background: 'var(--ink)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <div className="section-label" style={{ justifyContent: 'center', marginBottom: '1rem', color: 'var(--gold)' }}>The Process</div>
            <h2 style={{ color: 'var(--white)' }}>Simple from day one</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 0, position: 'relative' }}>
            {STEPS.map((s, i) => (
              <div key={s.n} style={{ padding: '2rem', borderLeft: i > 0 ? '1px solid rgba(255,255,255,0.06)' : 'none', position: 'relative' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '3.5rem', color: 'rgba(184,151,90,0.18)', lineHeight: 1, marginBottom: '1rem' }}>{s.n}</div>
                <h4 style={{ color: 'var(--white)', marginBottom: '0.5rem', fontFamily: 'var(--font-body)', fontWeight: 500 }}>{s.title}</h4>
                <p style={{ fontSize: '13px', color: 'rgba(196,191,181,0.55)', lineHeight: 1.7 }}>{s.desc}</p>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: '3rem' }}>
            <Link to="/register" className="btn btn-primary btn-lg">Get Your Free Test Edit</Link>
          </div>
        </div>
      </section>

      {/* ROI CALCULATOR */}
      <section style={{ padding: '6rem clamp(1.5rem, 5vw, 4rem)' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <div className="section-label" style={{ justifyContent: 'center', marginBottom: '1rem' }}>The Math</div>
            <h2>What is your editing time really costing?</h2>
          </div>
          <div className="card card-body">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
              <div className="form-group">
                <label>Hours editing per month: <strong style={{ color: 'var(--gold)' }}>{roiH}h</strong></label>
                <input type="range" min={5} max={80} step={5} value={roiH} onChange={e => setRoiH(+e.target.value)}
                  style={{ accentColor: 'var(--gold)' }} />
              </div>
              <div className="form-group">
                <label>Your hourly shooting rate: <strong style={{ color: 'var(--gold)' }}>${roiR}</strong></label>
                <input type="range" min={50} max={500} step={25} value={roiR} onChange={e => setRoiR(+e.target.value)}
                  style={{ accentColor: 'var(--gold)' }} />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
              {[
                { label: 'Time value lost to editing', val: `$${roiValue.toLocaleString()}`, sub: `${roiH}h × $${roiR}/hr`, accent: false },
                { label: 'Cost to outsource to me', val: `$${roiCost.toLocaleString()}`, sub: '~$12/hr average', accent: false },
                { label: 'Net gain per month', val: `$${roiNet.toLocaleString()}`, sub: '+ hours reclaimed', accent: true },
              ].map(item => (
                <div key={item.label} style={{
                  textAlign: 'center', padding: '1.25rem',
                  background: item.accent ? 'var(--gold-pale)' : 'var(--cream)',
                  border: item.accent ? '1px solid var(--gold-light)' : '1px solid var(--cream)',
                  borderRadius: 8
                }}>
                  <p style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--mid)', marginBottom: 8 }}>{item.label}</p>
                  <p style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: item.accent ? 'var(--gold)' : 'var(--ink)', lineHeight: 1 }}>{item.val}</p>
                  <p style={{ fontSize: '11px', color: 'var(--dust)', marginTop: 6, fontStyle: 'italic' }}>{item.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section style={{ padding: '6rem clamp(1.5rem, 5vw, 4rem)', background: 'var(--cream)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <div className="section-label" style={{ justifyContent: 'center', marginBottom: '1rem' }}>Social Proof</div>
            <h2>Photographers who shoot more now</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
            {TESTIMONIALS.map(t => (
              <div key={t.name} className="card card-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <p style={{ fontSize: '1rem', fontFamily: 'var(--font-display)', lineHeight: 1.7, color: 'var(--ink-2)', flex: 1 }}>"{t.quote}"</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, borderTop: '1px solid var(--cream)', paddingTop: '1rem' }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 500, color: 'var(--white)', flexShrink: 0 }}>{t.initials}</div>
                  <div>
                    <p style={{ fontSize: '13px', fontWeight: 500 }}>{t.name}</p>
                    <p style={{ fontSize: '11px', color: 'var(--mid)' }}>{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOR TASKERS / EDITORS */}
      <section style={{ padding: '6rem clamp(1.5rem, 5vw, 4rem)', background: 'var(--cream)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center' }}>
          <div>
            <div className="section-label" style={{ marginBottom: '1rem' }}>For Post-Production Professionals</div>
            <h2 style={{ marginBottom: '1.5rem' }}>Turn your editing skills into steady income</h2>
            <p style={{ fontSize: '1rem', lineHeight: 1.8, color: 'var(--mid)', marginBottom: '2rem' }}>
              Join EditPro as a freelance editor. Work with professional photographers and videographers worldwide. Set your own schedule, grow your portfolio, and earn competitive rates.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2.5rem' }}>
              {[
                ['Steady Workflow', 'Regular projects from verified photographers'],
                ['Flexible Schedule', 'Work when you want, as much as you want'],
                ['Fair Rates', '$12-25/hr depending on expertise'],
                ['Support & Community', 'Active feedback and mentorship from other editors'],
                ['Portfolio Growth', 'Build your editing portfolio with paid work'],
                ['Global Reach', 'Edit for clients across different geographies'],
              ].map(([title, desc]) => (
                <div key={title} style={{ display: 'flex', gap: '1rem' }}>
                  <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--gold)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '14px', flexShrink: 0 }}>✓</div>
                  <div>
                    <p style={{ fontWeight: 600, color: 'var(--ink)', marginBottom: '2px' }}>{title}</p>
                    <p style={{ fontSize: '13px', color: 'var(--mid)' }}>{desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <Link to="/register" className="btn btn-primary btn-lg">
              Join as an Editor <ArrowRight size={16} />
            </Link>
          </div>

          <div style={{
            background: 'linear-gradient(135deg, rgba(184,151,90,0.1) 0%, rgba(184,151,90,0.05) 100%)',
            padding: '3rem',
            borderRadius: 12,
            border: '1px solid rgba(184,151,90,0.15)',
            display: 'flex',
            flexDirection: 'column',
            gap: '2rem'
          }}>
            <div className="card card-body" style={{ background: 'var(--white)', borderRadius: 8 }}>
              <p style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--dust)', marginBottom: '0.5rem' }}>Example Monthly Earnings</p>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--gold)', marginBottom: '0.5rem' }}>$2,400 - $4,800</div>
              <p style={{ fontSize: '12px', color: 'var(--mid)' }}>Working 40-80 hours per month</p>
            </div>

            <div className="card card-body" style={{ background: 'var(--white)', borderRadius: 8 }}>
              <p style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--dust)', marginBottom: '1rem' }}>What You Need</p>
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <li style={{ fontSize: '13px', color: 'var(--ink)' }}>✓ Professional editing software</li>
                <li style={{ fontSize: '13px', color: 'var(--ink)' }}>✓ 2+ years experience</li>
                <li style={{ fontSize: '13px', color: 'var(--ink)' }}>✓ Portfolio samples</li>
                <li style={{ fontSize: '13px', color: 'var(--ink)' }}>✓ Reliable internet</li>
              </ul>
            </div>

            <div className="card card-body" style={{ background: 'var(--gold-pale)', borderRadius: 8, border: '1px solid var(--gold-light)' }}>
              <p style={{ fontSize: '12px', fontWeight: 600, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>🎁 Sign up bonus</p>
              <p style={{ fontSize: '13px', color: 'var(--ink)' }}>Get $50 credit when you complete your first 5 projects</p>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section style={{ padding: '6rem clamp(1.5rem, 5vw, 4rem)', textAlign: 'center', background: 'var(--ink)' }}>
        <div style={{ maxWidth: 600, margin: '0 auto' }}>
          <h2 style={{ color: 'var(--white)', marginBottom: '1rem' }}>Ready to stop editing and start shooting?</h2>
          <p style={{ color: 'rgba(196,191,181,0.6)', marginBottom: '2rem', fontSize: '1rem', lineHeight: 1.8 }}>
            Start with a free test edit. No contracts, no commitment. If the work speaks for itself, we take it from there.
          </p>
          <Link to="/register" className="btn btn-primary btn-lg">Get Free Test Edit <ArrowRight size={16} /></Link>
        </div>
      </section>

      <Footer />
    </div>
  )
}

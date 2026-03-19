// ServicesPage.jsx
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { ArrowRight } from 'lucide-react'

export function ServicesPage() {
  const [services, setServices] = useState([])
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    axios.get('/api/services').then(r => setServices(r.data)).catch(() => {})
  }, [])

  const shown = filter === 'all' ? services : services.filter(s => s.category === filter)

  return (
    <div>
      <Navbar />
      <div style={{ paddingTop: 'var(--nav-h)' }}>
        <section style={{ padding: '5rem clamp(1.5rem, 5vw, 4rem) 4rem', textAlign: 'center', background: 'var(--ink)' }}>
          <div className="section-label" style={{ justifyContent: 'center', marginBottom: '1rem', color: 'var(--gold)' }}>What I Offer</div>
          <h1 style={{ color: 'var(--white)', fontSize: 'clamp(2rem, 4vw, 3.5rem)', marginBottom: '1rem' }}>Editing services</h1>
          <p style={{ color: 'rgba(196,191,181,0.6)', maxWidth: 500, margin: '0 auto 2rem', fontSize: '1rem', lineHeight: 1.8 }}>
            Photo and video post-production built around your workflow and style.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8 }}>
            {['all', 'photo', 'video'].map(f => (
              <button key={f} onClick={() => setFilter(f)} style={{
                padding: '8px 22px', borderRadius: 20, border: `1px solid ${filter === f ? 'var(--gold)' : 'rgba(255,255,255,0.15)'}`,
                background: filter === f ? 'var(--gold)' : 'transparent',
                color: filter === f ? 'var(--ink)' : 'rgba(255,255,255,0.6)',
                fontSize: '13px', cursor: 'pointer', textTransform: 'capitalize', transition: 'all 0.2s'
              }}>{f}</button>
            ))}
          </div>
        </section>

        <section style={{ padding: '4rem clamp(1.5rem, 5vw, 4rem)', maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
            {shown.map(s => (
              <div key={s.id} className="card card-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ fontSize: '2rem', color: 'var(--gold)' }}>{s.icon}</div>
                  <span style={{ fontSize: '11px', background: s.category === 'video' ? '#e8f4fd' : 'var(--gold-pale)', color: s.category === 'video' ? '#1a6fa0' : 'var(--gold)', padding: '2px 10px', borderRadius: 20, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.category}</span>
                </div>
                <h3 style={{ fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: '1.05rem' }}>{s.title}</h3>
                <p style={{ fontSize: '13px', color: 'var(--mid)', lineHeight: 1.7, flex: 1 }}>{s.description}</p>
                <div>
                  <p style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--mid)', marginBottom: 6 }}>Includes</p>
                  {s.includes?.map(i => (
                    <div key={i} style={{ display: 'flex', gap: 8, fontSize: '13px', color: 'var(--ink-3)', marginBottom: 4 }}>
                      <span style={{ color: 'var(--gold)', flexShrink: 0 }}>✓</span> {i}
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.75rem', borderTop: '1px solid var(--cream)' }}>
                  <div>
                    <p style={{ fontSize: '11px', color: 'var(--mid)' }}>From <strong style={{ color: 'var(--ink)', fontSize: '15px' }}>${s.pricing?.from}</strong> per {s.pricing?.unit}</p>
                    <p style={{ fontSize: '11px', color: 'var(--dust)' }}>Turnaround: {s.turnaround}</p>
                  </div>
                  <Link to="/register" className="btn btn-primary btn-sm">Get started</Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
      <Footer />
    </div>
  )
}

export function HowItWorksPage() {
  const steps = [
    { n: '01', title: 'Style Alignment', desc: 'Share 3–5 of your edited images as a style reference. I\'ll do a FREE test edit on your raw file using your samples as the guide. You only move forward if the match is right.' },
    { n: '02', title: 'Secure Upload', desc: 'Once you\'re happy with the test edit, upload your raw files through the encrypted client portal. You\'ll get automatic confirmation and a live project tracker.' },
    { n: '03', title: 'Editing in Progress', desc: 'You\'ll receive progress updates at 25%, 50%, 75%, and on delivery. Each project goes through a quality control checklist. Revisions are included — no extra charges.' },
    { n: '04', title: 'Delivery & Payment', desc: 'Edited files are delivered in your preferred format. Payment is processed on delivery. Your files are available for download for 30 days after delivery.' },
  ]

  return (
    <div>
      <Navbar />
      <div style={{ paddingTop: 'var(--nav-h)' }}>
        <section style={{ padding: '5rem clamp(1.5rem, 5vw, 4rem)', background: 'var(--ink)', textAlign: 'center' }}>
          <div className="section-label" style={{ justifyContent: 'center', marginBottom: '1rem', color: 'var(--gold)' }}>The Process</div>
          <h1 style={{ color: 'var(--white)', fontSize: 'clamp(2rem, 4vw, 3.5rem)', marginBottom: '1rem' }}>How it works</h1>
          <p style={{ color: 'rgba(196,191,181,0.6)', maxWidth: 500, margin: '0 auto', lineHeight: 1.8 }}>Simple, transparent, repeatable. Start to finish in four steps.</p>
        </section>
        <section style={{ padding: '5rem clamp(1.5rem, 5vw, 4rem)', maxWidth: 900, margin: '0 auto' }}>
          {steps.map((s, i) => (
            <div key={s.n} style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: '2rem', marginBottom: i < steps.length - 1 ? '3rem' : 0, alignItems: 'flex-start', position: 'relative' }}>
              {i < steps.length - 1 && <div style={{ position: 'absolute', left: 39, top: 70, bottom: -48, width: 2, background: 'var(--cream)' }} />}
              <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--gold-pale)', border: '2px solid var(--gold-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: 'var(--gold)', fontWeight: 400, flexShrink: 0, zIndex: 1, position: 'relative' }}>{s.n}</div>
              <div className="card card-body">
                <h3 style={{ fontFamily: 'var(--font-body)', fontWeight: 500, marginBottom: '0.75rem' }}>{s.title}</h3>
                <p style={{ fontSize: '14px', color: 'var(--mid)', lineHeight: 1.8 }}>{s.desc}</p>
              </div>
            </div>
          ))}
        </section>
        <section style={{ padding: '4rem clamp(1.5rem, 5vw, 4rem)', textAlign: 'center', background: 'var(--cream)' }}>
          <h2 style={{ marginBottom: '1rem' }}>Ready to start?</h2>
          <p style={{ color: 'var(--mid)', marginBottom: '2rem' }}>Your first test edit is completely free.</p>
          <Link to="/register" className="btn btn-primary btn-lg">Get Free Test Edit <ArrowRight size={16} /></Link>
        </section>
      </div>
      <Footer />
    </div>
  )
}

export function PricingPage() {
  const [roiH, setRoiH] = useState(20)
  const [roiR, setRoiR] = useState(150)
  const roiNet = roiH * roiR - Math.round(roiH * 12)

  const plans = [
    { name: 'Starter', price: '$0.75', unit: 'per image', desc: 'Occasional batches, pay as you go', features: ['Color correction', 'Basic retouching', '48h turnaround', '1 revision round', 'Style matching'], accent: false },
    { name: 'Studio', price: '$299', unit: 'per month', desc: 'Up to 500 images, priority queue', features: ['Everything in Starter', '24h turnaround', '3 revision rounds', 'Dedicated style profile', 'Same-day rush option', 'Monthly invoice'], accent: true },
    { name: 'Agency', price: 'Custom', unit: '', desc: 'High-volume & video projects', features: ['Unlimited images + video', 'Custom SLA', 'Dedicated editor', 'Account manager', 'NDA + contract', 'White-label option'], accent: false },
  ]

  return (
    <div>
      <Navbar />
      <div style={{ paddingTop: 'var(--nav-h)' }}>
        <section style={{ padding: '5rem clamp(1.5rem, 5vw, 4rem)', textAlign: 'center', background: 'var(--ink)' }}>
          <div className="section-label" style={{ justifyContent: 'center', marginBottom: '1rem', color: 'var(--gold)' }}>Pricing</div>
          <h1 style={{ color: 'var(--white)', fontSize: 'clamp(2rem, 4vw, 3.5rem)', marginBottom: '1rem' }}>Simple, transparent pricing</h1>
          <p style={{ color: 'rgba(196,191,181,0.6)', maxWidth: 480, margin: '0 auto', lineHeight: 1.8 }}>No surprises. You always know what you'll pay before the work starts.</p>
        </section>

        <section style={{ padding: '5rem clamp(1.5rem, 5vw, 4rem)', maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '4rem' }}>
            {plans.map(p => (
              <div key={p.name} className="card card-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', border: p.accent ? '2px solid var(--gold)' : undefined, position: 'relative' }}>
                {p.accent && <span style={{ position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)', background: 'var(--gold)', color: 'var(--white)', fontSize: '11px', padding: '3px 14px', borderRadius: 20, whiteSpace: 'nowrap', letterSpacing: '0.08em' }}>Most Popular</span>}
                <div>
                  <h3 style={{ fontFamily: 'var(--font-body)', fontWeight: 500, marginBottom: '0.25rem' }}>{p.name}</h3>
                  <p style={{ fontSize: '12px', color: 'var(--mid)', fontStyle: 'italic' }}>{p.desc}</p>
                </div>
                <div>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', color: 'var(--ink)' }}>{p.price}</span>
                  {p.unit && <span style={{ fontSize: '13px', color: 'var(--mid)', marginLeft: 4 }}>{p.unit}</span>}
                </div>
                <div style={{ flex: 1 }}>
                  {p.features.map(f => (
                    <div key={f} style={{ display: 'flex', gap: 8, fontSize: '13px', color: 'var(--ink-3)', padding: '6px 0', borderBottom: '1px solid var(--cream)' }}>
                      <span style={{ color: 'var(--gold)', flexShrink: 0 }}>✓</span> {f}
                    </div>
                  ))}
                </div>
                <Link to="/register" className={`btn ${p.accent ? 'btn-primary' : 'btn-secondary'}`} style={{ justifyContent: 'center' }}>
                  {p.name === 'Agency' ? 'Contact me' : 'Get started'}
                </Link>
              </div>
            ))}
          </div>

          {/* ROI calc */}
          <div className="card card-body">
            <h3 style={{ fontFamily: 'var(--font-body)', fontWeight: 500, marginBottom: '0.5rem' }}>ROI Calculator</h3>
            <p style={{ fontSize: '13px', color: 'var(--mid)', marginBottom: '2rem' }}>Quantify what your editing time is actually costing your business.</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
              <div className="form-group">
                <label>Hours editing / month: <strong style={{ color: 'var(--gold)' }}>{roiH}h</strong></label>
                <input type="range" min={5} max={80} step={5} value={roiH} onChange={e => setRoiH(+e.target.value)} style={{ accentColor: 'var(--gold)' }} />
              </div>
              <div className="form-group">
                <label>Your hourly shooting rate: <strong style={{ color: 'var(--gold)' }}>${roiR}</strong></label>
                <input type="range" min={50} max={500} step={25} value={roiR} onChange={e => setRoiR(+e.target.value)} style={{ accentColor: 'var(--gold)' }} />
              </div>
            </div>
            <div style={{ textAlign: 'center', padding: '1.5rem', background: 'var(--gold-pale)', borderRadius: 8, border: '1px solid var(--gold-light)' }}>
              <p style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--mid)', marginBottom: 8 }}>Estimated monthly net gain from outsourcing</p>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: '3rem', color: 'var(--gold)', lineHeight: 1 }}>${roiNet.toLocaleString()}</p>
              <p style={{ fontSize: '12px', color: 'var(--mid)', marginTop: 8 }}>+ {roiH} hours reclaimed to shoot, market, or rest</p>
            </div>
          </div>
        </section>
      </div>
      <Footer />
    </div>
  )
}

export function AboutPage() {
  return (
    <div>
      <Navbar />
      <div style={{ paddingTop: 'var(--nav-h)' }}>
        <section style={{ padding: '5rem clamp(1.5rem, 5vw, 4rem)', background: 'var(--ink)' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center' }}>
            <div>
              <div className="section-label" style={{ marginBottom: '1rem', color: 'var(--gold)' }}>About</div>
              <h1 style={{ color: 'var(--white)', fontSize: 'clamp(2rem, 4vw, 3.5rem)', marginBottom: '1.5rem' }}>
                The editor behind your gallery
              </h1>
              <p style={{ color: 'rgba(196,191,181,0.65)', fontSize: '1rem', lineHeight: 1.9, marginBottom: '1.5rem' }}>
                Six years in post-production — weddings, portraits, commercial, video. I built EditPro because photographers deserve to spend their time shooting, not staring at Lightroom at midnight.
              </p>
              <p style={{ color: 'rgba(196,191,181,0.65)', fontSize: '1rem', lineHeight: 1.9 }}>
                Every client gets a custom style profile. I don't apply presets and call it done — I learn your edit, understand your clients, and replicate your look consistently at scale.
              </p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1px', background: 'rgba(255,255,255,0.06)' }}>
              {[
                { label: 'Style matched', desc: 'Free test edit before any commitment' },
                { label: 'Revisions included', desc: 'No nickel-and-diming on changes' },
                { label: 'Confidential', desc: 'NDA available, always discreet' },
                { label: 'Scalable', desc: '50 to 5,000 images per month' },
              ].map(item => (
                <div key={item.label} style={{ background: 'rgba(255,255,255,0.03)', padding: '1.75rem 1.5rem' }}>
                  <p style={{ fontSize: '13px', color: 'var(--gold)', marginBottom: 4, fontWeight: 500 }}>✓ {item.label}</p>
                  <p style={{ fontSize: '12px', color: 'rgba(196,191,181,0.45)', lineHeight: 1.5 }}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section style={{ padding: '5rem clamp(1.5rem, 5vw, 4rem)', maxWidth: 1100, margin: '0 auto' }}>
          <h2 style={{ marginBottom: '2rem', textAlign: 'center' }}>Software & tools</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'center' }}>
            {['Lightroom Classic', 'Capture One', 'Photoshop', 'Premiere Pro', 'DaVinci Resolve', 'After Effects', 'Audition', 'Bridge'].map(t => (
              <div key={t} className="card" style={{ padding: '12px 24px', fontSize: '14px', fontWeight: 500, color: 'var(--ink-2)' }}>{t}</div>
            ))}
          </div>
        </section>
      </div>
      <Footer />
    </div>
  )
}

export default ServicesPage

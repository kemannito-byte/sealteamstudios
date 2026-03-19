import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', business: '' })
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    if (form.password.length < 8) return toast.error('Password must be at least 8 characters')
    setLoading(true)
    try {
      await register(form.name, form.email, form.password, form.business)
      toast.success('Welcome! Your free test edit is waiting.')
      navigate('/portal')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
      <div style={{ background: 'var(--ink)', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '4rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '60%', height: '60%', background: 'radial-gradient(ellipse, rgba(184,151,90,0.08) 0%, transparent 65%)' }} />
        <Link to="/" style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: 'var(--white)', marginBottom: '4rem', display: 'block' }}>
          Edit<span style={{ color: 'var(--gold)' }}>Pro</span>
        </Link>
        <h2 style={{ color: 'var(--white)', fontSize: 'clamp(1.8rem, 3vw, 2.8rem)', marginBottom: '1rem' }}>
          Start with a<br /><em style={{ color: 'var(--gold)' }}>free edit.</em>
        </h2>
        <p style={{ color: 'rgba(196,191,181,0.55)', fontSize: '1rem', lineHeight: 1.8, maxWidth: 320, marginBottom: '2rem' }}>
          No payment required. See exactly how your work looks in my hands before you commit to anything.
        </p>
        <div style={{ padding: '1.5rem', background: 'rgba(184,151,90,0.08)', border: '1px solid rgba(184,151,90,0.2)', borderRadius: 8 }}>
          <p style={{ fontSize: '12px', color: 'var(--gold)', fontWeight: 500, marginBottom: '8px', letterSpacing: '0.08em', textTransform: 'uppercase' }}>What happens next</p>
          {['Create your account', 'Submit your style samples', 'Receive your free test edit within 48h', 'Decide if you want to work together'].map((s, i) => (
            <div key={s} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 8 }}>
              <span style={{ width: 20, height: 20, background: 'var(--gold)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: 'var(--white)', flexShrink: 0, fontWeight: 500 }}>{i + 1}</span>
              <span style={{ fontSize: '13px', color: 'rgba(196,191,181,0.6)' }}>{s}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem', background: 'var(--paper)' }}>
        <div style={{ width: '100%', maxWidth: 420 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', marginBottom: '0.5rem' }}>Create account</h3>
          <p style={{ fontSize: '14px', color: 'var(--mid)', marginBottom: '2rem' }}>
            Already a client? <Link to="/login" style={{ color: 'var(--gold)' }}>Sign in</Link>
          </p>
          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="form-group">
              <label>Your name</label>
              <input className="input" value={form.name} onChange={set('name')} placeholder="Jane Smith" required autoFocus />
            </div>
            <div className="form-group">
              <label>Business name <span style={{ color: 'var(--dust)', fontWeight: 400 }}>(optional)</span></label>
              <input className="input" value={form.business} onChange={set('business')} placeholder="Jane Smith Photography" />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input className="input" type="email" value={form.email} onChange={set('email')} placeholder="you@studio.com" required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input className="input" type="password" value={form.password} onChange={set('password')} placeholder="Min. 8 characters" required minLength={8} />
            </div>
            <p style={{ fontSize: '11px', color: 'var(--dust)', lineHeight: 1.6 }}>
              By creating an account you agree to our <a href="#" style={{ color: 'var(--gold)' }}>Terms of Service</a> and <a href="#" style={{ color: 'var(--gold)' }}>Privacy Policy</a>.
            </p>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%', padding: '12px', justifyContent: 'center' }}>
              {loading ? 'Creating account…' : 'Create account & get free edit'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

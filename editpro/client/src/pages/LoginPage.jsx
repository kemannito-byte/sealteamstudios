import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { Eye, EyeOff } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const user = await login(email, password)
      toast.success(`Welcome back, ${user.name}!`)
      navigate(user.role === 'admin' ? '/admin' : '/portal')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
      {/* Left panel */}
      <div style={{
        background: 'var(--ink)', display: 'flex', flexDirection: 'column',
        alignItems: 'flex-start', justifyContent: 'center',
        padding: '4rem', position: 'relative', overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: '60%', height: '60%', background: 'radial-gradient(ellipse, rgba(184,151,90,0.1) 0%, transparent 65%)' }} />
        <Link to="/" style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: 'var(--white)', marginBottom: '4rem', display: 'block' }}>
          Edit<span style={{ color: 'var(--gold)' }}>Pro</span>
        </Link>
        <h2 style={{ color: 'var(--white)', fontSize: 'clamp(1.8rem, 3vw, 2.8rem)', marginBottom: '1rem' }}>
          Your editing,<br /><em style={{ color: 'var(--gold)' }}>handled.</em>
        </h2>
        <p style={{ color: 'rgba(196,191,181,0.55)', fontSize: '1rem', lineHeight: 1.8, maxWidth: 320 }}>
          Sign in to your client portal to submit projects, track progress, and download your finished work.
        </p>
        <div style={{ marginTop: '3rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {['Free test edit on signup', '48h average turnaround', 'Style-matched to your workflow', '30-day download window'].map(item => (
            <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '13px', color: 'rgba(196,191,181,0.6)' }}>
              <span style={{ width: 18, height: 18, background: 'rgba(184,151,90,0.2)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: 'var(--gold)', flexShrink: 0 }}>✓</span>
              {item}
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem', background: 'var(--paper)' }}>
        <div style={{ width: '100%', maxWidth: 420 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', marginBottom: '0.5rem' }}>Sign in</h3>
          <p style={{ fontSize: '14px', color: 'var(--mid)', marginBottom: '2rem' }}>
            New here? <Link to="/register" style={{ color: 'var(--gold)' }}>Create a free account</Link>
          </p>

          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="form-group">
              <label>Email</label>
              <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@studio.com" required autoFocus />
            </div>
            <div className="form-group">
              <label>Password</label>
              <div style={{ position: 'relative' }}>
                <input className="input" type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required style={{ paddingRight: 40 }} />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--dust)', cursor: 'pointer', display: 'flex' }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%', padding: '12px', justifyContent: 'center', marginTop: '0.5rem' }}>
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          {/* Demo credentials hint */}
          <div style={{ marginTop: '2rem', padding: '1rem', background: 'var(--gold-pale)', borderRadius: 8, border: '1px solid var(--gold-light)' }}>
            <p style={{ fontSize: '12px', color: 'var(--ink-3)', fontWeight: 500, marginBottom: '4px' }}>Demo credentials</p>
            <p style={{ fontSize: '12px', color: 'var(--mid)' }}>Client: client@demo.com / demo1234</p>
            <p style={{ fontSize: '12px', color: 'var(--mid)' }}>Admin: admin@demo.com / admin1234</p>
          </div>
        </div>
      </div>
    </div>
  )
}

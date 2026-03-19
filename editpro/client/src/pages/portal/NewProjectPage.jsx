import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'
import { ChevronLeft } from 'lucide-react'

const SERVICES = [
  { id: 'wedding', label: 'Wedding / Events', type: 'photo' },
  { id: 'portrait', label: 'Portrait Retouching', type: 'photo' },
  { id: 'product', label: 'Product Editing', type: 'photo' },
  { id: 'real-estate', label: 'Real Estate', type: 'photo' },
  { id: 'wedding-video', label: 'Wedding Highlight Reel', type: 'video' },
  { id: 'corporate-video', label: 'Corporate Video', type: 'video' },
  { id: 'social-media', label: 'Social Media Edits', type: 'video' },
  { id: 'color-grading', label: 'Color Grading', type: 'video' },
  { id: 'other', label: 'Other (describe below)', type: 'both' },
]

export default function NewProjectPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    title: '', service: '', type: 'photo', deadline: '',
    styleGuide: '', clientNotes: '', priority: 'normal',
    pricing: { model: 'per-image', amount: '' }
  })

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const setP = (k, v) => setForm(f => ({ ...f, pricing: { ...f.pricing, [k]: v } }))

  const selectService = (s) => {
    set('service', s.id)
    if (s.type !== 'both') set('type', s.type)
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!form.service) return toast.error('Please select a service')
    setLoading(true)
    try {
      const { data } = await axios.post('/api/projects', { ...form, pricing: { ...form.pricing, amount: +form.pricing.amount || 0 } })
      toast.success('Project created!')
      navigate(`/portal/projects/${data._id}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create project')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ padding: 'clamp(1.5rem, 3vw, 2.5rem)', maxWidth: 760 }}>
      <Link to="/portal/projects" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '13px', color: 'var(--mid)', marginBottom: '1.5rem' }}>
        <ChevronLeft size={15} /> Back to Projects
      </Link>

      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', marginBottom: '0.5rem' }}>New Project</h2>
      <p style={{ fontSize: '14px', color: 'var(--mid)', marginBottom: '2rem' }}>Tell me about your project and I'll get started. You can upload your raw files after.</p>

      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
        {/* Project title */}
        <div className="card card-body">
          <h4 style={{ fontFamily: 'var(--font-body)', fontWeight: 500, marginBottom: '1.25rem' }}>Project basics</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <label>Project title *</label>
              <input className="input" value={form.title} onChange={e => set('title', e.target.value)}
                placeholder="e.g. Smith-Jones Wedding, March 15" required />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label>Deadline</label>
                <input className="input" type="date" value={form.deadline} onChange={e => set('deadline', e.target.value)}
                  min={new Date().toISOString().split('T')[0]} />
              </div>
              <div className="form-group">
                <label>Priority</label>
                <select className="input" value={form.priority} onChange={e => set('priority', e.target.value)}>
                  <option value="normal">Normal</option>
                  <option value="rush">Rush (+25%)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Service selection */}
        <div className="card card-body">
          <h4 style={{ fontFamily: 'var(--font-body)', fontWeight: 500, marginBottom: '1.25rem' }}>Select a service *</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 8 }}>
            {SERVICES.map(s => (
              <button key={s.id} type="button" onClick={() => selectService(s)} style={{
                padding: '12px 14px', borderRadius: 8, border: form.service === s.id ? '2px solid var(--gold)' : '1px solid var(--cream)',
                background: form.service === s.id ? 'var(--gold-pale)' : 'var(--white)',
                textAlign: 'left', cursor: 'pointer', transition: 'all 0.15s'
              }}>
                <p style={{ fontSize: '13px', fontWeight: form.service === s.id ? 500 : 400, color: form.service === s.id ? 'var(--ink)' : 'var(--ink-3)', marginBottom: 2 }}>{s.label}</p>
                <p style={{ fontSize: '11px', color: form.service === s.id ? 'var(--gold)' : 'var(--dust)', textTransform: 'capitalize' }}>{s.type}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Style guide & notes */}
        <div className="card card-body">
          <h4 style={{ fontFamily: 'var(--font-body)', fontWeight: 500, marginBottom: '1.25rem' }}>Style & instructions</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <label>Style guide / reference</label>
              <textarea className="input" value={form.styleGuide} onChange={e => set('styleGuide', e.target.value)}
                placeholder="Describe your editing style, reference photographers, mood board links, specific look you're after…"
                rows={3} style={{ resize: 'vertical' }} />
            </div>
            <div className="form-group">
              <label>Additional notes for this project</label>
              <textarea className="input" value={form.clientNotes} onChange={e => set('clientNotes', e.target.value)}
                placeholder="Any specific instructions, key shots to prioritise, formats you need…"
                rows={3} style={{ resize: 'vertical' }} />
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div className="card card-body">
          <h4 style={{ fontFamily: 'var(--font-body)', fontWeight: 500, marginBottom: '1.25rem' }}>Pricing (optional)</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>Pricing model</label>
              <select className="input" value={form.pricing.model} onChange={e => setP('model', e.target.value)}>
                <option value="per-image">Per image</option>
                <option value="hourly">Hourly</option>
                <option value="project">Project rate</option>
                <option value="retainer">Monthly retainer</option>
              </select>
            </div>
            <div className="form-group">
              <label>Agreed amount ($)</label>
              <input className="input" type="number" value={form.pricing.amount} onChange={e => setP('amount', e.target.value)} placeholder="0.00" min="0" step="0.01" />
            </div>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--dust)', marginTop: '0.75rem' }}>You can leave this blank and I'll send an invoice once the scope is confirmed.</p>
        </div>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? 'Creating…' : 'Create Project'}
          </button>
          <Link to="/portal/projects" className="btn btn-ghost btn-lg">Cancel</Link>
        </div>
      </form>
    </div>
  )
}

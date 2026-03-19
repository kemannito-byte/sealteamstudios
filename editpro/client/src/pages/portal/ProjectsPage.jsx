import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { Plus, Search, Filter } from 'lucide-react'

const STATUSES = ['all', 'received', 'in-progress', 'review', 'completed', 'cancelled']
const SERVICES = ['all', 'wedding', 'portrait', 'product', 'real-estate', 'wedding-video', 'corporate-video', 'social-media', 'color-grading']

export default function ProjectsPage() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [serviceFilter, setServiceFilter] = useState('all')

  useEffect(() => {
    setLoading(true)
    const params = new URLSearchParams()
    if (statusFilter !== 'all') params.set('status', statusFilter)
    if (serviceFilter !== 'all') params.set('service', serviceFilter)
    axios.get(`/api/projects?${params}&limit=100`)
      .then(r => setProjects(r.data.projects || []))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [statusFilter, serviceFilter])

  const filtered = projects.filter(p =>
    !search || p.title?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={{ padding: 'clamp(1.5rem, 3vw, 2.5rem)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem' }}>My Projects</h2>
          <p style={{ fontSize: '13px', color: 'var(--mid)', marginTop: 2 }}>{filtered.length} project{filtered.length !== 1 ? 's' : ''}</p>
        </div>
        <Link to="/portal/projects/new" className="btn btn-primary">
          <Plus size={15} /> New Project
        </Link>
      </div>

      {/* Filters */}
      <div className="card card-body" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--dust)' }} />
            <input className="input" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search projects…" style={{ paddingLeft: 36 }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Filter size={14} color="var(--mid)" />
            <select className="input" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ width: 'auto', paddingRight: 32 }}>
              {STATUSES.map(s => <option key={s} value={s}>{s === 'all' ? 'All Status' : s.replace('-', ' ')}</option>)}
            </select>
            <select className="input" value={serviceFilter} onChange={e => setServiceFilter(e.target.value)} style={{ width: 'auto', paddingRight: 32 }}>
              {SERVICES.map(s => <option key={s} value={s}>{s === 'all' ? 'All Services' : s.replace(/-/g, ' ')}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Status filter pills */}
      <div style={{ display: 'flex', gap: 8, marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {STATUSES.map(s => (
          <button key={s} onClick={() => setStatusFilter(s)} className={`badge badge-${s === 'all' ? 'draft' : s}`}
            style={{ cursor: 'pointer', border: statusFilter === s ? '2px solid currentColor' : '2px solid transparent', padding: '6px 14px', fontSize: '12px', textTransform: 'capitalize' }}>
            {s === 'all' ? 'All' : s.replace('-', ' ')}
          </button>
        ))}
      </div>

      {/* Project grid */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton" style={{ height: 160, borderRadius: 12 }} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card card-body" style={{ textAlign: 'center', padding: '4rem' }}>
          <p style={{ fontSize: '1.1rem', fontFamily: 'var(--font-display)', color: 'var(--mid)', marginBottom: '1rem' }}>No projects found</p>
          <Link to="/portal/projects/new" className="btn btn-primary">Start your first project</Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
          {filtered.map(p => (
            <Link key={p._id} to={`/portal/projects/${p._id}`} style={{ textDecoration: 'none' }}>
              <div className="card" style={{ padding: '1.25rem', transition: 'box-shadow 0.15s, transform 0.15s', display: 'flex', flexDirection: 'column', gap: '0.75rem', height: '100%' }}
                onMouseEnter={e => { e.currentTarget.style.boxShadow = 'var(--shadow)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
                onMouseLeave={e => { e.currentTarget.style.boxShadow = ''; e.currentTarget.style.transform = '' }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <p style={{ fontSize: '14px', fontWeight: 500, color: 'var(--ink)', lineHeight: 1.3, flex: 1 }}>{p.title}</p>
                  <span className={`badge badge-${p.status}`} style={{ whiteSpace: 'nowrap' }}>{p.status.replace('-', ' ')}</span>
                </div>

                {/* Service + type */}
                <div style={{ display: 'flex', gap: 8 }}>
                  <span style={{ fontSize: '11px', background: 'var(--cream)', color: 'var(--mid)', padding: '2px 10px', borderRadius: 20, textTransform: 'capitalize' }}>
                    {p.service?.replace(/-/g, ' ')}
                  </span>
                  <span style={{ fontSize: '11px', background: p.type === 'video' ? '#e8f4fd' : 'var(--gold-pale)', color: p.type === 'video' ? '#1a6fa0' : 'var(--gold)', padding: '2px 10px', borderRadius: 20, textTransform: 'capitalize' }}>
                    {p.type}
                  </span>
                  {p.priority === 'rush' && <span style={{ fontSize: '11px', background: '#fef3e2', color: '#c46c00', padding: '2px 10px', borderRadius: 20 }}>Rush</span>}
                </div>

                {/* Progress bar */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: '11px', color: 'var(--mid)' }}>Progress</span>
                    <span style={{ fontSize: '11px', fontWeight: 500, color: 'var(--ink)' }}>{p.progress || 0}%</span>
                  </div>
                  <div style={{ height: 4, background: 'var(--cream)', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ height: '100%', background: p.progress === 100 ? 'var(--success)' : 'var(--gold)', width: `${p.progress || 0}%`, transition: 'width 0.5s ease', borderRadius: 4 }} />
                  </div>
                </div>

                {/* Footer */}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--dust)', marginTop: 'auto', paddingTop: '0.5rem' }}>
                  <span>{p.fileCount || 0} files</span>
                  {p.deadline && <span style={{ color: new Date(p.deadline) < new Date() ? 'var(--danger)' : 'var(--mid)' }}>Due {new Date(p.deadline).toLocaleDateString()}</span>}
                  {p.client?.name && <span>{p.client.name}</span>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

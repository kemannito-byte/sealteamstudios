import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { Search, Filter } from 'lucide-react'

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => {
    const params = statusFilter !== 'all' ? `?status=${statusFilter}` : ''
    axios.get(`/api/projects${params}&limit=200`)
      .then(r => setProjects(r.data.projects || []))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [statusFilter])

  const filtered = projects.filter(p =>
    !search ||
    p.title?.toLowerCase().includes(search.toLowerCase()) ||
    p.client?.name?.toLowerCase().includes(search.toLowerCase())
  )

  const updateStatus = async (id, status) => {
    await axios.put(`/api/projects/${id}`, { status, progress: status === 'completed' ? 100 : status === 'review' ? 75 : status === 'in-progress' ? 50 : 0 })
    setProjects(ps => ps.map(p => p._id === id ? { ...p, status } : p))
  }

  return (
    <div style={{ padding: 'clamp(1.5rem, 3vw, 2.5rem)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem' }}>All Projects</h2>
          <p style={{ fontSize: '13px', color: 'var(--mid)', marginTop: 2 }}>{filtered.length} projects</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card card-body" style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--dust)' }} />
          <input className="input" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by title or client…" style={{ paddingLeft: 36 }} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Filter size={14} color="var(--mid)" />
          <select className="input" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ width: 'auto' }}>
            {['all', 'received', 'in-progress', 'review', 'completed', 'cancelled'].map(s => (
              <option key={s} value={s}>{s === 'all' ? 'All Status' : s.replace('-', ' ')}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div>{[...Array(6)].map((_, i) => <div key={i} className="skeleton" style={{ height: 64, marginBottom: 8, borderRadius: 8 }} />)}</div>
      ) : (
        <div className="card" style={{ overflow: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--cream)' }}>
                {['Project', 'Client', 'Service', 'Progress', 'Status', 'Deadline', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--mid)', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} style={{ padding: '3rem', textAlign: 'center', color: 'var(--mid)' }}>No projects</td></tr>
              ) : filtered.map(p => (
                <tr key={p._id} style={{ borderBottom: '1px solid var(--cream)' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--paper)'}
                  onMouseLeave={e => e.currentTarget.style.background = ''}>
                  <td style={{ padding: '14px 16px' }}>
                    <Link to={`/admin/projects/${p._id}`} style={{ fontWeight: 500, color: 'var(--ink)', textDecoration: 'none' }}>{p.title}</Link>
                    {p.priority === 'rush' && <span style={{ marginLeft: 6, fontSize: '10px', background: '#fef3e2', color: '#c46c00', padding: '1px 7px', borderRadius: 20 }}>Rush</span>}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'var(--gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 500, color: 'var(--white)', flexShrink: 0 }}>
                        {p.client?.name?.charAt(0).toUpperCase()}
                      </div>
                      <span style={{ color: 'var(--mid)' }}>{p.client?.name}</span>
                    </div>
                  </td>
                  <td style={{ padding: '14px 16px', color: 'var(--mid)', textTransform: 'capitalize' }}>{p.service?.replace(/-/g, ' ')}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ flex: 1, height: 4, background: 'var(--cream)', borderRadius: 4, minWidth: 60, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${p.progress || 0}%`, background: p.progress === 100 ? 'var(--success)' : 'var(--gold)', borderRadius: 4 }} />
                      </div>
                      <span style={{ fontSize: '11px', color: 'var(--mid)', flexShrink: 0 }}>{p.progress || 0}%</span>
                    </div>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <select value={p.status} onChange={e => updateStatus(p._id, e.target.value)}
                      className={`badge badge-${p.status}`}
                      style={{ border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 500, background: 'transparent', outline: 'none', padding: '4px 8px', borderRadius: 20 }}>
                      {['received', 'in-progress', 'review', 'completed', 'cancelled'].map(s => (
                        <option key={s} value={s}>{s.replace('-', ' ')}</option>
                      ))}
                    </select>
                  </td>
                  <td style={{ padding: '14px 16px', color: p.deadline && new Date(p.deadline) < new Date() ? 'var(--danger)' : 'var(--mid)' }}>
                    {p.deadline ? new Date(p.deadline).toLocaleDateString() : '—'}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <Link to={`/admin/projects/${p._id}`} className="btn btn-sm btn-secondary">Open</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

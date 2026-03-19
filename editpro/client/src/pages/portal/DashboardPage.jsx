import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../../context/AuthContext'
import { FolderOpen, FileText, Clock, CheckCircle, Plus, ArrowRight } from 'lucide-react'

const STATUS_COLORS = {
  received: { bg: '#e8f4fd', text: '#1a6fa0' },
  'in-progress': { bg: '#fef3e2', text: '#c46c00' },
  review: { bg: '#f0f7ee', text: '#2d6b2d' },
  completed: { bg: '#e8f5e9', text: '#2e7d32' },
  cancelled: { bg: '#fde8e8', text: '#c0392b' },
}

function StatCard({ icon: Icon, label, value, color = 'var(--gold)' }) {
  return (
    <div className="card" style={{ padding: '1.5rem', display: 'flex', gap: 16, alignItems: 'center' }}>
      <div style={{ width: 44, height: 44, background: `${color}18`, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon size={20} color={color} />
      </div>
      <div>
        <p style={{ fontSize: '12px', color: 'var(--mid)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</p>
        <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: 'var(--ink)', lineHeight: 1 }}>{value}</p>
      </div>
    </div>
  )
}

function KanbanCol({ title, projects, color }) {
  return (
    <div style={{ flex: 1, minWidth: 200 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '1rem' }}>
        <span style={{ width: 10, height: 10, borderRadius: '50%', background: color, flexShrink: 0 }} />
        <span style={{ fontSize: '12px', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--mid)' }}>{title}</span>
        <span style={{ fontSize: '11px', background: 'var(--cream)', color: 'var(--mid)', padding: '1px 8px', borderRadius: 20 }}>{projects.length}</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {projects.length === 0 && (
          <div style={{ border: '1px dashed var(--dust)', borderRadius: 8, padding: '1.5rem', textAlign: 'center' }}>
            <p style={{ fontSize: '12px', color: 'var(--dust)' }}>No projects</p>
          </div>
        )}
        {projects.map(p => (
          <Link key={p._id} to={`/portal/projects/${p._id}`} style={{ textDecoration: 'none' }}>
            <div className="card" style={{ padding: '1rem', transition: 'box-shadow 0.15s, transform 0.15s', cursor: 'pointer' }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = 'var(--shadow)'; e.currentTarget.style.transform = 'translateY(-1px)' }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = ''; e.currentTarget.style.transform = '' }}>
              <p style={{ fontSize: '13px', fontWeight: 500, color: 'var(--ink)', marginBottom: 4 }}>{p.title}</p>
              <p style={{ fontSize: '11px', color: 'var(--mid)', textTransform: 'capitalize' }}>{p.service?.replace('-', ' ')}</p>
              {p.deadline && (
                <p style={{ fontSize: '11px', color: new Date(p.deadline) < new Date() ? 'var(--danger)' : 'var(--mid)', marginTop: 6 }}>
                  Due {new Date(p.deadline).toLocaleDateString()}
                </p>
              )}
              {p.priority === 'rush' && (
                <span style={{ fontSize: '10px', background: '#fef3e2', color: '#c46c00', padding: '2px 8px', borderRadius: 20, marginTop: 4, display: 'inline-block' }}>Rush</span>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

export default function DashboardPage({ admin }) {
  const { user } = useAuth()
  const [projects, setProjects] = useState([])
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)
  const base = admin ? '/admin' : '/portal'

  useEffect(() => {
    Promise.all([
      axios.get('/api/projects?limit=50'),
      axios.get('/api/invoices')
    ]).then(([p, inv]) => {
      setProjects(p.data.projects || [])
      setInvoices(inv.data || [])
    }).catch(console.error).finally(() => setLoading(false))
  }, [])

  const byStatus = (s) => projects.filter(p => p.status === s)
  const active = projects.filter(p => !['completed', 'cancelled'].includes(p.status))
  const unpaid = invoices.filter(i => i.status !== 'paid' && i.status !== 'cancelled')
  const recent = [...projects].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5)

  if (loading) return (
    <div style={{ padding: '2rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
        {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: 88, borderRadius: 12 }} />)}
      </div>
    </div>
  )

  return (
    <div style={{ padding: 'clamp(1.5rem, 3vw, 2.5rem)' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', marginBottom: '4px' }}>
            {admin ? 'Admin Dashboard' : `Welcome back, ${user?.name?.split(' ')[0]}`}
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--mid)' }}>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        {!admin && (
          <Link to="/portal/projects/new" className="btn btn-primary">
            <Plus size={15} /> New Project
          </Link>
        )}
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
        <StatCard icon={FolderOpen} label="Total Projects" value={projects.length} />
        <StatCard icon={Clock} label="Active" value={active.length} color="var(--teal)" />
        <StatCard icon={CheckCircle} label="Completed" value={byStatus('completed').length} color="var(--success)" />
        <StatCard icon={FileText} label="Unpaid Invoices" value={unpaid.length} color={unpaid.length > 0 ? 'var(--danger)' : 'var(--success)'} />
      </div>

      {/* Kanban */}
      <div className="card card-body" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h4 style={{ fontFamily: 'var(--font-body)', fontWeight: 500 }}>Project Board</h4>
          <Link to={`${base}/projects`} style={{ fontSize: '12px', color: 'var(--gold)', display: 'flex', alignItems: 'center', gap: 4 }}>
            All projects <ArrowRight size={12} />
          </Link>
        </div>
        <div style={{ display: 'flex', gap: '1.5rem', overflowX: 'auto', paddingBottom: '4px' }}>
          <KanbanCol title="Received" projects={byStatus('received')} color="#1a6fa0" />
          <KanbanCol title="In Progress" projects={byStatus('in-progress')} color="#c46c00" />
          <KanbanCol title="Review" projects={byStatus('review')} color="#1e7e34" />
          <KanbanCol title="Completed" projects={byStatus('completed').slice(0, 3)} color="#2e7d32" />
        </div>
      </div>

      {/* Recent + invoices grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {/* Recent projects */}
        <div className="card card-body">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <h4 style={{ fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: '15px' }}>Recent Projects</h4>
            <Link to={`${base}/projects`} style={{ fontSize: '12px', color: 'var(--gold)' }}>View all</Link>
          </div>
          {recent.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <p style={{ fontSize: '14px', color: 'var(--mid)' }}>No projects yet</p>
              <Link to="/portal/projects/new" className="btn btn-primary btn-sm" style={{ marginTop: '1rem' }}>Start first project</Link>
            </div>
          ) : recent.map(p => (
            <Link key={p._id} to={`${base}/projects/${p._id}`} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--cream)', textDecoration: 'none' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: '13px', fontWeight: 500, color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.title}</p>
                <p style={{ fontSize: '11px', color: 'var(--mid)', textTransform: 'capitalize' }}>{p.service?.replace(/-/g, ' ')}</p>
              </div>
              <span className={`badge badge-${p.status}`} style={{ flexShrink: 0 }}>{p.status.replace('-', ' ')}</span>
            </Link>
          ))}
        </div>

        {/* Invoices */}
        <div className="card card-body">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <h4 style={{ fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: '15px' }}>Recent Invoices</h4>
            <Link to={`${base}/invoices`} style={{ fontSize: '12px', color: 'var(--gold)' }}>View all</Link>
          </div>
          {invoices.length === 0 ? (
            <p style={{ fontSize: '14px', color: 'var(--mid)', textAlign: 'center', padding: '2rem' }}>No invoices yet</p>
          ) : invoices.slice(0, 5).map(inv => (
            <div key={inv._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--cream)' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: '13px', fontWeight: 500, color: 'var(--ink)' }}>{inv.invoiceNumber}</p>
                <p style={{ fontSize: '11px', color: 'var(--mid)' }}>{inv.project?.title || 'General'}</p>
              </div>
              <p style={{ fontSize: '13px', fontWeight: 500, color: 'var(--ink)' }}>${inv.total?.toFixed(2)}</p>
              <span className={`badge badge-${inv.status}`}>{inv.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

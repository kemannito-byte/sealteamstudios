import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../../context/AuthContext'
import {
  CheckCircle, Clock, AlertCircle, MessageSquare,
  DollarSign, TrendingUp, Calendar, User
} from 'lucide-react'

const STATUS_COLORS = {
  received: { bg: '#e8f4fd', text: '#1a6fa0', label: 'Received' },
  'in-progress': { bg: '#fef3e2', text: '#c46c00', label: 'In Progress' },
  review: { bg: '#f0f7ee', text: '#2d6b2d', label: 'Review' },
  completed: { bg: '#e8f5e9', text: '#2e7d32', label: 'Completed' },
  cancelled: { bg: '#fde8e8', text: '#c0392b', label: 'Cancelled' },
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

function TaskCard({ project, onView }) {
  const status = STATUS_COLORS[project.status] || STATUS_COLORS.received
  const daysLeft = project.deadline ? Math.ceil((new Date(project.deadline) - new Date()) / (1000 * 60 * 60 * 24)) : null
  const isOverdue = daysLeft !== null && daysLeft < 0

  return (
    <div className="card" style={{ padding: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.75rem' }}>
        <div>
          <h3 style={{ fontSize: '1rem', color: 'var(--ink)', margin: 0, marginBottom: '0.25rem' }}>{project.title}</h3>
          <p style={{ fontSize: '12px', color: 'var(--mid)', margin: 0 }}>{project.client?.name}</p>
        </div>
        <span style={{
          fontSize: '11px', fontWeight: 500, textTransform: 'capitalize',
          background: status.bg, color: status.text, padding: '4px 10px', borderRadius: 20
        }}>
          {status.label}
        </span>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', fontSize: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--mid)' }}>
          <span style={{ width: 40, background: 'rgba(0,0,0,0.05)', borderRadius: 4, textAlign: 'center', padding: '2px 0' }}>
            {project.progress}%
          </span>
          Progress
        </div>
        {project.fileCount && (
          <div style={{ color: 'var(--mid)' }}>
            {project.fileCount} files
          </div>
        )}
      </div>

      {project.deadline && (
        <div style={{
          background: isOverdue ? '#fde8e8' : '#f0f7ee',
          color: isOverdue ? '#c0392b' : '#2d6b2d',
          padding: '0.5rem 0.75rem', borderRadius: 6, marginBottom: '1rem',
          display: 'flex', alignItems: 'center', gap: 6, fontSize: '12px'
        }}>
          <Calendar size={14} />
          {isOverdue ? `Overdue by ${Math.abs(daysLeft)} days` : `Due in ${daysLeft} days`}
        </div>
      )}

      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button onClick={onView} className="btn btn-primary"
          style={{ flex: 1, fontSize: '12px', padding: '8px 12px' }}>
          View Details
        </button>
        <button className="btn btn-secondary"
          style={{ fontSize: '12px', padding: '8px 12px', gap: 4, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <MessageSquare size={14} />
        </button>
      </div>
    </div>
  )
}

function PaymentCard({ invoice }) {
  const statusColors = {
    draft: { bg: '#f0f0f0', text: '#666' },
    sent: { bg: '#fef3e2', text: '#c46c00' },
    paid: { bg: '#e8f5e9', text: '#2e7d32' },
    overdue: { bg: '#fde8e8', text: '#c0392b' },
    cancelled: { bg: '#e8e8e8', text: '#666' }
  }
  const status = statusColors[invoice.status] || statusColors.draft

  return (
    <div className="card" style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div>
        <p style={{ fontSize: '12px', color: 'var(--mid)', margin: 0, marginBottom: '0.25rem' }}>
          {invoice.invoiceNumber}
        </p>
        <p style={{ fontSize: '13px', color: 'var(--ink)', margin: 0, fontWeight: 500 }}>
          ${invoice.total?.toFixed(2) || '0.00'}
        </p>
      </div>
      <span style={{
        fontSize: '11px', fontWeight: 500, textTransform: 'capitalize',
        background: status.bg, color: status.text, padding: '4px 10px', borderRadius: 20
      }}>
        {invoice.status}
      </span>
    </div>
  )
}

function ChatBubble({ message, isAdmin }) {
  return (
    <div style={{
      marginBottom: '0.75rem',
      display: 'flex',
      justifyContent: isAdmin ? 'flex-end' : 'flex-start'
    }}>
      <div style={{
        maxWidth: '70%',
        background: isAdmin ? 'var(--gold)' : '#f0f0f0',
        color: isAdmin ? 'white' : 'var(--ink)',
        padding: '0.75rem 1rem',
        borderRadius: '12px',
        fontSize: '13px'
      }}>
        {message.text}
      </div>
    </div>
  )
}

export default function TaskerDashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [projects, setProjects] = useState([])
  const [invoices, setInvoices] = useState([])
  const [stats, setStats] = useState({ active: 0, completed: 0, revenue: 0, pending: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedProject, setSelectedProject] = useState(null)
  const [chatMessages, setChatMessages] = useState([])

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      console.log('Fetching tasker data...')
      const [projectsRes, invoicesRes] = await Promise.all([
        axios.get('/api/projects?limit=100'),
        axios.get('/api/invoices')
      ])

      console.log('Projects response:', projectsRes.data)
      console.log('Invoices response:', invoicesRes.data)

      const allProjects = projectsRes.data.projects || []
      setProjects(allProjects)
      console.log('Set projects:', allProjects)

      const allInvoices = invoicesRes.data || []
      setInvoices(allInvoices)
      console.log('Set invoices:', allInvoices)

      // Calculate stats
      const active = allProjects.filter(p => p.status === 'in-progress').length
      const completed = allProjects.filter(p => p.status === 'completed').length
      const revenue = allInvoices
        .filter(inv => inv.status === 'paid')
        .reduce((sum, inv) => sum + (inv.total || 0), 0)
      const pending = allInvoices
        .filter(inv => inv.status === 'sent')
        .reduce((sum, inv) => sum + (inv.total || 0), 0)

      setStats({ active, completed, revenue, pending })
    } catch (err) {
      console.error('Error fetching data:', err)
      setError(err.message || 'Failed to load dashboard')
    } finally {
      setLoading(false)
    }
  }

  const handleProjectSelect = (project) => {
    setSelectedProject(project)
    if (project.messages) {
      setChatMessages(project.messages)
    }
  }

  if (loading) {
    return (
      <div style={{ padding: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <p style={{ color: 'var(--mid)', fontSize: '14px' }}>Loading dashboard...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ padding: '2rem' }}>
        <div className="card" style={{ padding: '2rem', background: '#fde8e8', border: '1px solid #c0392b', textAlign: 'center' }}>
          <p style={{ color: '#c0392b', margin: 0, fontSize: '16px', fontWeight: 500 }}>Error loading dashboard</p>
          <p style={{ color: '#c0392b', margin: '0.5rem 0 0 0', fontSize: '14px' }}>{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ margin: 0, marginBottom: '0.5rem', fontSize: '2rem', color: 'var(--ink)' }}>
          Tasker Dashboard
        </h1>
        <p style={{ margin: 0, color: 'var(--mid)', fontSize: '14px' }}>
          Welcome back, {user?.name}. Here's your work overview.
        </p>
      </div>

      {error && (
        <div className="card" style={{ padding: '1rem', background: '#fde8e8', border: '1px solid #c0392b', marginBottom: '2rem' }}>
          <p style={{ color: '#c0392b', margin: 0 }}>Error: {error}</p>
        </div>
      )}

      <div style={{ fontSize: '12px', color: 'var(--mid)', marginBottom: '1rem' }}>
        Found {projects.length} projects and {invoices.length} invoices
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <StatCard icon={Clock} label="Active Tasks" value={stats.active} color="#ff9500" />
        <StatCard icon={CheckCircle} label="Completed" value={stats.completed} color="#4caf50" />
        <StatCard icon={DollarSign} label="Earned" value={`$${stats.revenue.toFixed(2)}`} color="var(--gold)" />
        <StatCard icon={AlertCircle} label="Pending" value={`$${stats.pending.toFixed(2)}`} color="#ff5252" />
      </div>

      {/* Main Content */}
      <div style={{ display: 'grid', gridTemplateColumns: selectedProject ? '1fr 1fr' : '1fr', gap: '2rem', marginBottom: '2rem' }}>
        {/* Tasks Section */}
        <div>
          <h2 style={{ fontSize: '1.25rem', color: 'var(--ink)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Clock size={20} />
            Active Tasks
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {projects.filter(p => p.status !== 'completed').length === 0 ? (
              <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
                <p style={{ color: 'var(--mid)', fontSize: '14px' }}>No active tasks</p>
              </div>
            ) : (
              projects.filter(p => p.status !== 'completed').map(project => (
                <TaskCard
                  key={project._id}
                  project={project}
                  onView={() => handleProjectSelect(project)}
                />
              ))
            )}
          </div>
        </div>

        {/* Project Details & Chat */}
        {selectedProject && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Project Details */}
            <div>
              <h2 style={{ fontSize: '1.25rem', color: 'var(--ink)', marginBottom: '1rem' }}>
                Project Details
              </h2>
              <div className="card" style={{ padding: '1.5rem' }}>
                <div style={{ marginBottom: '1rem' }}>
                  <p style={{ fontSize: '12px', color: 'var(--mid)', margin: 0, marginBottom: '0.25rem' }}>
                    CLIENT
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <User size={16} color="var(--gold)" />
                    <span style={{ color: 'var(--ink)', fontWeight: 500 }}>
                      {selectedProject.client?.name}
                    </span>
                  </div>
                </div>

                {selectedProject.styleGuide && (
                  <div style={{ marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--dust)' }}>
                    <p style={{ fontSize: '12px', color: 'var(--mid)', margin: 0, marginBottom: '0.5rem', textTransform: 'uppercase', fontWeight: 500 }}>
                      STYLE GUIDE
                    </p>
                    <p style={{ fontSize: '13px', color: 'var(--ink)', margin: 0, lineHeight: 1.5 }}>
                      {selectedProject.styleGuide}
                    </p>
                  </div>
                )}

                {selectedProject.clientNotes && (
                  <div>
                    <p style={{ fontSize: '12px', color: 'var(--mid)', margin: 0, marginBottom: '0.5rem', textTransform: 'uppercase', fontWeight: 500 }}>
                      CLIENT NOTES
                    </p>
                    <p style={{ fontSize: '13px', color: 'var(--ink)', margin: 0, lineHeight: 1.5 }}>
                      {selectedProject.clientNotes}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Chat */}
            <div>
              <h2 style={{ fontSize: '1.25rem', color: 'var(--ink)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                <MessageSquare size={20} />
                Chat
              </h2>
              <div className="card" style={{
                padding: '1rem',
                display: 'flex',
                flexDirection: 'column',
                height: '300px',
                background: '#fafafa'
              }}>
                <div style={{ flex: 1, overflowY: 'auto', marginBottom: '1rem' }}>
                  {chatMessages.length === 0 ? (
                    <p style={{ color: 'var(--mid)', fontSize: '12px', textAlign: 'center', marginTop: '2rem' }}>
                      No messages yet
                    </p>
                  ) : (
                    chatMessages.map((msg, i) => (
                      <ChatBubble
                        key={i}
                        message={msg}
                        isAdmin={msg.senderRole === 'admin'}
                      />
                    ))
                  )}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="text"
                    placeholder="Type a message..."
                    style={{
                      flex: 1, padding: '0.75rem', borderRadius: 6,
                      border: '1px solid var(--dust)', fontSize: '12px'
                    }}
                  />
                  <button className="btn btn-primary" style={{ padding: '0.75rem 1.5rem', fontSize: '12px' }}>
                    Send
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Payments Section */}
      <div>
        <h2 style={{ fontSize: '1.25rem', color: 'var(--ink)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
          <DollarSign size={20} />
          Payment Summary
        </h2>
        <div className="card" style={{ padding: '1.5rem' }}>
          {invoices.length === 0 ? (
            <p style={{ color: 'var(--mid)', fontSize: '14px', textAlign: 'center', padding: '2rem 0' }}>
              No invoices yet
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {invoices.slice(0, 5).map(invoice => (
                <PaymentCard key={invoice._id} invoice={invoice} />
              ))}
              {invoices.length > 5 && (
                <p style={{ color: 'var(--mid)', fontSize: '12px', textAlign: 'center', padding: '1rem' }}>
                  +{invoices.length - 5} more invoices
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

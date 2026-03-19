import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../../context/AuthContext'
import { Star, DollarSign, Clock, Check, X } from 'lucide-react'

export default function AdminApplicationsPage() {
  const { projectId } = useParams()
  const { user } = useAuth()
  const [project, setProject] = useState(null)
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedApp, setSelectedApp] = useState(null)
  const [rejectionReason, setRejectionReason] = useState('')

  useEffect(() => {
    fetchData()
  }, [projectId])

  const fetchData = async () => {
    try {
      const [projectRes, appsRes] = await Promise.all([
        axios.get(`/api/projects/${projectId}`),
        axios.get(`/api/workflow/${projectId}/applications`)
      ])
      setProject(projectRes.data)
      setApplications(appsRes.data || [])
    } catch (err) {
      console.error('Error fetching data:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (appId) => {
    try {
      await axios.put(`/api/workflow/applications/${appId}/approve`)
      alert('Application approved!')
      await fetchData()
    } catch (err) {
      alert('Error: ' + (err.response?.data?.message || err.message))
    }
  }

  const handleReject = async (appId) => {
    if (!rejectionReason.trim()) {
      alert('Please provide a rejection reason')
      return
    }
    try {
      await axios.put(`/api/workflow/applications/${appId}/reject`, { rejectionReason })
      alert('Application rejected!')
      setRejectionReason('')
      setSelectedApp(null)
      await fetchData()
    } catch (err) {
      alert('Error: ' + (err.response?.data?.message || err.message))
    }
  }

  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--mid)' }}>Loading...</div>
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.8rem', color: 'var(--ink)', marginBottom: '0.5rem' }}>
        Project: {project?.title}
      </h1>
      <p style={{ color: 'var(--mid)', marginBottom: '2rem' }}>
        Review and approve tasker applications
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
        {/* Applications List */}
        <div>
          <h2 style={{ fontSize: '1.1rem', color: 'var(--ink)', marginBottom: '1rem' }}>
            Applications ({applications.length})
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {applications.length === 0 ? (
              <p style={{ color: 'var(--mid)', fontSize: '13px' }}>No applications yet</p>
            ) : (
              applications.map(app => (
                <div
                  key={app._id}
                  onClick={() => setSelectedApp(app)}
                  style={{
                    padding: '1rem',
                    border: selectedApp?._id === app._id ? '2px solid var(--gold)' : '1px solid var(--dust)',
                    borderRadius: 8,
                    cursor: 'pointer',
                    background: selectedApp?._id === app._id ? 'rgba(184,151,90,0.05)' : 'white',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'start', gap: 8 }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: '50%',
                      background: 'var(--gold)', display: 'flex', alignItems: 'center',
                      justifyContent: 'center', color: 'white', fontSize: '13px',
                      fontWeight: 600, flexShrink: 0
                    }}>
                      {app.tasker?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontSize: '13px', fontWeight: 500, color: 'var(--ink)' }}>
                        {app.tasker?.name}
                      </p>
                      <p style={{ margin: '2px 0 0 0', fontSize: '11px', color: 'var(--mid)' }}>
                        ${app.proposedBid?.amount || 'N/A'}
                      </p>
                      <span style={{
                        display: 'inline-block', marginTop: '4px', padding: '2px 8px',
                        borderRadius: 12, fontSize: '11px', fontWeight: 500,
                        background: app.status === 'pending' ? '#fef3e2' :
                          app.status === 'approved' ? '#e8f5e9' : '#fde8e8',
                        color: app.status === 'pending' ? '#c46c00' :
                          app.status === 'approved' ? '#2e7d32' : '#c0392b'
                      }}>
                        {app.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Details Panel */}
        <div>
          {selectedApp ? (
            <div className="card" style={{ padding: '1.5rem' }}>
              <div style={{ marginBottom: '1rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--ink)', marginBottom: '0.5rem' }}>
                  {selectedApp.tasker?.name}
                </h3>
                <p style={{ margin: 0, fontSize: '12px', color: 'var(--mid)' }}>
                  {selectedApp.tasker?.email}
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--dust)' }}>
                <div>
                  <p style={{ fontSize: '11px', color: 'var(--mid)', textTransform: 'uppercase', fontWeight: 500, margin: 0, marginBottom: '0.25rem' }}>
                    PROPOSED BID
                  </p>
                  <p style={{ fontSize: '1.3rem', color: 'var(--ink)', fontWeight: 600, margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <DollarSign size={18} /> {selectedApp.proposedBid?.amount}
                  </p>
                </div>
                <div>
                  <p style={{ fontSize: '11px', color: 'var(--mid)', textTransform: 'uppercase', fontWeight: 500, margin: 0, marginBottom: '0.25rem' }}>
                    ESTIMATED DAYS
                  </p>
                  <p style={{ fontSize: '1.3rem', color: 'var(--ink)', fontWeight: 600, margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Clock size={18} /> {selectedApp.estimatedDays}
                  </p>
                </div>
              </div>

              {selectedApp.experience && (
                <div style={{ marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--dust)' }}>
                  <p style={{ fontSize: '11px', color: 'var(--mid)', textTransform: 'uppercase', fontWeight: 500, margin: 0, marginBottom: '0.75rem' }}>
                    EXPERIENCE
                  </p>
                  <p style={{ margin: 0, fontSize: '13px', color: 'var(--ink)', lineHeight: 1.5 }}>
                    {selectedApp.experience}
                  </p>
                </div>
              )}

              {selectedApp.coverLetter && (
                <div style={{ marginBottom: '1.5rem' }}>
                  <p style={{ fontSize: '11px', color: 'var(--mid)', textTransform: 'uppercase', fontWeight: 500, margin: 0, marginBottom: '0.75rem' }}>
                    COVER LETTER
                  </p>
                  <p style={{ margin: 0, fontSize: '13px', color: 'var(--ink)', lineHeight: 1.5 }}>
                    {selectedApp.coverLetter}
                  </p>
                </div>
              )}

              {selectedApp.status === 'pending' && (
                <div style={{
                  display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem',
                  paddingTop: '1.5rem', borderTop: '1px solid var(--dust)'
                }}>
                  <div>
                    <button
                      onClick={() => handleApprove(selectedApp._id)}
                      className="btn btn-primary"
                      style={{ width: '100%', gap: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <Check size={16} /> Approve
                    </button>
                  </div>
                  <div>
                    {rejectionReason ? (
                      <div>
                        <input
                          type="text"
                          value={rejectionReason}
                          onChange={e => setRejectionReason(e.target.value)}
                          placeholder="Rejection reason..."
                          className="input"
                          style={{ fontSize: '12px', marginBottom: '0.5rem' }}
                        />
                        <button
                          onClick={() => handleReject(selectedApp._id)}
                          className="btn btn-secondary"
                          style={{ width: '100%', gap: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        >
                          <X size={16} /> Reject
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setRejectionReason('')}
                        className="btn btn-secondary"
                        style={{ width: '100%', gap: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        onMouseEnter={() => setRejectionReason(' ')}
                      >
                        <X size={16} /> Reject
                      </button>
                    )}
                  </div>
                </div>
              )}

              {selectedApp.status === 'approved' && (
                <div style={{ padding: '1rem', background: '#e8f5e9', borderRadius: 8, textAlign: 'center' }}>
                  <p style={{ margin: 0, color: '#2e7d32', fontSize: '13px', fontWeight: 500 }}>
                    ✓ This tasker has been approved
                  </p>
                </div>
              )}

              {selectedApp.status === 'rejected' && (
                <div style={{ padding: '1rem', background: '#fde8e8', borderRadius: 8 }}>
                  <p style={{ margin: 0, color: '#c0392b', fontSize: '13px', fontWeight: 500 }}>
                    Reason: {selectedApp.rejectionReason}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--mid)' }}>
              <p>Select an application to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

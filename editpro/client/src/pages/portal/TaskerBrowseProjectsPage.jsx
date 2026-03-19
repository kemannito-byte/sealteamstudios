import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../../context/AuthContext'
import {
  Search, Filter, Calendar, DollarSign, Users, AlertCircle
} from 'lucide-react'

const SERVICE_OPTIONS = [
  'all', 'wedding', 'portrait', 'product', 'real-estate', 
  'wedding-video', 'corporate-video', 'social-media', 'color-grading', 'other'
]

function ProjectCard({ project, onApply }) {
  const daysLeft = Math.ceil((new Date(project.deadline) - new Date()) / (1000 * 60 * 60 * 24))
  const isRush = project.priority === 'rush'

  return (
    <div className="card" style={{ padding: '1.5rem', cursor: 'pointer', transition: 'all 0.2s' }}
      onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow)'}
      onMouseLeave={e => e.currentTarget.style.boxShadow = ''}>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', color: 'var(--ink)', margin: 0, marginBottom: '0.25rem', fontWeight: 600 }}>
            {project.title}
          </h3>
          <p style={{ fontSize: '12px', color: 'var(--mid)', margin: 0 }}>
            by {project.client?.name}
          </p>
        </div>
        {isRush && (
          <span style={{
            background: '#fef3e2', color: '#c46c00', padding: '4px 10px',
            borderRadius: 20, fontSize: '11px', fontWeight: 500, whiteSpace: 'nowrap'
          }}>
            RUSH
          </span>
        )}
      </div>

      <p style={{ fontSize: '13px', color: 'var(--ink)', margin: '0.75rem 0', lineHeight: 1.5 }}>
        {project.clientNotes && project.clientNotes.substring(0, 100) + (project.clientNotes.length > 100 ? '...' : '')}
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '12px', color: 'var(--mid)' }}>
          <Calendar size={14} />
          {daysLeft} days left
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '12px', color: 'var(--mid)' }}>
          <DollarSign size={14} />
          ${project.pricing?.amount || 'N/A'}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '12px', color: 'var(--mid)' }}>
          <Users size={14} />
          {project.fileCount} files
        </div>
        <div style={{ fontSize: '12px', color: 'var(--mid)', textTransform: 'capitalize' }}>
          {project.service?.replace('-', ' ')}
        </div>
      </div>

      <button onClick={onApply} className="btn btn-primary" style={{ width: '100%', fontSize: '12px', padding: '10px' }}>
        Apply Now
      </button>
    </div>
  )
}

function ApplicationModal({ project, isOpen, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    proposedBid: '',
    coverLetter: '',
    estimatedDays: '',
    experience: ''
  })

  if (!isOpen) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(formData)
    setFormData({ proposedBid: '', coverLetter: '', estimatedDays: '', experience: '' })
  }

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center',
      justifyContent: 'center', zIndex: 1000
    }}>
      <div className="card" style={{ padding: '2rem', maxWidth: '500px', width: '90%', maxHeight: '90vh', overflowY: 'auto' }}>
        <h2 style={{ margin: 0, marginBottom: '1rem', color: 'var(--ink)' }}>
          Apply for {project.title}
        </h2>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ fontSize: '12px', color: 'var(--mid)', textTransform: 'uppercase', fontWeight: 500, marginBottom: '0.5rem', display: 'block' }}>
              Proposed Bid ($)
            </label>
            <input
              type="number"
              step="0.01"
              value={formData.proposedBid}
              onChange={e => setFormData({ ...formData, proposedBid: e.target.value })}
              placeholder="Enter your bid amount"
              className="input"
              required
            />
          </div>

          <div>
            <label style={{ fontSize: '12px', color: 'var(--mid)', textTransform: 'uppercase', fontWeight: 500, marginBottom: '0.5rem', display: 'block' }}>
              Estimated Delivery (days)
            </label>
            <input
              type="number"
              value={formData.estimatedDays}
              onChange={e => setFormData({ ...formData, estimatedDays: e.target.value })}
              placeholder="How many days to complete?"
              className="input"
              required
            />
          </div>

          <div>
            <label style={{ fontSize: '12px', color: 'var(--mid)', textTransform: 'uppercase', fontWeight: 500, marginBottom: '0.5rem', display: 'block' }}>
              Your Experience
            </label>
            <textarea
              value={formData.experience}
              onChange={e => setFormData({ ...formData, experience: e.target.value })}
              placeholder="Tell us about your relevant experience..."
              className="input"
              rows="3"
              style={{ resize: 'none' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '12px', color: 'var(--mid)', textTransform: 'uppercase', fontWeight: 500, marginBottom: '0.5rem', display: 'block' }}>
              Cover Letter
            </label>
            <textarea
              value={formData.coverLetter}
              onChange={e => setFormData({ ...formData, coverLetter: e.target.value })}
              placeholder="Why should you be selected for this project?"
              className="input"
              rows="4"
              style={{ resize: 'none' }}
              required
            />
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
            <button type="button" onClick={onClose} className="btn btn-secondary" style={{ padding: '10px 20px' }}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" style={{ padding: '10px 20px' }}>
              Submit Application
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function TaskerBrowseProjectsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [serviceFilter, setServiceFilter] = useState('all')
  const [selectedProject, setSelectedProject] = useState(null)
  const [showApplicationModal, setShowApplicationModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    try {
      const res = await axios.get('/api/workflow/available')
      setProjects(res.data || [])
    } catch (err) {
      console.error('Error fetching projects:', err)
    } finally {
      setLoading(false)
    }
  }

  const filtered = projects.filter(p =>
    (!search || p.title?.toLowerCase().includes(search.toLowerCase())) &&
    (serviceFilter === 'all' || p.service === serviceFilter)
  )

  const handleApplyClick = (project) => {
    setSelectedProject(project)
    setShowApplicationModal(true)
  }

  const handleSubmitApplication = async (formData) => {
    setSubmitting(true)
    try {
      await axios.post(`/api/workflow/${selectedProject._id}/apply`, formData)
      setShowApplicationModal(false)
      setSelectedProject(null)
      // Refresh projects
      await fetchProjects()
      // Show success message
      alert('Application submitted successfully!')
    } catch (err) {
      alert('Error submitting application: ' + (err.response?.data?.message || err.message))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ padding: 'clamp(1.5rem, 3vw, 2.5rem)' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ margin: 0, marginBottom: '0.5rem', fontSize: '2rem', color: 'var(--ink)' }}>
          Available Projects
        </h1>
        <p style={{ margin: 0, color: 'var(--mid)', fontSize: '14px' }}>
          Browse and apply for projects you'd like to work on
        </p>
      </div>

      {/* Filters */}
      <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 250 }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--dust)' }} />
            <input
              className="input"
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search projects…"
              style={{ paddingLeft: 36 }}
            />
          </div>
          <select
            value={serviceFilter}
            onChange={e => setServiceFilter(e.target.value)}
            className="input"
            style={{ flex: 1, minWidth: 200 }}
          >
            {SERVICE_OPTIONS.map(s => (
              <option key={s} value={s}>{s === 'all' ? 'All Services' : s.replace('-', ' ')}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--mid)' }}>
          <p>Loading projects...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
          <AlertCircle size={32} style={{ margin: '0 auto 1rem', color: 'var(--dust)' }} />
          <p style={{ color: 'var(--mid)', fontSize: '14px' }}>No projects available matching your filters</p>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
          gap: '1.5rem'
        }}>
          {filtered.map(project => (
            <ProjectCard
              key={project._id}
              project={project}
              onApply={() => handleApplyClick(project)}
            />
          ))}
        </div>
      )}

      <ApplicationModal
        project={selectedProject}
        isOpen={showApplicationModal}
        onClose={() => { setShowApplicationModal(false); setSelectedProject(null) }}
        onSubmit={handleSubmitApplication}
      />
    </div>
  )
}

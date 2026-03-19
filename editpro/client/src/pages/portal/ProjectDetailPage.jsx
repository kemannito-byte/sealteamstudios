import { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../../context/AuthContext'
import ChatInterface from '../../components/ChatInterface'
import toast from 'react-hot-toast'
import { useDropzone } from 'react-dropzone'
import { Upload, Download, MessageSquare, RefreshCw, ChevronLeft, AlertTriangle } from 'lucide-react'

const TABS = ['Overview', 'Files', 'Messages', 'Revisions']

function ProgressBar({ progress }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '12px' }}>
        <span style={{ color: 'var(--mid)' }}>Completion</span>
        <span style={{ fontWeight: 500, color: progress === 100 ? 'var(--success)' : 'var(--ink)' }}>{progress}%</span>
      </div>
      <div style={{ height: 6, background: 'var(--cream)', borderRadius: 6, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${progress}%`, background: progress === 100 ? 'var(--success)' : 'linear-gradient(90deg, var(--gold), var(--gold-light))', transition: 'width 0.8s ease', borderRadius: 6 }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
        {[0, 25, 50, 75, 100].map(m => (
          <div key={m} style={{ textAlign: 'center' }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: progress >= m ? 'var(--gold)' : 'var(--cream)', margin: '0 auto 3px', border: progress >= m ? 'none' : '1px solid var(--dust)' }} />
            <span style={{ fontSize: '9px', color: 'var(--dust)' }}>{m}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function ProjectDetailPage({ admin }) {
  const { id } = useParams()
  const { user } = useAuth()
  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('Overview')
  const [msg, setMsg] = useState('')
  const [revNote, setRevNote] = useState('')
  const [sendingMsg, setSendingMsg] = useState(false)
  const [uploading, setUploading] = useState(false)
  const messagesEndRef = useRef(null)

  const fetch = () => {
    axios.get(`/api/projects/${id}`)
      .then(r => setProject(r.data))
      .catch(() => toast.error('Failed to load project'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetch() }, [id])
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [project?.messages])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: async (files) => {
      if (!files.length) return
      setUploading(true)
      const fd = new FormData()
      files.forEach(f => fd.append('files', f))
      try {
        await axios.post(`/api/upload/raw/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        toast.success(`${files.length} file${files.length > 1 ? 's' : ''} uploaded`)
        fetch()
      } catch { toast.error('Upload failed') }
      finally { setUploading(false) }
    }
  })

  const sendMessage = async () => {
    if (!msg.trim()) return
    setSendingMsg(true)
    try {
      await axios.post(`/api/projects/${id}/messages`, { text: msg })
      setMsg('')
      fetch()
    } catch { toast.error('Failed to send') }
    finally { setSendingMsg(false) }
  }

  const requestRevision = async () => {
    if (!revNote.trim()) return toast.error('Please describe what needs to be revised')
    try {
      await axios.post(`/api/projects/${id}/revisions`, { notes: revNote })
      toast.success('Revision requested')
      setRevNote('')
      fetch()
    } catch (e) { toast.error(e.response?.data?.message || 'Failed') }
  }

  const updateStatus = async (status, progress) => {
    try {
      await axios.put(`/api/projects/${id}`, { status, ...(progress !== undefined && { progress }) })
      toast.success('Project updated')
      fetch()
    } catch { toast.error('Update failed') }
  }

  if (loading) return (
    <div style={{ padding: '2.5rem' }}>
      {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: 40, marginBottom: 12, borderRadius: 8 }} />)}
    </div>
  )
  if (!project) return <div style={{ padding: '2.5rem', color: 'var(--mid)' }}>Project not found</div>

  const isExpired = project.downloadExpiry && new Date() > new Date(project.downloadExpiry)
  const base = admin ? '/admin' : '/portal'

  return (
    <div style={{ padding: 'clamp(1.5rem, 3vw, 2.5rem)', maxWidth: 1100 }}>
      {/* Back */}
      <Link to={`${base}/projects`} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '13px', color: 'var(--mid)', marginBottom: '1.5rem' }}>
        <ChevronLeft size={15} /> All Projects
      </Link>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', marginBottom: '6px' }}>{project.title}</h2>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <span className={`badge badge-${project.status}`}>{project.status.replace('-', ' ')}</span>
            <span style={{ fontSize: '12px', color: 'var(--mid)', textTransform: 'capitalize' }}>{project.service?.replace(/-/g, ' ')}</span>
            <span style={{ fontSize: '12px', color: 'var(--mid)' }}>·</span>
            <span style={{ fontSize: '12px', color: 'var(--mid)', textTransform: 'capitalize' }}>{project.type}</span>
            {project.priority === 'rush' && <span className="badge" style={{ background: '#fef3e2', color: '#c46c00' }}>Rush</span>}
          </div>
        </div>
        {admin && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {['received', 'in-progress', 'review', 'completed'].map(s => (
              <button key={s} onClick={() => updateStatus(s, s === 'completed' ? 100 : s === 'in-progress' ? 50 : s === 'review' ? 75 : 0)}
                className={`btn btn-sm ${project.status === s ? 'btn-primary' : 'btn-ghost'}`}
                style={{ textTransform: 'capitalize' }}>
                {s.replace('-', ' ')}
              </button>
            ))}
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '1.5rem' }}>
        {/* Main */}
        <div>
          {/* Tabs */}
          <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid var(--cream)', marginBottom: '1.5rem' }}>
            {TABS.map(t => (
              <button key={t} onClick={() => setTab(t)} style={{
                padding: '10px 20px', background: 'none', border: 'none',
                borderBottom: tab === t ? '2px solid var(--gold)' : '2px solid transparent',
                color: tab === t ? 'var(--ink)' : 'var(--mid)',
                fontSize: '13px', fontWeight: tab === t ? 500 : 400,
                cursor: 'pointer', transition: 'all 0.15s',
              }}>{t}</button>
            ))}
          </div>

          {/* Overview */}
          {tab === 'Overview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="card card-body">
                <h4 style={{ fontFamily: 'var(--font-body)', fontWeight: 500, marginBottom: '1rem' }}>Progress</h4>
                <ProgressBar progress={project.progress || 0} />
              </div>
              {project.styleGuide && (
                <div className="card card-body">
                  <h4 style={{ fontFamily: 'var(--font-body)', fontWeight: 500, marginBottom: '0.5rem' }}>Style Guide</h4>
                  <p style={{ fontSize: '14px', color: 'var(--ink-3)', lineHeight: 1.7 }}>{project.styleGuide}</p>
                </div>
              )}
              {project.clientNotes && (
                <div className="card card-body">
                  <h4 style={{ fontFamily: 'var(--font-body)', fontWeight: 500, marginBottom: '0.5rem' }}>Client Notes</h4>
                  <p style={{ fontSize: '14px', color: 'var(--ink-3)', lineHeight: 1.7 }}>{project.clientNotes}</p>
                </div>
              )}
              {admin && project.editorNotes && (
                <div className="card card-body" style={{ border: '1px solid var(--gold-light)', background: 'var(--gold-pale)' }}>
                  <h4 style={{ fontFamily: 'var(--font-body)', fontWeight: 500, marginBottom: '0.5rem', color: 'var(--gold)' }}>Editor Notes</h4>
                  <p style={{ fontSize: '14px', color: 'var(--ink-3)', lineHeight: 1.7 }}>{project.editorNotes}</p>
                </div>
              )}
            </div>
          )}

          {/* Files */}
          {tab === 'Files' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* Upload drop zone */}
              {['received', 'in-progress'].includes(project.status) && !admin && (
                <div {...getRootProps()} style={{
                  border: `2px dashed ${isDragActive ? 'var(--gold)' : 'var(--dust)'}`,
                  background: isDragActive ? 'var(--gold-pale)' : 'var(--cream)',
                  borderRadius: 12, padding: '2.5rem', textAlign: 'center', cursor: 'pointer',
                  transition: 'all 0.2s'
                }}>
                  <input {...getInputProps()} />
                  <Upload size={32} color={isDragActive ? 'var(--gold)' : 'var(--dust)'} style={{ margin: '0 auto 12px' }} />
                  <p style={{ fontSize: '14px', fontWeight: 500, color: 'var(--ink-3)', marginBottom: 4 }}>
                    {uploading ? 'Uploading…' : isDragActive ? 'Drop files here' : 'Drop raw files here or click to browse'}
                  </p>
                  <p style={{ fontSize: '12px', color: 'var(--dust)' }}>RAW, JPG, TIFF, MP4, MOV, ProRes supported</p>
                </div>
              )}

              {/* Raw files */}
              <div className="card card-body">
                <h4 style={{ fontFamily: 'var(--font-body)', fontWeight: 500, marginBottom: '1rem' }}>Raw Files ({project.rawFiles?.length || 0})</h4>
                {!project.rawFiles?.length ? (
                  <p style={{ fontSize: '13px', color: 'var(--dust)', fontStyle: 'italic' }}>No files uploaded yet</p>
                ) : project.rawFiles.map((f, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0', borderBottom: '1px solid var(--cream)', fontSize: '13px' }}>
                    <span style={{ flex: 1, color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.originalName}</span>
                    <span style={{ color: 'var(--mid)', flexShrink: 0 }}>{(f.size / 1024 / 1024).toFixed(1)} MB</span>
                  </div>
                ))}
              </div>

              {/* Delivered files */}
              {project.deliveredFiles?.length > 0 && (
                <div className="card card-body" style={{ border: isExpired ? '1px solid var(--dust)' : '1px solid var(--gold-light)', background: isExpired ? 'var(--cream)' : 'var(--gold-pale)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h4 style={{ fontFamily: 'var(--font-body)', fontWeight: 500 }}>
                      Delivered Files ({project.deliveredFiles.length})
                    </h4>
                    {isExpired && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '12px', color: 'var(--danger)' }}>
                        <AlertTriangle size={14} /> Expired
                      </div>
                    )}
                    {!isExpired && project.downloadExpiry && (
                      <p style={{ fontSize: '11px', color: 'var(--mid)' }}>
                        Available until {new Date(project.downloadExpiry).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  {project.deliveredFiles.map((f, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0', borderBottom: '1px solid rgba(184,151,90,0.15)' }}>
                      <Download size={14} color="var(--gold)" style={{ flexShrink: 0 }} />
                      <span style={{ flex: 1, fontSize: '13px', color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.originalName}</span>
                      {!isExpired && (
                        <a href={`/api/upload/download/${id}/${f.filename}`} download className="btn btn-sm btn-secondary">
                          Download
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Messages */}
          {tab === 'Messages' && (
            <div>
              <ChatInterface
                projectId={id}
                conversationType={admin ? 'admin-tasker' : 'client-admin'}
                currentUserId={user?._id}
                currentUserRole={user?.role}
              />
            </div>
          )}

          {/* Revisions */}
          {tab === 'Revisions' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="card card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h4 style={{ fontFamily: 'var(--font-body)', fontWeight: 500 }}>Revision History</h4>
                  <span style={{ fontSize: '12px', color: 'var(--mid)' }}>
                    {project.revisions?.length || 0} / {project.revisionsAllowed} used
                  </span>
                </div>
                {!project.revisions?.length ? (
                  <p style={{ fontSize: '13px', color: 'var(--dust)', fontStyle: 'italic' }}>No revisions requested yet</p>
                ) : project.revisions.map((r, i) => (
                  <div key={i} style={{ padding: '1rem', background: 'var(--cream)', borderRadius: 8, marginBottom: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span style={{ fontSize: '12px', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--mid)' }}>Revision #{i + 1}</span>
                      <span className={`badge badge-${r.status}`}>{r.status}</span>
                    </div>
                    <p style={{ fontSize: '13px', color: 'var(--ink-3)', lineHeight: 1.6 }}>{r.notes}</p>
                    <p style={{ fontSize: '11px', color: 'var(--dust)', marginTop: 6 }}>{new Date(r.createdAt).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>

              {project.status === 'review' && !admin && project.revisions?.length < project.revisionsAllowed && (
                <div className="card card-body">
                  <h4 style={{ fontFamily: 'var(--font-body)', fontWeight: 500, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <RefreshCw size={16} color="var(--gold)" /> Request Revision
                  </h4>
                  <textarea className="input" value={revNote} onChange={e => setRevNote(e.target.value)}
                    placeholder="Describe what needs to be changed…" rows={4} style={{ resize: 'vertical', marginBottom: 12 }} />
                  <button onClick={requestRevision} className="btn btn-primary" disabled={!revNote.trim()}>
                    Submit Revision Request
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card card-body">
            <h4 style={{ fontFamily: 'var(--font-body)', fontWeight: 500, marginBottom: '1rem', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--mid)' }}>Details</h4>
            {[
              { label: 'Status', val: <span className={`badge badge-${project.status}`}>{project.status.replace('-', ' ')}</span> },
              { label: 'Files', val: project.fileCount || 0 },
              { label: 'Revisions', val: `${project.revisions?.length || 0} / ${project.revisionsAllowed}` },
              { label: 'Priority', val: <span style={{ textTransform: 'capitalize' }}>{project.priority}</span> },
              ...(project.deadline ? [{ label: 'Deadline', val: new Date(project.deadline).toLocaleDateString() }] : []),
              ...(project.deliveredAt ? [{ label: 'Delivered', val: new Date(project.deliveredAt).toLocaleDateString() }] : []),
              { label: 'Created', val: new Date(project.createdAt).toLocaleDateString() },
            ].map(({ label, val }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--cream)', fontSize: '13px' }}>
                <span style={{ color: 'var(--mid)' }}>{label}</span>
                <span style={{ color: 'var(--ink)', fontWeight: 400 }}>{val}</span>
              </div>
            ))}
          </div>

          {project.pricing?.amount > 0 && (
            <div className="card card-body" style={{ background: 'var(--gold-pale)', border: '1px solid var(--gold-light)' }}>
              <p style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--gold)', marginBottom: 6 }}>Pricing</p>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--ink)' }}>${project.pricing.amount}</p>
              <p style={{ fontSize: '11px', color: 'var(--mid)', textTransform: 'capitalize' }}>{project.pricing.model?.replace('-', ' ')}</p>
            </div>
          )}

          {admin && project.client && (
            <div className="card card-body">
              <p style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--mid)', marginBottom: '0.75rem' }}>Client</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 500, color: 'var(--white)', flexShrink: 0 }}>
                  {project.client.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p style={{ fontSize: '13px', fontWeight: 500 }}>{project.client.name}</p>
                  <p style={{ fontSize: '11px', color: 'var(--mid)' }}>{project.client.email}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

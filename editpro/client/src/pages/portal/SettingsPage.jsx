import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import axios from 'axios'
import toast from 'react-hot-toast'
import { User, Lock, Bell } from 'lucide-react'

const TABS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'password', label: 'Password', icon: Lock },
  { id: 'notifications', label: 'Notifications', icon: Bell },
]

export default function SettingsPage() {
  const { user, updateUser } = useAuth()
  const [tab, setTab] = useState('profile')
  const [profile, setProfile] = useState({ name: user?.name || '', business: user?.business || '', phone: user?.phone || '', website: user?.website || '', styleNotes: user?.styleNotes || '' })
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' })
  const [notifications, setNotifications] = useState(user?.notifications || { email: true, projectUpdates: true, invoices: true })
  const [saving, setSaving] = useState(false)

  const saveProfile = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const { data } = await axios.put('/api/auth/profile', profile)
      updateUser(data)
      toast.success('Profile saved')
    } catch { toast.error('Save failed') }
    finally { setSaving(false) }
  }

  const savePassword = async (e) => {
    e.preventDefault()
    if (passwords.newPassword !== passwords.confirm) return toast.error('Passwords do not match')
    if (passwords.newPassword.length < 8) return toast.error('Password must be at least 8 characters')
    setSaving(true)
    try {
      await axios.put('/api/auth/password', { currentPassword: passwords.currentPassword, newPassword: passwords.newPassword })
      toast.success('Password updated')
      setPasswords({ currentPassword: '', newPassword: '', confirm: '' })
    } catch (e) { toast.error(e.response?.data?.message || 'Update failed') }
    finally { setSaving(false) }
  }

  const saveNotifications = async () => {
    setSaving(true)
    try {
      const { data } = await axios.put('/api/auth/profile', { notifications })
      updateUser(data)
      toast.success('Preferences saved')
    } catch { toast.error('Failed') }
    finally { setSaving(false) }
  }

  return (
    <div style={{ padding: 'clamp(1.5rem, 3vw, 2.5rem)', maxWidth: 720 }}>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', marginBottom: '2rem' }}>Settings</h2>

      {/* Tab nav */}
      <div style={{ display: 'flex', gap: 4, marginBottom: '2rem', borderBottom: '1px solid var(--cream)', paddingBottom: 0 }}>
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)} style={{
            display: 'flex', alignItems: 'center', gap: 7, padding: '10px 18px',
            background: 'none', border: 'none',
            borderBottom: tab === id ? '2px solid var(--gold)' : '2px solid transparent',
            color: tab === id ? 'var(--ink)' : 'var(--mid)',
            fontSize: '13px', fontWeight: tab === id ? 500 : 400,
            cursor: 'pointer', transition: 'all 0.15s',
          }}>
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>

      {/* Profile */}
      {tab === 'profile' && (
        <form onSubmit={saveProfile} className="card card-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Avatar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', fontWeight: 500, color: 'var(--white)', flexShrink: 0 }}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <p style={{ fontSize: '14px', fontWeight: 500 }}>{user?.name}</p>
              <p style={{ fontSize: '12px', color: 'var(--mid)' }}>{user?.email} · <span style={{ textTransform: 'capitalize' }}>{user?.plan} plan</span></p>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>Full name</label>
              <input className="input" value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label>Business name</label>
              <input className="input" value={profile.business} onChange={e => setProfile(p => ({ ...p, business: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input className="input" value={profile.phone} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Website</label>
              <input className="input" value={profile.website} onChange={e => setProfile(p => ({ ...p, website: e.target.value }))} placeholder="https://" />
            </div>
          </div>
          <div className="form-group">
            <label>Your editing style notes</label>
            <textarea className="input" value={profile.styleNotes} onChange={e => setProfile(p => ({ ...p, styleNotes: e.target.value }))}
              placeholder="Describe your general style, software preferences, output formats you need…"
              rows={4} style={{ resize: 'vertical' }} />
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving} style={{ alignSelf: 'flex-start' }}>
            {saving ? 'Saving…' : 'Save profile'}
          </button>
        </form>
      )}

      {/* Password */}
      {tab === 'password' && (
        <form onSubmit={savePassword} className="card card-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-group">
            <label>Current password</label>
            <input className="input" type="password" value={passwords.currentPassword} onChange={e => setPasswords(p => ({ ...p, currentPassword: e.target.value }))} required />
          </div>
          <div className="form-group">
            <label>New password</label>
            <input className="input" type="password" value={passwords.newPassword} onChange={e => setPasswords(p => ({ ...p, newPassword: e.target.value }))} required minLength={8} />
          </div>
          <div className="form-group">
            <label>Confirm new password</label>
            <input className="input" type="password" value={passwords.confirm} onChange={e => setPasswords(p => ({ ...p, confirm: e.target.value }))} required />
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving} style={{ alignSelf: 'flex-start' }}>
            {saving ? 'Updating…' : 'Update password'}
          </button>
        </form>
      )}

      {/* Notifications */}
      {tab === 'notifications' && (
        <div className="card card-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {[
            { key: 'email', label: 'Email notifications', desc: 'Receive updates via email' },
            { key: 'projectUpdates', label: 'Project updates', desc: 'Get notified when your project status changes' },
            { key: 'invoices', label: 'Invoice reminders', desc: 'Payment due dates and invoice status' },
          ].map(({ key, label, desc }) => (
            <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'var(--paper)', borderRadius: 8 }}>
              <div>
                <p style={{ fontSize: '14px', fontWeight: 500, color: 'var(--ink)' }}>{label}</p>
                <p style={{ fontSize: '12px', color: 'var(--mid)' }}>{desc}</p>
              </div>
              <button onClick={() => setNotifications(n => ({ ...n, [key]: !n[key] }))}
                style={{
                  width: 44, height: 24, borderRadius: 12, background: notifications[key] ? 'var(--gold)' : 'var(--dust)',
                  border: 'none', cursor: 'pointer', position: 'relative', transition: 'background 0.2s', flexShrink: 0
                }}>
                <span style={{
                  display: 'block', width: 18, height: 18, borderRadius: '50%', background: 'var(--white)',
                  position: 'absolute', top: 3, left: notifications[key] ? 23 : 3,
                  transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                }} />
              </button>
            </div>
          ))}
          <button onClick={saveNotifications} className="btn btn-primary" disabled={saving} style={{ alignSelf: 'flex-start', marginTop: '0.5rem' }}>
            {saving ? 'Saving…' : 'Save preferences'}
          </button>
        </div>
      )}
    </div>
  )
}

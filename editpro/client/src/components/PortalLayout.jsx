import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, FolderOpen, FileText, Settings,
  LogOut, ChevronLeft, ChevronRight, Plus, Shield, CheckSquare, Briefcase, MessageCircle,
  CreditCard, AlertCircle, Wallet
} from 'lucide-react'

export default function PortalLayout({ admin, tasker }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const base = admin ? '/admin' : tasker ? '/tasker' : '/portal'

  let navItems = []
  
  if (admin) {
    navItems = [
      { to: base, label: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: `${base}/projects`, label: 'All Projects', icon: FolderOpen },
      { to: `${base}/tasks`, label: 'Tasker Dashboard', icon: CheckSquare },
      { to: `${base}/payments`, label: 'Payments', icon: CreditCard },
      { to: `${base}/disputes-center`, label: 'Disputes', icon: AlertCircle },
      { to: `${base}/messages`, label: 'Messages', icon: MessageCircle },
      { to: `${base}/invoices`, label: 'Invoices', icon: FileText },
      { to: `${base}/settings`, label: 'Settings', icon: Settings },
    ]
  } else if (tasker) {
    navItems = [
      { to: base, label: 'Browse Projects', icon: Briefcase, end: true },
      { to: `${base}/my-projects`, label: 'My Projects', icon: FolderOpen },
      { to: `${base}/wallet`, label: 'Wallet', icon: Wallet },
      { to: `${base}/disputes`, label: 'Disputes', icon: AlertCircle },
      { to: `${base}/messages`, label: 'Messages', icon: MessageCircle },
      { to: `${base}/settings`, label: 'Settings', icon: Settings },
    ]
  } else {
    navItems = [
      { to: base, label: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: `${base}/projects`, label: 'My Projects', icon: FolderOpen },
      { to: `${base}/payments`, label: 'Payments', icon: CreditCard },
      { to: `${base}/disputes`, label: 'Disputes', icon: AlertCircle },
      { to: `${base}/messages`, label: 'Messages', icon: MessageCircle },
      { to: `${base}/invoices`, label: 'Invoices', icon: FileText },
      { to: `${base}/settings`, label: 'Settings', icon: Settings },
    ]
  }

  const handleLogout = () => { logout(); navigate('/') }

  const sideW = collapsed ? 64 : 240

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--paper)' }}>
      {/* Sidebar */}
      <aside style={{
        width: sideW, minWidth: sideW, background: 'var(--ink)',
        display: 'flex', flexDirection: 'column',
        position: 'sticky', top: 0, height: '100vh',
        transition: 'width 0.25s ease, min-width 0.25s ease',
        overflow: 'hidden',
      }}>
        {/* Logo */}
        <div style={{
          padding: collapsed ? '20px 0' : '20px 20px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'space-between',
          minHeight: 68,
        }}>
          {!collapsed && (
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', color: 'var(--white)', letterSpacing: '0.06em' }}>
              Edit<span style={{ color: 'var(--gold)' }}>Pro</span>
            </span>
          )}
          {collapsed && <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: 'var(--gold)' }}>E</span>}
          <button onClick={() => setCollapsed(!collapsed)}
            style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', cursor: 'pointer', padding: '4px', display: 'flex' }}>
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {/* Admin badge */}
        {admin && !collapsed && (
          <div style={{ margin: '12px 16px 0', background: 'rgba(184,151,90,0.15)', border: '1px solid rgba(184,151,90,0.25)', borderRadius: 6, padding: '6px 10px', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Shield size={12} color="var(--gold)" />
            <span style={{ fontSize: '11px', color: 'var(--gold)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Admin</span>
          </div>
        )}

        {/* Tasker badge */}
        {tasker && !collapsed && (
          <div style={{ margin: '12px 16px 0', background: 'rgba(76,175,80,0.15)', border: '1px solid rgba(76,175,80,0.25)', borderRadius: 6, padding: '6px 10px', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Briefcase size={12} color="#4caf50" />
            <span style={{ fontSize: '11px', color: '#4caf50', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Tasker</span>
          </div>
        )}

        {/* New project button */}
        {!admin && !collapsed && (
          <div style={{ padding: '16px 16px 8px' }}>
            <NavLink to="/portal/projects/new" className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center', gap: 6, fontSize: '12px', padding: '9px' }}>
              <Plus size={14} /> New Project
            </NavLink>
          </div>
        )}

        {/* Nav links */}
        <nav style={{ flex: 1, padding: '8px 0', overflowY: 'auto' }}>
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 10,
              padding: collapsed ? '12px 0' : '11px 20px',
              justifyContent: collapsed ? 'center' : 'flex-start',
              color: isActive ? 'var(--white)' : 'rgba(196,191,181,0.55)',
              borderLeft: isActive ? '3px solid var(--gold)' : '3px solid transparent',
              background: isActive ? 'rgba(184,151,90,0.1)' : 'transparent',
              fontSize: '13px', fontWeight: 400, transition: 'all 0.15s',
              textDecoration: 'none',
            })}>
              <Icon size={16} style={{ flexShrink: 0 }} />
              {!collapsed && label}
            </NavLink>
          ))}
        </nav>

        {/* User + logout */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: collapsed ? '16px 0' : '16px' }}>
          {!collapsed && user && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <div style={{
                width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
                background: 'var(--gold)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '13px', fontWeight: 500, color: 'var(--white)'
              }}>
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <div style={{ minWidth: 0 }}>
                <p style={{ fontSize: '13px', color: 'var(--white)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name}</p>
                <p style={{ fontSize: '11px', color: 'rgba(196,191,181,0.5)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</p>
              </div>
            </div>
          )}
          <button onClick={handleLogout} style={{
            display: 'flex', alignItems: 'center', gap: 8,
            background: 'none', border: 'none', color: 'rgba(196,191,181,0.4)',
            fontSize: '12px', cursor: 'pointer', padding: collapsed ? '8px 0' : '8px 4px',
            justifyContent: collapsed ? 'center' : 'flex-start', width: '100%',
            transition: 'color 0.15s'
          }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--gold)'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(196,191,181,0.4)'}>
            <LogOut size={15} />
            {!collapsed && 'Sign out'}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, minWidth: 0, overflowX: 'hidden' }}>
        <Outlet />
      </main>
    </div>
  )
}

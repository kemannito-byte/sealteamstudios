import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'

// Public pages
import HomePage from './pages/HomePage'
import { ServicesPage, HowItWorksPage, PricingPage, AboutPage } from './pages/ServicesPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'

// Portal pages
import PortalLayout from './components/PortalLayout'
import DashboardPage from './pages/portal/DashboardPage'
import ProjectsPage from './pages/portal/ProjectsPage'
import ProjectDetailPage from './pages/portal/ProjectDetailPage'
import NewProjectPage from './pages/portal/NewProjectPage'
import InvoicesPage from './pages/portal/InvoicesPage'
import SettingsPage from './pages/portal/SettingsPage'
import AdminProjectsPage from './pages/portal/AdminProjectsPage'
import TaskerDashboardPage from './pages/portal/TaskerDashboardPage'
import TaskerBrowseProjectsPage from './pages/portal/TaskerBrowseProjectsPage'
import AdminApplicationsPage from './pages/portal/AdminApplicationsPage'
import MessagesPage from './pages/MessagesPage'
import ClientPaymentDashboard from './pages/portal/ClientPaymentDashboard'
import AdminPaymentDashboard from './pages/portal/AdminPaymentDashboard'
import TaskerWalletDashboard from './pages/portal/TaskerWalletDashboard'
import DisputeCenter from './pages/portal/DisputeCenter'

function PrivateRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--gold)' }}>Loading…</div>
  return user ? children : <Navigate to="/login" replace />
}

function AdminRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'admin') return <Navigate to="/portal" replace />
  return children
}

function TaskerRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'tasker') return <Navigate to="/portal" replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{
          style: { fontFamily: 'var(--font-body)', fontSize: '14px', borderRadius: '8px' },
          success: { iconTheme: { primary: '#b8975a', secondary: '#fff' } }
        }} />
        <Routes>
          {/* Public */}
          <Route path="/" element={<HomePage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Client Portal */}
          <Route path="/portal" element={<PrivateRoute><PortalLayout /></PrivateRoute>}>
            <Route index element={<DashboardPage />} />
            <Route path="projects" element={<ProjectsPage />} />
            <Route path="projects/new" element={<NewProjectPage />} />
            <Route path="projects/:id" element={<ProjectDetailPage />} />
            <Route path="messages" element={<MessagesPage />} />
            <Route path="invoices" element={<InvoicesPage />} />
            <Route path="payments" element={<ClientPaymentDashboard />} />
            <Route path="disputes" element={<DisputeCenter />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          {/* Admin */}
          <Route path="/admin" element={<AdminRoute><PortalLayout admin /></AdminRoute>}>
            <Route index element={<DashboardPage admin />} />
            <Route path="projects" element={<AdminProjectsPage />} />
            <Route path="projects/:id" element={<ProjectDetailPage admin />} />
            <Route path="projects/:projectId/applications" element={<AdminApplicationsPage />} />
            <Route path="messages" element={<MessagesPage />} />
            <Route path="invoices" element={<InvoicesPage admin />} />
            <Route path="payments" element={<AdminPaymentDashboard />} />
            <Route path="disputes-center" element={<DisputeCenter />} />
            <Route path="tasks" element={<TaskerDashboardPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          {/* Tasker */}
          <Route path="/tasker" element={<PrivateRoute><PortalLayout tasker /></PrivateRoute>}>
            <Route index element={<TaskerBrowseProjectsPage />} />
            <Route path="projects" element={<TaskerBrowseProjectsPage />} />
            <Route path="my-projects" element={<ProjectsPage />} />
            <Route path="wallet" element={<TaskerWalletDashboard />} />
            <Route path="disputes" element={<DisputeCenter />} />
            <Route path="messages" element={<MessagesPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

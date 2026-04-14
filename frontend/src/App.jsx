import './App.css'
import Dashboard from './pages/Dashboard'
import ClinicInfoLayout from "./pages/clinic-info/ClinicInfoLayout"
import ClinicDetails from "./pages/clinic-info/ClinicDetails"
import ClinicAISetup from './pages/clinic-info/ClinicAiSetup'
import ClinicStaff from "./pages/clinic-info/ClinicStaff"
import ClinicCommunications from "./pages/clinic-info/ClinicCommunications"
import AutomationEmail from './pages/clinic-info/AutomationEmail'
import AppointmentTesting from "./pages/AppointmentTesting";
import ConversationsLayout from './pages/conversations/ConversationsLayout'
import ConversationsList from './pages/conversations/Conversations'
import ConversationDetail from './pages/conversations/ConversationDetail'
import Leads from './pages/conversations/Leads'
import AnalyticsLayout from './pages/analytics/AnalyticsLayout'
import GeneralAnalytics from './pages/analytics/GeneralAnalytics'
import SemanticAnalytics from './pages/analytics/SemanticAnalytics'
import Settings from './pages/Settings'
import AdminRegisterRoute from './components/AdminRegisterRoute'
import Login from './pages/Login'
import Sidebar from './components/Sidebar'
import InterestForm from './pages/InterestForm'
import AllClinicsLayout from './pages/all-clinics/AllClinicsLayout'
import AllClinics from './pages/all-clinics/AllClinics' 
import AllClinicDetails from './pages/all-clinics/AllClinicDetails'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router'
import { AuthProvider, useAuth } from './context/AuthContext'


function AuthLoadingScreen() {
  return (
    <div className="auth-loading-screen" aria-busy="true">
      <p className="auth-loading-text">Loading…</p>
    </div>
  )
}

function AppShell() {
  const { user, loading } = useAuth()

  if (loading) {
    return <AuthLoadingScreen />
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }

  return (
    <div className="app-container">
      <Sidebar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/register" element={<AdminRegisterRoute />} />
          <Route path="/all-clinics" element={<AllClinicsLayout />}>
            <Route index element={<AllClinics />} />
            <Route path="all-clinic-details" element={<AllClinicDetails />} />
          </Route>
          <Route path="/login" element={<Navigate to="/" replace />} />
          <Route path="/login" element={<Navigate to="/" replace />} />

          <Route path="/clinic-info" element={<ClinicInfoLayout />}>
            <Route index element={<Navigate to="details" replace />} />
            <Route path="details" element={<ClinicDetails />} />
            <Route path="ai-setup" element={<ClinicAISetup />} />
            <Route path="staff" element={<ClinicStaff />} />
            <Route path="communications" element={<ClinicCommunications />} />
          </Route>
          <Route path="/conversations" element={<ConversationsLayout />}>
            <Route index element={<Navigate to="conversations-list" replace />} />
            <Route path="conversations-list" element={<ConversationsList />} />
            <Route path="conversations/:conversationId" element={<ConversationDetail />} />
            <Route path="leads" element={<Leads />} />
          </Route>
          <Route path="/analytics" element={<AnalyticsLayout />}>
            <Route index element={<Navigate to="general" replace />} />
            <Route path="general" element={<GeneralAnalytics />} />
            <Route path="semantic" element={<SemanticAnalytics />} />
          </Route>

          <Route path="/settings" element={<Settings />} />
        </Routes>
      </main>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>

        <Routes>
          <Route path="/interest" element={<InterestForm />} />
          <Route path="/login" element={<Login />} />
          <Route path="/appointment-testing" element={<AppointmentTesting />} />

          <Route path="/*" element={<AppShell />} />
        </Routes>

      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
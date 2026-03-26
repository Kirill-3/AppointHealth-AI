import './App.css'
import Dashboard from './pages/Dashboard'
import ClinicInfoLayout from "./pages/clinic-info/ClinicInfoLayout";
import ClinicDetails from "./pages/clinic-info/ClinicDetails";
import ClinicAISetup  from './pages/clinic-info/ClinicAiSetup';
import ClinicStaff from "./pages/clinic-info/ClinicStaff";
import ClinicCommunications from "./pages/clinic-info/ClinicCommunications";
import Conversations from './pages/Conversations'
import ConversationDetail from './pages/ConversationDetail'
import Analytics from './pages/Analytics'
import Settings from './pages/Settings'
import AdminRegisterRoute from './components/AdminRegisterRoute'
import Login from './pages/Login'
import Account from './pages/Account'
import Sidebar from './components/Sidebar'
import InterestForm from './pages/InterestForm'

import { BrowserRouter, Routes, Route, Navigate} from 'react-router'
import { AuthProvider } from './context/AuthContext'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        {/* Public routes (No Sidebar) */}
        <Routes>
          <Route path="/interest" element={<InterestForm />} />
          <Route path="/login" element={<Login />} />

          {/* Protected routes (With Sidebar) */}
          <Route path="/*" element={
          <div className="app-container">
            <Sidebar />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/login" element={<Login />} />
              <Route path="/account" element={<Account />} />
              <Route path="/conversations/:conversationId" element={<ConversationDetail />} />
                <Route path="/clinic-info" element={<ClinicInfoLayout />}>
                <Route index element={<Navigate to="details" />} />
                <Route path="details" element={<ClinicDetails />} />
                <Route path="ai-setup" element={<ClinicAISetup />} />
                <Route path="staff" element={<ClinicStaff />} />
                <Route path="communications" element={<ClinicCommunications />} />
              </Route>
                <Route path="/conversations" element={<Conversations />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/settings" element={<Settings />} />
              </Routes>
            </main>
          </div>
          } />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
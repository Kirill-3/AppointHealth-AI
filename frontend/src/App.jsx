import './App.css'
import Dashboard from './pages/Dashboard'
import ClinicDetails from './pages/ClinicDetails'
import Conversations from './pages/Conversations'
import ConversationDetail from './pages/ConversationDetail'
import Analytics from './pages/Analytics'
import Settings from './pages/Settings'
import AdminRegisterRoute from './components/AdminRegisterRoute'
import Login from './pages/Login'
import Account from './pages/Account'
import Sidebar from './components/Sidebar'
import { BrowserRouter, Routes, Route } from 'react-router'
import { AuthProvider } from './context/AuthContext'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="app-container">
          <Sidebar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/register" element={<AdminRegisterRoute />} />
              <Route path="/login" element={<Login />} />
            <Route path="/account" element={<Account />} />
            <Route path="/conversations/:conversationId" element={<ConversationDetail />} />
              <Route path="/clinic-details" element={<ClinicDetails />} />
              <Route path="/conversations" element={<Conversations />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </main>
        </div>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
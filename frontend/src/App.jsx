import './App.css'
import Dashboard from './pages/Dashboard'
import ClinicInfoLayout from "./pages/clinic-info/ClinicInfoLayout";
import ClinicDetails from "./pages/clinic-info/ClinicDetails";
import ClinicAISetup  from './pages/clinic-info/ClinicAiSetup';
import ClinicStaff from "./pages/clinic-info/ClinicStaff";
import ClinicCommunications from "./pages/clinic-info/ClinicCommunications";
import Conversations from './pages/Conversations'
import Analytics from './pages/Analytics'
import Settings from './pages/Settings'
import Register from './pages/Register'
import Sidebar from './components/Sidebar'
import { BrowserRouter, Routes, Route, Navigate} from 'react-router'

function App() {
  return (
    <BrowserRouter>
      <div className="app-container">
        <Sidebar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/register" element={<Register />} />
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
    </BrowserRouter>
  )
}

export default App
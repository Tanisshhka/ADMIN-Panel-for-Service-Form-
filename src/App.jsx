import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout'
import Dashboard from './pages/Dashboard'
import CustomerResponses from './pages/CustomerResponses'
import Forms from './pages/Forms'
import FormGroupPage from './pages/FormGroups'
import WorkflowBuilder from './pages/WorkflowBuilder'
import VendorManagement from './pages/VendorManagement'
import Payments from './pages/Payments'
import Analytics from './pages/Analytics'
import Templates from './pages/Templates'
import Notifications from './pages/Notifications'
import AuditLogs from './pages/AuditLogs'
import Settings from './pages/Settings'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="responses" element={<CustomerResponses />} />
          <Route path="forms" element={<Forms />} />
          <Route path="form-groups" element={<FormGroupPage />} />
          <Route path="workflows" element={<WorkflowBuilder />} />
          <Route path="vendors" element={<VendorManagement />} />
          <Route path="payments" element={<Payments />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="templates" element={<Templates />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="audit-logs" element={<AuditLogs />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}


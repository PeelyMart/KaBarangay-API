import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import RequireAuth from './components/RequireAuth'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import HomePage from './pages/HomePage'
import AnnouncementsPage from './pages/AnnouncementsPage'
import ComplaintsPage from './pages/ComplaintsPage'
import ComplaintDetailPage from './pages/ComplaintDetailPage'
import EquipmentRequestsPage from './pages/EquipmentRequestsPage'
import EquipmentRequestDetailPage from './pages/EquipmentRequestDetailPage'
import DocumentRequestsPage from './pages/DocumentRequestsPage'
import DocumentRequestDetailPage from './pages/DocumentRequestDetailPage'
import CitizensPage from './pages/CitizensPage'
import CitizenDetailPage from './pages/CitizenDetailPage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/"
            element={
              <RequireAuth>
                <HomePage />
              </RequireAuth>
            }
          />
          <Route
            path="/announcements"
            element={
              <RequireAuth>
                <AnnouncementsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/complaints"
            element={
              <RequireAuth>
                <ComplaintsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/complaints/:id"
            element={
              <RequireAuth>
                <ComplaintDetailPage />
              </RequireAuth>
            }
          />
          <Route
            path="/equipment-requests"
            element={
              <RequireAuth>
                <EquipmentRequestsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/equipment-requests/:id"
            element={
              <RequireAuth>
                <EquipmentRequestDetailPage />
              </RequireAuth>
            }
          />
          <Route
            path="/document-requests"
            element={
              <RequireAuth>
                <DocumentRequestsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/document-requests/:id"
            element={
              <RequireAuth>
                <DocumentRequestDetailPage />
              </RequireAuth>
            }
          />
          <Route
            path="/citizens"
            element={
              <RequireAuth>
                <CitizensPage />
              </RequireAuth>
            }
          />
          <Route
            path="/citizens/:id"
            element={
              <RequireAuth>
                <CitizenDetailPage />
              </RequireAuth>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

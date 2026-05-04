import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from '../providers/auth-context'
import { Layout } from '../../shared/ui/Layout'
import { HomePage } from '../../pages/home/HomePage'
import { CatalogPage } from '../../pages/catalog/CatalogPage'
import { ChatPage } from '../../pages/chat/ChatPage'
import { LoginPage } from '../../pages/login/LoginPage'
import { ProfilePage } from '../../pages/profile/ProfilePage'
import { SupportManagerPage } from '../../pages/support-manager/SupportManagerPage'

function PrivateRoute({ children }) {
  const { isAuthenticated, isReady } = useAuth()
  if (!isReady) {
    return <div className="card">Загрузка...</div>
  }
  return isAuthenticated ? children : <Navigate to="/login" replace />
}

function ManagerRoute({ children }) {
  const { isAuthenticated, isReady, user } = useAuth()
  if (!isReady) {
    return <div className="card">Загрузка...</div>
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  const isManager = user?.role === 'MANAGER' || user?.role === 'ADMIN'
  return isManager ? children : <Navigate to="/" replace />
}

export function AppRouter() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/courses" element={<CatalogPage />} />
        <Route path="/support" element={<ChatPage />} />
        <Route
          path="/support-manager"
          element={
            <ManagerRoute>
              <SupportManagerPage />
            </ManagerRoute>
          }
        />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/profile"
          element={
            <PrivateRoute>
              <ProfilePage />
            </PrivateRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

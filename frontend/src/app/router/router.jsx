import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from '../../shared/ui/Layout'
import { HomePage } from '../../pages/home/HomePage'
import { CatalogPage } from '../../pages/catalog/CatalogPage'
import { ChatPage } from '../../pages/chat/ChatPage'
import { LoginPage } from '../../pages/login/LoginPage'
import { ProfilePage } from '../../pages/profile/ProfilePage'

export function AppRouter() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/courses" element={<CatalogPage />} />
        <Route path="/support" element={<ChatPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

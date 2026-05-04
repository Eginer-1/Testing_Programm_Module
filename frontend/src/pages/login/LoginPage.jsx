import { Navigate } from 'react-router-dom'
import { LoginForm } from '../../features/auth/LoginForm'
import { useAuth } from '../../app/providers/auth-context'

export function LoginPage() {
  const { isAuthenticated, isReady } = useAuth()
  if (!isReady) {
    return <section className="card">Проверка авторизации...</section>
  }
  if (isAuthenticated) {
    return <Navigate to="/profile" replace />
  }

  return <LoginForm />
}

import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../../app/providers/auth-context'
import { SupportChat } from '../../widgets/support-chat/SupportChat'

const navItems = [
  { to: '/', label: 'Главная' },
  { to: '/courses', label: 'Курсы' },
  { to: '/support', label: 'Поддержка' },
]

export function Layout() {
  const { isAuthenticated, user, logout } = useAuth()
  const isManager = user?.role === 'MANAGER' || user?.role === 'ADMIN'

  return (
    <div className="app-shell">
      <header className="header">
        <div className="brand">IT Courses Pro</div>
        <nav className="nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              {item.label}
            </NavLink>
          ))}
          {isManager ? (
            <NavLink
              to="/support-manager"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              Панель менеджера
            </NavLink>
          ) : null}
        </nav>
        <div className="auth-area">
          {isAuthenticated ? (
            <>
              <NavLink to="/profile" className="nav-link">
                {user.username}
              </NavLink>
              <button type="button" className="ghost-btn" onClick={logout}>
                Выйти
              </button>
            </>
          ) : (
            <NavLink to="/login" className="cta-btn">
              Войти
            </NavLink>
          )}
        </div>
      </header>

      <main className="content">
        <Outlet />
      </main>

      <SupportChat />
    </div>
  )
}

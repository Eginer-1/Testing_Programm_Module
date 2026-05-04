import { NavLink, Outlet } from 'react-router-dom'

const navItems = [
  { to: '/', label: 'Главная' },
  { to: '/courses', label: 'Курсы' },
  { to: '/support', label: 'Поддержка' },
  { to: '/login', label: 'Вход' },
  { to: '/profile', label: 'Профиль' },
]

export function Layout() {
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
        </nav>
      </header>

      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}

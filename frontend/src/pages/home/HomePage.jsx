import { NavLink } from 'react-router-dom'

export function HomePage() {
  return (
    <section className="hero card">
      <p className="badge">Темная тема</p>
      <h1>Онлайн-платформа для продажи IT-курсов</h1>
      <p className="muted">
        Выберите курс, общайтесь с поддержкой и управляйте обучением через личный кабинет.
      </p>
      <div className="hero-actions">
        <NavLink to="/courses" className="cta-btn">
          Смотреть курсы
        </NavLink>
        <NavLink to="/login" className="ghost-btn">
          Авторизоваться
        </NavLink>
      </div>
    </section>
  )
}

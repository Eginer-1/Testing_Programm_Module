const courses = [
  {
    id: 'frontend-pro',
    title: 'Frontend Pro',
    level: 'Middle',
    duration: '6 месяцев',
    price: '65 000 ₽',
    description: 'React, архитектура SPA, TypeScript и реальные проекты.',
  },
  {
    id: 'python-backend',
    title: 'Python Backend',
    level: 'Junior+',
    duration: '5 месяцев',
    price: '58 000 ₽',
    description: 'FastAPI, SQL, основы DevOps и разработка API.',
  },
  {
    id: 'qa-auto',
    title: 'QA Automation',
    level: 'Junior',
    duration: '4 месяца',
    price: '44 000 ₽',
    description: 'Автоматизация тестирования, Playwright, CI/CD.',
  },
]

export function CatalogPage() {
  return (
    <section>
      <h1>Каталог IT-курсов</h1>
      <p className="muted">Демонстрационный список курсов для первого коммита.</p>

      <div className="grid">
        {courses.map((course) => (
          <article key={course.id} className="card course-card">
            <h3>{course.title}</h3>
            <p className="muted">{course.description || 'Без описания'}</p>
            <div className="meta">
              <span>{course.level}</span>
              <span>{course.duration}</span>
            </div>
            <p className="price">{course.price}</p>
            <button type="button" className="cta-btn wide">
              Купить курс
            </button>
          </article>
        ))}
      </div>
    </section>
  )
}

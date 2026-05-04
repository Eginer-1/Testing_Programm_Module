import { useEffect, useState } from 'react'
import { useAuth } from '../../app/providers/auth-context'
import {
  createCourse,
  deleteCourse,
  getCourses,
  updateCourse,
} from '../../entities/course/api/course-api'

export function CatalogPage() {
  const { isAuthenticated, user } = useAuth()
  const [courses, setCourses] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [level, setLevel] = useState('Junior')
  const [duration, setDuration] = useState('')
  const [price, setPrice] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')

  const loadCourses = async () => {
    try {
      const response = await getCourses()
      setCourses(response.courses)
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  useEffect(() => {
    loadCourses()
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    try {
      const payload = {
        title,
        description,
        level,
        duration,
        price: Number(price),
      }
      if (editingId) {
        await updateCourse(editingId, payload)
      } else {
        await createCourse(payload)
      }
      setTitle('')
      setDescription('')
      setLevel('Junior')
      setDuration('')
      setPrice('')
      setEditingId(null)
      await loadCourses()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const startEdit = (course) => {
    setEditingId(course.id)
    setTitle(course.title)
    setDescription(course.description || '')
    setLevel(course.level)
    setDuration(course.duration)
    setPrice(String(course.price))
  }

  const handleDelete = async (courseId) => {
    setError('')
    try {
      await deleteCourse(courseId)
      await loadCourses()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <section>
      <h1>Каталог IT-курсов</h1>
      {error ? <p className="error">{error}</p> : null}

      {isAuthenticated ? (
        <form className="card form" onSubmit={handleSubmit}>
          <h3>{editingId ? 'Редактировать курс' : 'Добавить курс'}</h3>
          <label className="form-label">
            Заголовок
            <input
              className="input"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Новый поток Frontend Pro"
            />
          </label>
          <label className="form-label">
            Описание
            <textarea
              className="input"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Краткое описание курса"
            />
          </label>
          <label className="form-label">
            Уровень
            <select className="input" value={level} onChange={(event) => setLevel(event.target.value)}>
              <option value="Junior">Junior</option>
              <option value="Junior+">Junior+</option>
              <option value="Middle">Middle</option>
              <option value="Middle+">Middle+</option>
            </select>
          </label>
          <label className="form-label">
            Длительность
            <input
              className="input"
              value={duration}
              onChange={(event) => setDuration(event.target.value)}
              placeholder="6 месяцев"
            />
          </label>
          <label className="form-label">
            Цена (₽)
            <input
              className="input"
              type="number"
              min="1"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              placeholder="65000"
            />
          </label>
          <button type="submit" className="cta-btn wide">
            {editingId ? 'Сохранить изменения' : 'Создать курс'}
          </button>
          {editingId ? (
            <button
              type="button"
              className="ghost-btn wide"
              onClick={() => {
                setEditingId(null)
                setTitle('')
                setDescription('')
                setLevel('Junior')
                setDuration('')
                setPrice('')
              }}
            >
              Отменить редактирование
            </button>
          ) : null}
        </form>
      ) : (
        <p className="muted">Чтобы управлять курсами, сначала авторизуйтесь.</p>
      )}

      <div className="grid">
        {courses.map((course) => (
          <article key={course.id} className="card course-card">
            <h3>{course.title}</h3>
            <p className="muted">{course.description || 'Без описания'}</p>
            <div className="meta">
              <span>{course.level}</span>
              <span>{course.duration}</span>
              <span>Автор: {course.author.username}</span>
            </div>
            <p className="price">{Number(course.price).toLocaleString('ru-RU')} ₽</p>
            {isAuthenticated && user?.id === course.author.id ? (
              <div className="hero-actions">
                <button type="button" className="ghost-btn" onClick={() => startEdit(course)}>
                  Редактировать
                </button>
                <button
                  type="button"
                  className="ghost-btn"
                  onClick={() => handleDelete(course.id)}
                >
                  Удалить
                </button>
              </div>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  )
}

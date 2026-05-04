import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../app/providers/auth-context'

export function LoginForm() {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [mode, setMode] = useState('login')
  const { login, register } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!email.includes('@') || password.length < 6) {
      setError('Введите корректный email и пароль минимум из 6 символов.')
      return
    }
    if (mode === 'register' && username.trim().length < 3) {
      setError('Имя пользователя должно быть минимум 3 символа.')
      return
    }

    try {
      if (mode === 'register') {
        await register(username.trim(), email, password)
      } else {
        await login(email, password)
      }
      navigate('/profile')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>{mode === 'login' ? 'Авторизация' : 'Регистрация'}</h2>
      <p className="muted">Войдите, чтобы получить доступ к личному кабинету и поддержке.</p>
      {mode === 'register' ? (
        <label className="form-label">
          Username
          <input
            className="input"
            type="text"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="ivan_dev"
          />
        </label>
      ) : null}
      <label className="form-label">
        Email
        <input
          className="input"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="name@example.com"
        />
      </label>
      <label className="form-label">
        Пароль
        <input
          className="input"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="******"
        />
      </label>
      {error ? <p className="error">{error}</p> : null}
      <button type="submit" className="cta-btn wide">
        {mode === 'login' ? 'Войти в аккаунт' : 'Создать аккаунт'}
      </button>
      <button
        type="button"
        className="ghost-btn wide"
        onClick={() => setMode((prevMode) => (prevMode === 'login' ? 'register' : 'login'))}
      >
        {mode === 'login' ? 'Нет аккаунта? Зарегистрироваться' : 'Уже есть аккаунт? Войти'}
      </button>
    </form>
  )
}

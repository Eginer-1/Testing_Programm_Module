import { useEffect, useMemo, useState } from 'react'
import { AuthContext } from './auth-context'
import { getCurrentUser, loginUser, logoutUser, registerUser } from '../../entities/auth/api/auth-api'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    getCurrentUser()
      .then((response) => setUser(response.user))
      .catch(() => setUser(null))
      .finally(() => setIsReady(true))
  }, [])

  const login = async (email, password) => {
    const response = await loginUser({ email, password })
    setUser(response.user)
  }

  const register = async (username, email, password) => {
    const response = await registerUser({ username, email, password })
    setUser(response.user)
  }

  const logout = async () => {
    await logoutUser()
    setUser(null)
  }

  const value = useMemo(
    () => ({
      user,
      isReady,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
    }),
    [isReady, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

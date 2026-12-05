import { useMemo, useState } from 'react'
import { AuthContext } from './AuthContextValue'
import { api } from '../services/api'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('storehub_user')) || null
    } catch {
      return null
    }
  })

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials)
    localStorage.setItem('storehub_token', data.token)
    localStorage.setItem('storehub_user', JSON.stringify(data.user))
    setUser(data.user)
    return data.user
  }

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload)
    return data
  }

  const logout = () => {
    localStorage.removeItem('storehub_token')
    localStorage.removeItem('storehub_user')
    setUser(null)
  }

  const value = useMemo(() => ({ user, login, register, logout }), [user])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

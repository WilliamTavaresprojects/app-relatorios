'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { FIREBASE_API_KEY } from '@/lib/firebase'

interface FirebaseUser {
  email: string
  localId: string
  idToken: string
  refreshToken: string
}

interface AuthContextType {
  user: FirebaseUser | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  redefinirSenha: (email: string) => Promise<void>
}

const AUTH_KEY = 'firebase_auth_user'
const API_URL = 'https://identitytoolkit.googleapis.com/v1'

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const saved = localStorage.getItem(AUTH_KEY)
    if (saved) {
      try {
        setUser(JSON.parse(saved))
      } catch {}
    }
    setLoading(false)
  }, [])

  function saveUser(u: FirebaseUser | null) {
    setUser(u)
    if (u) {
      localStorage.setItem(AUTH_KEY, JSON.stringify(u))
    } else {
      localStorage.removeItem(AUTH_KEY)
    }
  }

  async function register(email: string, password: string) {
    const res = await fetch(`${API_URL}/accounts:signUp?key=${FIREBASE_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    })
    const data = await res.json()
    if (data.error) throw new Error(data.error.message)
    saveUser({
      email: data.email,
      localId: data.localId,
      idToken: data.idToken,
      refreshToken: data.refreshToken,
    })
  }

  async function login(email: string, password: string) {
    const res = await fetch(`${API_URL}/accounts:signInWithPassword?key=${FIREBASE_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    })
    const data = await res.json()
    if (data.error) throw new Error(data.error.message)
    saveUser({
      email: data.email,
      localId: data.localId,
      idToken: data.idToken,
      refreshToken: data.refreshToken,
    })
  }

  async function logout() {
    saveUser(null)
  }

  async function redefinirSenha(email: string) {
    const res = await fetch(`${API_URL}/accounts:sendOobCode?key=${FIREBASE_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestType: 'PASSWORD_RESET', email }),
    })
    const data = await res.json()
    if (data.error) throw new Error(data.error.message)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, redefinirSenha }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth deve ser usado dentro de AuthProvider')
  return context
}

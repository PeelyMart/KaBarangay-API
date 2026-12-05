import { createContext, useContext, useMemo, useState } from 'react'

const AuthContext = createContext(null)

const STORAGE_KEY = 'kabarangay_staff_auth'

function loadStoredAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadStoredAuth)

  const value = useMemo(
    () => ({
      staff: auth?.staff ?? null,
      token: auth?.token ?? null,
      login: (token, staff) => {
        setAuth({ token, staff })
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, staff }))
        } catch {
          // storage unavailable — session-only login
        }
      },
      logout: () => {
        setAuth(null)
        try {
          localStorage.removeItem(STORAGE_KEY)
        } catch {
          // nothing to clean up
        }
      },
    }),
    [auth],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}

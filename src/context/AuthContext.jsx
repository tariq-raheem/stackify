import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from '../hooks/useAuth'
import { authApi, profileApi } from '../services/ecommerceApi'
import { readStoredAuth, writeStoredAuth } from '../services/freeApiClient'

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState(() => readStoredAuth())
  const [profile, setProfile] = useState(null)
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const isAuthenticated = Boolean(authState.accessToken && authState.user)

  const syncProfile = useCallback(async () => {
    const stored = readStoredAuth()
    if (!stored.accessToken) {
      setProfile(null)
      return null
    }
    try {
      const res = await profileApi.getProfile()
      const data = res?.data || null
      setProfile(data)
      return data
    } catch {
      return null
    }
  }, [])

  useEffect(() => {
    if (!authState.accessToken) return
    let active = true
    authApi
      .getCurrentUser()
      .then((res) => {
        if (!active || !res?.data) return
        setAuthState((prev) => {
          const next = { ...prev, user: res.data }
          writeStoredAuth(next)
          return next
        })
        return syncProfile()
      })
      .catch(() => {
        if (!active) return
        writeStoredAuth(null)
        setAuthState({ accessToken: null, refreshToken: null, user: null })
        setProfile(null)
      })
    return () => {
      active = false
    }
  }, [authState.accessToken, syncProfile])

  const login = useCallback(
    async ({ username, password }) => {
      setLoading(true)
      try {
        const res = await authApi.login({ username, password })
        const data = res?.data || {}
        const next = {
          accessToken: data.accessToken || null,
          refreshToken: data.refreshToken || null,
          user: data.user || null,
        }
        writeStoredAuth(next)
        setAuthState(next)
        await syncProfile()
        return next
      } finally {
        setLoading(false)
      }
    },
    [syncProfile],
  )

  const register = useCallback(
    async ({ email, username, password, role = 'USER' }) => {
      setLoading(true)
      try {
        await authApi.register({ email, username, password, role })
        return await login({ username, password })
      } finally {
        setLoading(false)
      }
    },
    [login],
  )

  const logout = useCallback(async () => {
    setLoading(true)
    try {
      if (authState.accessToken) {
        await authApi.logout().catch(() => {})
      }
    } finally {
      writeStoredAuth(null)
      setAuthState({ accessToken: null, refreshToken: null, user: null })
      setProfile(null)
      setLoading(false)
    }
  }, [authState.accessToken])

  const updateProfile = useCallback(async (payload) => {
    setLoading(true)
    try {
      const res = await profileApi.updateProfile(payload)
      const data = res?.data || null
      setProfile(data)
      return data
    } finally {
      setLoading(false)
    }
  }, [])

  const openAuthModal = useCallback(() => setIsAuthModalOpen(true), [])
  const closeAuthModal = useCallback(() => setIsAuthModalOpen(false), [])

  const value = useMemo(
    () => ({
      user: authState.user,
      accessToken: authState.accessToken,
      profile,
      isAuthenticated,
      isAdmin: authState.user?.role === 'ADMIN',
      loading,
      isAuthModalOpen,
      openAuthModal,
      closeAuthModal,
      login,
      register,
      logout,
      updateProfile,
      syncProfile,
    }),
    [
      authState.user,
      authState.accessToken,
      profile,
      isAuthenticated,
      loading,
      isAuthModalOpen,
      openAuthModal,
      closeAuthModal,
      login,
      register,
      logout,
      updateProfile,
      syncProfile,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

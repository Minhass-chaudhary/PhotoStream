"use client"

import type React from "react"
import { createContext, useContext, useEffect, useMemo, useState } from "react"

import * as authService from "@/services/auth.service"
import { ApiError } from "@/services/http-client"
import type { UserLoginPayload, UserRegisterPayload, UserResponse } from "@/types/api"

interface AuthContextValue {
  user: UserResponse | null
  token: string | null
  loading: boolean
  isAuthenticated: boolean
  login: (payload: UserLoginPayload) => Promise<UserResponse>
  registerConsumer: (payload: UserRegisterPayload) => Promise<UserResponse>
  upgradeToCreator: () => Promise<UserResponse>
  logout: () => void
  refreshUser: () => Promise<UserResponse | null>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserResponse | null>(null)
  const [token, setToken] = useState<string | null>(() =>
    typeof window !== "undefined" ? localStorage.getItem("ps_token") : null
  )
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const initialize = async () => {
      if (!token) {
        setLoading(false)
        return
      }

      try {
        const currentUser = await authService.getCurrentUser()
        setUser(currentUser)
      } catch (err) {
        const isUnauthorized = err instanceof ApiError && err.status === 401
        if (isUnauthorized) {
          localStorage.removeItem("ps_token")
          setToken(null)
          setUser(null)
        }
        // For transient errors keep the token and allow retry without forcing logout
      } finally {
        setLoading(false)
      }
    }

    initialize()
  }, [token])

  const login = async (payload: UserLoginPayload) => {
    const tokenResponse = await authService.login(payload)
    localStorage.setItem("ps_token", tokenResponse.access_token)
    setToken(tokenResponse.access_token)

    const currentUser = await authService.getCurrentUser()
    setUser(currentUser)
    return currentUser
  }

  const registerConsumer = async (payload: UserRegisterPayload) => {
    await authService.registerConsumer(payload)
    return login({ email: payload.email, password: payload.password })
  }

  const upgradeToCreator = async () => {
    const updatedUser = await authService.upgradeToCreator()
    setUser(updatedUser)
    return updatedUser
  }

  const logout = () => {
    localStorage.removeItem("ps_token")
    setToken(null)
    setUser(null)
  }

  const refreshUser = async () => {
    if (!token) return null
    try {
      const currentUser = await authService.getCurrentUser()
      setUser(currentUser)
      return currentUser
    } catch (err) {
      const isUnauthorized = err instanceof ApiError && err.status === 401
      if (isUnauthorized) {
        logout()
      }
      return null
    }
  }

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === "visible" && token) {
        refreshUser()
      }
    }
    document.addEventListener("visibilitychange", handleVisibility)
    return () => document.removeEventListener("visibilitychange", handleVisibility)
  }, [token])

  useEffect(() => {
    if (!token) return
    const id = setInterval(() => {
      refreshUser()
    }, 60000)
    return () => clearInterval(id)
  }, [token])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: !!user && !!token,
      login,
      registerConsumer,
      upgradeToCreator,
      logout,
      refreshUser,
    }),
    [user, token, loading]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

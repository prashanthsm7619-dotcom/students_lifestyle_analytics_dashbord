/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useState, useEffect, useCallback } from 'react'
import { authService } from '@services/authService'
import toast from 'react-hot-toast'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  // Check auth status on mount
  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        setLoading(false)
        return
      }
      const userData = await authService.getProfile()
      setUser(userData)
      setIsAuthenticated(true)
    } catch {
      localStorage.removeItem('auth_token')
    } finally {
      setLoading(false)
    }
  }

  const login = useCallback(async (credentials) => {
    try {
      const { user, token } = await authService.login(credentials)
      localStorage.setItem('auth_token', token)
      setUser(user)
      setIsAuthenticated(true)
      toast.success(`Welcome back, ${user.name}! 👋`)
      return { success: true }
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed'
      toast.error(message)
      return { success: false, error: message }
    }
  }, [])

  const register = useCallback(async (data) => {
    try {
      const { user, token } = await authService.register(data)
      localStorage.setItem('auth_token', token)
      setUser(user)
      setIsAuthenticated(true)
      toast.success('Account created! Welcome to StudentsLifeDash 🎓')
      return { success: true }
    } catch (error) {
      console.error('Registration Error Details:', error)
      const message = error.response?.data?.message || 'Registration failed. Is the backend server running?'
      toast.error(message)
      return { success: false, error: message }
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      await authService.logout()
    } finally {
      localStorage.removeItem('auth_token')
      setUser(null)
      setIsAuthenticated(false)
      toast.success('Logged out successfully')
    }
  }, [])

  const forgotPassword = useCallback(async (email) => {
    try {
      await authService.forgotPassword(email)
      toast.success('If an account exists with that email, a password reset link has been sent.')
      return { success: true }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to send reset link'
      toast.error(message)
      return { success: false, error: message }
    }
  }, [])

  const resetPassword = useCallback(async (data) => {
    try {
      await authService.resetPassword(data)
      toast.success('Password has been successfully reset.')
      return { success: true }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to reset password'
      toast.error(message)
      return { success: false, error: message }
    }
  }, [])

  const updateUser = useCallback((updatedData) => {
    setUser(prev => ({ ...prev, ...updatedData }))
  }, [])

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
    forgotPassword,
    resetPassword,
    updateUser,
    checkAuth,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

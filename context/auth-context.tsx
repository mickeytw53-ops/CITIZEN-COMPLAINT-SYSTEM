"use client"

import type React from "react"
import { createContext, useState, useEffect } from "react"

export interface User {
  id: string
  email: string
  name: string
  phone?: string
  role: "resident" | "admin" | "staff"
  department?: string
}

export interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<void>
  signup: (email: string, password: string, firstName: string, lastName: string, phone: string) => Promise<void>
  logout: () => void
  isLoading: boolean
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined)

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Initialize from localStorage
  useEffect(() => {
    const savedUser = localStorage.getItem("complaint_user")
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser))
      } catch (e) {
        localStorage.removeItem("complaint_user")
      }
    }

    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    setIsLoading(true)
    try {
      const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
      const response = await fetch(`${base}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (!response.ok || data.success === false) {
        throw new Error(data.message || data.error || "Login failed")
      }

      const userData = {
        id: data.user.id.toString(),
        email: data.user.email,
        name: data.user.name,
        phone: data.user.phone,
        role: data.user.role,
        department: data.user.department
      }
      setUser(userData)
      localStorage.setItem("complaint_user", JSON.stringify(userData))
      if (data.token) {
        localStorage.setItem('complaint_token', data.token)
      }
    } finally {
      setIsLoading(false)
    }
  }

  const signup = async (email: string, password: string, firstName: string, lastName: string, phone: string) => {
    setIsLoading(true)
    try {
      const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
      const response = await fetch(`${base}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password, firstName, lastName, phone }),
      })

      const data = await response.json()

      if (!response.ok || data.success === false) {
        throw new Error(data.message || data.error || "Registration failed")
      }

      const userData = {
        id: data.user.id.toString(),
        email: data.user.email,
        name: data.user.name,
        phone: data.user.phone,
        role: data.user.role,
        department: data.user.department
      }
      setUser(userData)
      localStorage.setItem("complaint_user", JSON.stringify(userData))
      if (data.token) {
        localStorage.setItem('complaint_token', data.token)
      }
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("complaint_user")
    localStorage.removeItem('complaint_token')
  }

  return <AuthContext.Provider value={{ user, login, signup, logout, isLoading }}>{children}</AuthContext.Provider>
}

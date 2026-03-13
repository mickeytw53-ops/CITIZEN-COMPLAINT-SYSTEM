"use client"

import { useEffect, useState } from "react"
import AuthContext from "@/context/auth-context"
import { useAuth } from "@/hooks/use-auth"
import LoginPage from "@/components/auth/login-page"
import ResidentPortal from "@/components/resident/resident-portal"
import AdminDashboard from "@/components/admin/admin-dashboard"

export default function Home() {
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  if (!isClient) return null

  return (
    <AuthContext>
      <MainApp />
    </AuthContext>
  )
}

function MainApp() {
  const { user, userRole } = useAuth()

  if (!user) {
    return <LoginPage />
  }

  return (userRole === "admin" || userRole === "staff") ? <AdminDashboard /> : <ResidentPortal />
}

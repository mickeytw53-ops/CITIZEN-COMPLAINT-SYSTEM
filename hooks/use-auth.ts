"use client"

import { useContext } from "react"
import { AuthContext, type AuthContextType } from "@/context/auth-context"

export function useAuth(): AuthContextType & { userRole?: string } {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return {
    ...context,
    userRole: context.user?.role,
  }
}

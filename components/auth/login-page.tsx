"use client"

import { useState } from "react"
import { useAuth } from "@/hooks/use-auth"
import LoginForm from "./login-form"
import SignupForm from "./signup-form"
export default function LoginPage() {
  const [isSignup, setIsSignup] = useState(false)
  const { login, signup } = useAuth()

  const handleLogin = async (email: string, password: string) => {
    try {
      await login(email, password)
    } catch (error) {
      console.error("Login failed:", error)
      alert(error instanceof Error ? error.message : "Login failed")
    }
  }

  const handleSignup = async (email: string, password: string, firstName: string, lastName: string, phone: string) => {
    try {
      await signup(email, password, firstName, lastName, phone)
    } catch (error) {
      console.error("Signup failed:", error)
      alert(error instanceof Error ? error.message : "Signup failed")
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ backgroundImage: `url('/screenshot.png')`, backgroundSize: 'cover', backgroundPosition: 'center' }}
    >
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Complaint Management</h1>
            <p className="text-gray-600">{isSignup ? "Create your account" : "Sign in to your account"}</p>
          </div>

          {isSignup ? <SignupForm onSubmit={handleSignup} /> : <LoginForm onSubmit={handleLogin} />}

          <div className="mt-6 text-center">
            <button onClick={() => setIsSignup(!isSignup)} className="text-blue-600 hover:text-blue-700 font-medium">
              {isSignup ? "Already have an account? Sign in" : "Don't have an account? Sign up"}
            </button>
          </div>

          
        </div>
      </div>
    </div>
  )
}

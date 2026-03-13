"use client"

import { useState } from "react"
import { useAuth } from "@/hooks/use-auth"
import ComplaintsProvider from "@/context/complaints-context"
import ComplaintsManagement from "./complaints-management"
import AnalyticsReports from "./analytics-reports"

export default function AdminDashboard() {
  const { user, logout } = useAuth()
  const [activeTab, setActiveTab] = useState<"manage" | "analytics">("manage")

  return (
    <ComplaintsProvider user={user}>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{user?.role === 'staff' ? 'Staff Dashboard' : 'Admin Dashboard'}</h1>
              <p className="text-gray-600">Welcome, {user?.name}{user?.department ? ` (${user.department})` : ''}</p>
            </div>
            <button
              onClick={logout}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Navigation Tabs */}
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex gap-8">
              {["manage", ...(user?.role === 'admin' ? ["analytics"] : [])].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab as any)}
                  className={`py-4 font-medium border-b-2 transition-colors ${
                    activeTab === tab
                      ? "border-blue-600 text-blue-600"
                      : "border-transparent text-gray-600 hover:text-gray-900"
                  }`}
                >
                  {tab === "manage" && "Manage Complaints"}
                  {tab === "analytics" && "Analytics & Reports"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Content */}
        <main className="max-w-7xl mx-auto px-4 py-8">
          {activeTab === "manage" && <ComplaintsManagement />}
          {activeTab === "analytics" && <AnalyticsReports />}
        </main>
      </div>
    </ComplaintsProvider>
  )
}

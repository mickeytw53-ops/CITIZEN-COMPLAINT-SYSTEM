"use client"

import { useState } from "react"
import { useComplaints } from "@/hooks/use-complaints"
import ComplaintDetail from "./complaint-detail"

export default function ComplaintList({ userId }: { userId: string }) {
  const { getComplaintsByUser } = useComplaints()
  const complaints = getComplaintsByUser(userId)
  const [selectedComplaintId, setSelectedComplaintId] = useState<string | null>(null)

  const statusColors = {
    open: "bg-yellow-100 text-yellow-800",
    assigned: "bg-blue-100 text-blue-800",
    "in-progress": "bg-purple-100 text-purple-800",
    resolved: "bg-green-100 text-green-800",
    rejected: "bg-red-100 text-red-800",
  }

  const priorityColors = {
    low: "text-gray-600",
    medium: "text-orange-600",
    high: "text-red-600",
  }

  const selectedComplaint = complaints.find((c) => c.id === selectedComplaintId)

  if (selectedComplaint) {
    return <ComplaintDetail complaint={selectedComplaint} onBack={() => setSelectedComplaintId(null)} />
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Complaints</h2>

      {complaints.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-600 mb-4">You haven't submitted any complaints yet.</p>
          <p className="text-gray-500 text-sm">Submit a complaint using the "Submit Complaint" tab.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {complaints
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .map((complaint) => (
              <div
                key={complaint.id}
                className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => setSelectedComplaintId(complaint.id)}
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{complaint.title}</h3>
                    <p className="text-sm text-gray-600">
                      {complaint.category} • {complaint.location}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[complaint.status as keyof typeof statusColors]}`}
                    >
                      {complaint.status.charAt(0).toUpperCase() + complaint.status.slice(1)}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium border ${priorityColors[complaint.priority as keyof typeof priorityColors]}`}
                    >
                      {complaint.priority.charAt(0).toUpperCase() + complaint.priority.slice(1)}
                    </span>
                  </div>
                </div>
                <p className="text-gray-700 mb-3">{complaint.description.substring(0, 100)}...</p>
                <p className="text-xs text-gray-500">Submitted: {new Date(complaint.createdAt).toLocaleDateString()}</p>
              </div>
            ))}
        </div>
      )}
    </div>
  )
}

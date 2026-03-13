"use client"

import { useState } from "react"
import { useComplaints } from "@/hooks/use-complaints"
import AssignComplaintDialog from "./assign-complaint-dialog"
import ComplaintDetail from "@/components/resident/complaint-detail"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import type { Complaint } from "@/context/complaints-context"
import ResidentContactModal from './resident-contact-modal'

export default function ComplaintsManagement() {
  const { getComplaintsByAdmin, updateComplaint } = useComplaints()
  const allComplaints = getComplaintsByAdmin()
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [filterPriority, setFilterPriority] = useState<string>("all")
  const [filterDepartment, setFilterDepartment] = useState<string>("all")
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null)
  const [showAssignDialog, setShowAssignDialog] = useState(false)
  const [showContact, setShowContact] = useState(false)
  const [contactResident, setContactResident] = useState<{id?:string,name?:string,phone?:string}|null>(null)

  const filtered = allComplaints.filter((c) => {
    if (filterStatus !== "all" && c.status !== filterStatus) return false
    if (filterPriority !== "all" && c.priority !== filterPriority) return false
    if (filterDepartment !== "all" && c.category !== filterDepartment) return false
    return true
  })

  const uniqueDepartments = Array.from(new Set(allComplaints.map(c => c.category)))

  const statusColors = {
    new: "bg-gray-100 text-gray-800",
    validated: "bg-yellow-100 text-yellow-800",
    assigned: "bg-blue-100 text-blue-800",
    "in-progress": "bg-purple-100 text-purple-800",
    resolved: "bg-green-100 text-green-800",
    closed: "bg-green-100 text-green-800",
    rejected: "bg-red-100 text-red-800",
  }

  const priorityColors = {
    low: "text-gray-600",
    medium: "text-orange-600",
    high: "text-red-600",
  }

  const handleStatusChange = (complaintId: string, newStatus: string) => {
    ;(async () => {
      try {
        const complaint = allComplaints.find(c => c.id === complaintId)
        const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
        const token = typeof window !== 'undefined' ? localStorage.getItem('complaint_token') : null
        const headers: any = { 'Content-Type': 'application/json' }
        if (token) headers['Authorization'] = `Bearer ${token}`

        // If moving to in-progress or resolved and assignment exists, call assignments endpoints so backend emits
        if ((newStatus === 'in-progress' || newStatus === 'resolved') && complaint?.assignment?.id) {
          const action = newStatus === 'in-progress' ? 'in-progress' : 'resolved'
          const resp = await fetch(`${base}/api/assignments/${complaint.assignment.id}/${action}`, {
            method: 'PUT',
            headers
          })
          if (resp.ok) {
            updateComplaint(complaintId, { status: newStatus as any })
            return
          }
          const err = await resp.json().catch(() => null)
          console.warn('Assignment update failed', err)
        }

        // Fallback: local update (or call complaint API if you want server-side change)
        updateComplaint(complaintId, { status: newStatus as any })
      } catch (e) {
        console.error('Failed to change status', e)
        updateComplaint(complaintId, { status: newStatus as any })
      }
    })()
  }

  const handleAssign = (complaint: Complaint) => {
    setSelectedComplaint(complaint)
    setShowAssignDialog(true)
  }

  return (
    <div>
      <div className="mb-6 flex gap-4 flex-wrap">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Status</label>
          <select
            title="Filter by Status"
            aria-label="Filter complaints by status"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="all">All Statuses</option>
            <option value="new">New</option>
            <option value="validated">Validated</option>
            <option value="assigned">Assigned</option>
            <option value="in-progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Priority</label>
          <select
            title="Filter by Priority"
            aria-label="Filter complaints by priority"
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="all">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Department</label>
          <select
            title="Filter by Department"
            aria-label="Filter complaints by department"
            value={filterDepartment}
            onChange={(e) => setFilterDepartment(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="all">All Departments</option>
            {uniqueDepartments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100 border-b border-gray-200">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Title</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Resident</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Category</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Status</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Priority</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((complaint) => (
              <tr key={complaint.id} className="border-b border-gray-200 hover:bg-gray-50">
                <td className="px-6 py-4 text-sm text-gray-900 font-medium">{complaint.title}</td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  <div className="font-semibold">{complaint.residentName || '—'}</div>
                  <div className="text-xs text-gray-600">{complaint.residentPhone || '—'}</div>
                </td>
                <td className="px-6 py-4 text-sm">
                  <div className="flex gap-3">
                    <button
                      onClick={() => { setContactResident({ id: complaint.userId, name: complaint.residentName, phone: complaint.residentPhone }); setShowContact(true) }}
                      className="text-blue-600 hover:text-blue-700 font-medium"
                    >
                      Contact
                    </button>
                    <button
                      onClick={() => setSelectedComplaint(complaint)}
                      className="text-gray-600 hover:text-gray-800 font-medium"
                    >
                      View
                    </button>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">{complaint.category}</td>
                <td className="px-6 py-4">
                  <select
                    aria-label="Complaint status"
                    title={`Complaint status for ${complaint.title}`}
                    value={complaint.status || 'new'}
                    onChange={(e) => handleStatusChange(complaint.id, e.target.value)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border-0 ${statusColors[(complaint.status || 'new') as keyof typeof statusColors]}`}
                  >
                    <option value="new">New</option>
                    <option value="validated">Validated</option>
                    <option value="assigned">Assigned</option>
                    <option value="in-progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`text-sm font-medium ${priorityColors[(complaint.priority || 'medium') as keyof typeof priorityColors]}`}
                  >
                    {(complaint.priority || 'medium').charAt(0).toUpperCase() + (complaint.priority || 'medium').slice(1)}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm">
                  <button
                    onClick={() => handleAssign(complaint)}
                    className="text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Assign
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-600">No complaints match the selected filters.</p>
          </div>
        )}
      </div>

      {showAssignDialog && selectedComplaint && (
        <AssignComplaintDialog
          complaint={selectedComplaint}
          onClose={() => {
            setShowAssignDialog(false)
            setSelectedComplaint(null)
          }}
          onAssign={(assignee, notes) => {
            updateComplaint(selectedComplaint.id, {
              assignedTo: assignee,
              notes: notes,
              status: "assigned",
            })
            setShowAssignDialog(false)
            setSelectedComplaint(null)
          }}
        />
      )}
      {showContact && contactResident && (
        <ResidentContactModal residentId={contactResident.id} name={contactResident.name} phone={contactResident.phone} onClose={() => setShowContact(false)} />
      )}

      {selectedComplaint && (
        <Dialog open={!!selectedComplaint} onOpenChange={(open) => { if (!open) setSelectedComplaint(null) }}>
          <DialogContent>
            <DialogTitle>Complaint Details</DialogTitle>
            <ComplaintDetail complaint={selectedComplaint} onBack={() => setSelectedComplaint(null)} />
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}

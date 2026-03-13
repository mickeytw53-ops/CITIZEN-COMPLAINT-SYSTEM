"use client"
import type { Complaint } from "@/context/complaints-context"
import AttachmentViewer from "@/components/ui/attachment-viewer"

interface ComplaintDetailProps {
  complaint: Complaint
  onBack: () => void
}

export default function ComplaintDetail({ complaint, onBack }: ComplaintDetailProps) {
  const statusColors = {
    open: "bg-yellow-100 text-yellow-800",
    assigned: "bg-blue-100 text-blue-800",
    "in-progress": "bg-purple-100 text-purple-800",
    resolved: "bg-green-100 text-green-800",
    rejected: "bg-red-100 text-red-800",
  }

  const progressSteps = ["open", "assigned", "in-progress", "resolved"]
  const currentStepIndex = progressSteps.indexOf(complaint.status)

  return (
    <div className="max-w-2xl mx-auto">
      <button onClick={onBack} className="mb-6 text-blue-600 hover:text-blue-700 font-medium">
        ← Back to list
      </button>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-gray-900">{complaint.title}</h2>
          <div className="mt-2">
            <button
              onClick={() => {
                // toggle display of resident complaints — handled by parent through navigation in full app
                const el = document.getElementById('resident-complaints')
                if (el) el.classList.toggle('hidden')
              }}
              className="text-left"
            >
              <div className="font-bold text-gray-900">{(complaint as any).residentName || 'Unknown'}</div>
              <div className="text-sm text-gray-600">{(complaint as any).residentPhone || '—'}</div>
            </button>
          </div>
        </div>

        <div className="flex gap-3 mb-6">
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[complaint.status as keyof typeof statusColors]}`}
          >
            {complaint.status.charAt(0).toUpperCase() + complaint.status.slice(1)}
          </span>
          <span className="px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
            {complaint.priority.charAt(0).toUpperCase() + complaint.priority.slice(1)} Priority
          </span>
        </div>

        {/* Progress Timeline */}
        <div className="mb-8 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold text-gray-900 mb-4">Progress Status</h3>
          <div className="flex items-center gap-4">
            {progressSteps.map((step, idx) => (
              <div key={step} className="flex items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold ${
                    idx <= currentStepIndex ? "bg-blue-600 text-white" : "bg-gray-300 text-gray-600"
                  }`}
                >
                  {idx + 1}
                </div>
                {idx < progressSteps.length - 1 && (
                  <div className={`w-16 h-1 ${idx < currentStepIndex ? "bg-blue-600" : "bg-gray-300"}`} />
                )}
              </div>
            ))}
          </div>
          <div className="flex gap-16 mt-4 text-xs font-medium">
            <span>Submitted</span>
            <span>Assigned</span>
            <span>In Progress</span>
            <span>Resolved</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 mb-6">
          <div>
            <p className="text-sm text-gray-600">Category</p>
            <p className="text-lg font-semibold text-gray-900">{complaint.category}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Location</p>
            <p className="text-lg font-semibold text-gray-900">{complaint.location}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Created</p>
            <p className="text-lg font-semibold text-gray-900">{new Date(complaint.createdAt).toLocaleDateString()}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Last Updated</p>
            <p className="text-lg font-semibold text-gray-900">{new Date(complaint.updatedAt).toLocaleDateString()}</p>
          </div>
        </div>

        <div>
          <p className="text-sm text-gray-600 mb-2">Description</p>
          <p className="text-gray-900 leading-relaxed">{complaint.description}</p>
        </div>

        {/* Attachments */}
        {((complaint as any).images && (complaint as any).images.length > 0) || ((complaint as any).attachments && (complaint as any).attachments.length > 0) ? (
          <div>
            {/* prefer `images` mapping, fallback to `attachments` */}
            <AttachmentViewer urls={((complaint as any).images && (complaint as any).images.length > 0) ? (complaint as any).images : (complaint as any).attachments} />
          </div>
        ) : null}

        {complaint.notes && (
          <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-gray-600 mb-2">Admin Notes</p>
            <p className="text-gray-900">{complaint.notes}</p>
          </div>
        )}

        {complaint.assignedTo && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-2">Assigned To</p>
            <p className="text-gray-900 font-semibold">{complaint.assignedTo}</p>
          </div>
        )}

        <div id="resident-complaints" className="hidden mt-4">
          <h3 className="font-semibold text-gray-900 mb-2">Other complaints by this resident</h3>
          {/* Rendered client-side via existing complaints context in full app; placeholder when isolated */}
        </div>
      </div>
    </div>
  )
}

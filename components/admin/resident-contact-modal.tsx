"use client"

import React from 'react'
import { useComplaints } from '@/hooks/use-complaints'

export default function ResidentContactModal({ residentId, name, phone, onClose }: { residentId?: string, name?: string, phone?: string, onClose: () => void }) {
  const { getComplaintsByUser } = useComplaints()
  const complaints = residentId ? getComplaintsByUser(residentId) : []

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-96 p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Resident Details</h3>
          <button onClick={onClose} className="text-gray-500">Close</button>
        </div>
        <div className="mb-4">
          <div className="font-bold text-gray-900">{name || 'Unknown'}</div>
          <div className="text-sm text-gray-600">{phone || '—'}</div>
        </div>
        <div>
          <h4 className="font-medium mb-2">Other complaints</h4>
          <ul className="space-y-2 max-h-48 overflow-auto">
            {complaints.length === 0 ? (
              <li className="text-sm text-gray-500">No other complaints</li>
            ) : (
              complaints.map(c => (
                <li key={c.id} className="text-sm text-gray-800">
                  <div className="font-medium">{c.title}</div>
                  <div className="text-xs text-gray-500">{new Date(c.createdAt).toLocaleString()}</div>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>
  )
}

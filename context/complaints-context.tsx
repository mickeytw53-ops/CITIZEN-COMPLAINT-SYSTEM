"use client"

import type React from "react"
import { createContext, useState, useEffect } from "react"

export interface Complaint {
  id: string
  userId: string
  residentName?: string
  residentPhone?: string
  category: string
  title: string
  description: string
  location: string
  status: "new" | "validated" | "assigned" | "in-progress" | "resolved" | "closed" | "rejected"
  priority: "low" | "medium" | "high" | "urgent"
  createdAt: string
  updatedAt: string
  assignedTo?: string
  notes?: string
  images?: string[]
  assignment?: {
    id?: string
    seenAt?: string
    repliedAt?: string
    resolvedAt?: string
  }
}

export interface ComplaintsContextType {
  complaints: Complaint[]
  addComplaint: (complaint: Omit<Complaint, "id" | "createdAt" | "updatedAt">) => void
  updateComplaint: (id: string, updates: Partial<Complaint>) => void
  getComplaintById: (id: string) => Complaint | undefined
  getComplaintsByUser: (userId: string) => Complaint[]
  getComplaintsByAdmin: () => Complaint[]
  deleteComplaint: (id: string) => void
}

export const ComplaintsContext = createContext<ComplaintsContextType | undefined>(undefined)

export default function ComplaintsProvider({ children, user }: { children: React.ReactNode, user?: any }) {
  const [complaints, setComplaints] = useState<Complaint[]>([])

  // Initialize socket for real-time updates
  useEffect(() => {
    let socket: any = null
    const initSocket = async () => {
      try {
        const { io } = await import('socket.io-client')
        const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
        socket = io(base)
        if (user && user.id) {
          socket.emit('register', user.id)
        }
        socket.on('complaintUpdated', (payload: any) => {
          if (!payload || !payload.complaintId) return
          // update complaint status or other details
          if (payload.status) {
            setComplaints(prev => prev.map(c => c.id === String(payload.complaintId) ? { ...c, status: payload.status, updatedAt: new Date().toISOString() } : c))
          }
        })
      } catch (e) {
        // ignore socket errors
      }
    }
    initSocket()
    return () => {
      try { socket?.disconnect() } catch (e) {}
    }
  }, [user])

  useEffect(() => {
    fetchComplaints()
  }, [])

  const fetchComplaints = async () => {
    try {
      const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
      const token = typeof window !== 'undefined' ? localStorage.getItem('complaint_token') : null
      const headers: any = { 'Content-Type': 'application/json' }
      if (token) headers['Authorization'] = `Bearer ${token}`
      const response = await fetch(`${base}/api/complaints`, { headers })
      if (!response.ok) {
        console.warn('Failed to fetch complaints:', response.status)
        return
      }
      const data = await response.json()
      console.log('Fetched complaints data:', data)
      if (data.success) {
        setComplaints(data.complaints.map((c: any) => ({
          id: (c.id || 0).toString(),
          userId: (c.residentId || 0).toString(),
          residentName: c.resident?.name,
          residentPhone: c.resident?.phone,
          category: c.Category?.name || 'Unknown',
          title: c.title,
          description: c.description,
          location: c.location,
          status: c.status,
          priority: c.priority,
          createdAt: c.submittedAt,
          updatedAt: c.submittedAt,
          assignedTo: c.assignment?.staff?.name,
          notes: c.assignment?.notes,
          images: c.attachments,
          assignment: {
            id: c.assignment?.id && String(c.assignment?.id),
            seenAt: c.assignment?.seenAt,
            repliedAt: c.assignment?.repliedAt,
            resolvedAt: c.assignment?.resolvedAt
          }
        })))
      }
    } catch (error) {
      console.warn('Failed to fetch complaints:', error)
      // Don't set state on error to avoid breaking the app
    }
  }

  const getCategoryId = (categoryName: string): number => {
    const categoryMap: { [key: string]: number } = {
      "Construction Permit and Inspection Bureau": 1,
      "Housing Development Administration Bureau": 2,
      "Workplace Development Bureau": 3,
      "Design and Construction Works Bureau": 4,
      "Planning Commission": 5,
      "Peace and Security Bureau": 6,
      "Urban Beautification and Green Development Bureau": 7,
      "Land Development and Administration Bureau": 8,
      "Land Ownership and Information Bureau": 9
    }
    return categoryMap[categoryName] || 1
  }

  const saveComplaints = (updatedComplaints: Complaint[]) => {
    setComplaints(updatedComplaints)
    localStorage.setItem("complaint_list", JSON.stringify(updatedComplaints))
  }

  const addComplaint = async (complaint: Omit<Complaint, "id" | "createdAt" | "updatedAt">) => {
    try {
      const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
      const token = typeof window !== 'undefined' ? localStorage.getItem('complaint_token') : null
      const headers: any = { 'Content-Type': 'application/json' }
      if (token) headers['Authorization'] = `Bearer ${token}`

      const response = await fetch(`${base}/api/complaints`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          title: complaint.title,
          description: complaint.description,
          categoryId: getCategoryId(complaint.category),
          priority: complaint.priority,
          location: complaint.location,
          attachments: (complaint as any).attachments || []
        })
      });

      if (response.ok) {
        const data = await response.json();
          if (data && data.success && data.complaint) {
          const c = data.complaint;
          const mapped: Complaint = {
            id: (c.id || 0).toString(),
            userId: (c.residentId || 0).toString(),
            residentName: c.resident?.name,
            residentPhone: c.resident?.phone,
            category: c.Category?.name || 'Unknown',
            title: c.title,
            description: c.description,
            location: c.location,
            status: c.status,
            priority: c.priority,
            createdAt: c.submittedAt,
            updatedAt: c.submittedAt,
            assignedTo: c.assignment?.staff?.name,
            notes: c.assignment?.notes,
            images: c.attachments,
            assignment: {
              id: c.assignment?.id && String(c.assignment?.id),
              seenAt: c.assignment?.seenAt,
              repliedAt: c.assignment?.repliedAt,
              resolvedAt: c.assignment?.resolvedAt
            }
          }
          // Prepend new complaint for immediate visibility
          saveComplaints([mapped, ...complaints])
          return
        }
        // Fallback: refresh complaints after successful creation
        fetchComplaints();
      }
    } catch (error) {
      console.error('Failed to create complaint:', error);
    }
  }

  const updateComplaint = (id: string, updates: Partial<Complaint>) => {
    const updated = complaints.map((c) => (c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c))
    saveComplaints(updated)
  }

  const getComplaintById = (id: string) => {
    return complaints.find((c) => c.id === id)
  }

  const getComplaintsByUser = (userId: string) => {
    return complaints.filter((c) => c.userId === userId)
  }

  const getComplaintsByAdmin = () => {
    if (user?.role === 'staff' && user?.department) {
      return complaints.filter((c) => c.category === user.department)
    }
    return complaints
  }

  const deleteComplaint = (id: string) => {
    saveComplaints(complaints.filter((c) => c.id !== id))
  }

  return (
    <ComplaintsContext.Provider
      value={{
        complaints,
        addComplaint,
        updateComplaint,
        getComplaintById,
        getComplaintsByUser,
        getComplaintsByAdmin,
        deleteComplaint,
      }}
    >
      {children}
    </ComplaintsContext.Provider>
  )
}

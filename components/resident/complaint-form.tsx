"use client"

import type React from "react"

import { useState } from "react"
import { useAuth } from "@/hooks/use-auth"
import { useComplaints } from "@/hooks/use-complaints"
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'

const categories = [
  "Construction Permit and Inspection Bureau",
  "Housing Development Administration Bureau",
  "Workplace Development Bureau",
  "Design and Construction Works Bureau",
  "Planning Commission",
  "Peace and Security Bureau",
  "Urban Beautification and Green Development Bureau",
  "Land Development and Administration Bureau",
  "Land Ownership and Information Bureau"
]
const priorities = ["low", "medium", "high"]

type FormValues = {
  category: string
  title: string
  description: string
  location: string
  priority: 'low'|'medium'|'high'
}

export default function ComplaintForm() {
  const { user } = useAuth()
  const { addComplaint } = useComplaints()
  const schema = z.object({
    category: z.string(),
    title: z.string().min(5, 'Title too short'),
    description: z.string().min(10, 'Description too short'),
    location: z.string().min(2),
    priority: z.enum(['low','medium','high'])
  })

  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { category: categories[0], priority: 'medium' } })
  const [files, setFiles] = useState<File[]>([])
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  const uploadFiles = async (filesList: File[]) => {
    const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
    const uploaded: string[] = []
    for (const file of filesList) {
      // Try getting signed URL first
      try {
        const signResp = await fetch(`${base}/api/uploads/sign`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ filename: file.name, contentType: file.type }) })
        if (signResp.ok) {
          const data = await signResp.json()
          if (data && data.uploadUrl) {
            await fetch(data.uploadUrl, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file })
            uploaded.push(data.fileUrl)
            continue
          }
        }
      } catch (e) {
        // fallback to multipart
      }

      // Fallback: multipart upload to backend
      try {
        const form = new FormData()
        form.append('files', file)
        const resp = await fetch(`${base}/api/uploads`, { method: 'POST', body: form })
        if (resp.ok) {
          const d = await resp.json()
          if (d.files && d.files[0] && d.files[0].url) uploaded.push(`${base}${d.files[0].url}`)
        }
      } catch (e) {}
    }
    return uploaded
  }

  const onSubmit = async (values: any) => {
    if (!user) return
    setLoading(true)
    try {
      const attachments = files.length ? await uploadFiles(files) : []
      await addComplaint({
        userId: user.id,
        category: values.category,
        title: values.title,
        description: values.description,
        location: values.location,
        priority: values.priority,
        status: 'new',
        images: [],
        attachments
      } as any)
      setSubmitted(true)
      reset()
      setFiles([])
    } catch (error) {
      console.error('Failed to submit complaint:', error)
      alert('Failed to submit complaint. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Submit New Complaint</h2>

        {submitted && (
          <div className="mb-6 p-4 bg-green-100 text-green-700 rounded-lg border border-green-200">
            Complaint submitted successfully! You can track its status in the Track Complaints tab.
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                id="category"
                {...register('category')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
              <select
                id="priority"
                {...register('priority')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {priorities.map((p) => (
                  <option key={p} value={p}>
                    {p.charAt(0).toUpperCase() + p.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
            <input
              type="text"
              {...register('title')}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Brief title of your complaint"
            />
            {errors.title && <p className="text-sm text-red-600">{(errors.title as any).message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              {...register('description')}
              required
              rows={5}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Detailed description of the issue..."
            />
            {errors.description && <p className="text-sm text-red-600">{(errors.description as any).message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
            <input
              type="text"
              {...register('location')}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Building/Area/Room number"
            />
            {errors.location && <p className="text-sm text-red-600">{(errors.location as any).message}</p>}

          <div>
            <label htmlFor="attachments" className="block text-sm font-medium text-gray-700 mb-2">Attachments</label>
            <input
              id="attachments"
              title="Attach files"
              aria-label="Attachments"
              type="file"
              multiple
              onChange={(e) => setFiles(Array.from(e.target.files || []))}
            />
            {files.length > 0 && <p className="text-sm text-gray-600">{files.length} file(s) selected</p>}
          </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Submitting..." : "Submit Complaint"}
          </button>
        </form>
      </div>
    </div>
  )
}

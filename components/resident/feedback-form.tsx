"use client"

import type React from "react"

import { useState } from "react"
import { useAuth } from "@/hooks/use-auth"

export default function FeedbackForm() {
  const { user } = useAuth()
  const [formData, setFormData] = useState({
    rating: 5,
    serviceQuality: "",
    responseTime: "",
    suggestions: "",
    email: user?.email || "",
  })
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Save feedback to localStorage
    const feedbacks = JSON.parse(localStorage.getItem("complaint_feedback") || "[]")
    feedbacks.push({
      id: Date.now().toString(),
      userId: user?.id,
      ...formData,
      submittedAt: new Date().toISOString(),
    })
    localStorage.setItem("complaint_feedback", JSON.stringify(feedbacks))

    setSubmitted(true)
    setFormData({
      rating: 5,
      serviceQuality: "",
      responseTime: "",
      suggestions: "",
      email: user?.email || "",
    })

    setTimeout(() => setSubmitted(false), 3000)
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Share Your Feedback</h2>
        <p className="text-gray-600 mb-6">Help us improve our complaint management system</p>

        {submitted && (
          <div className="mb-6 p-4 bg-green-100 text-green-700 rounded-lg border border-green-200">
            Thank you for your feedback! We appreciate your input.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Overall Rating</label>
            <div className="flex gap-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setFormData({ ...formData, rating: star })}
                  className={`text-3xl ${formData.rating >= star ? "text-yellow-400" : "text-gray-300"}`}
                >
                  ★
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Service Quality</label>
            <select
              value={formData.serviceQuality}
              onChange={(e) => setFormData({ ...formData, serviceQuality: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select...</option>
              <option value="excellent">Excellent</option>
              <option value="good">Good</option>
              <option value="average">Average</option>
              <option value="poor">Poor</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Response Time</label>
            <select
              value={formData.responseTime}
              onChange={(e) => setFormData({ ...formData, responseTime: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select...</option>
              <option value="very_fast">Very Fast</option>
              <option value="fast">Fast</option>
              <option value="moderate">Moderate</option>
              <option value="slow">Slow</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Suggestions for Improvement</label>
            <textarea
              value={formData.suggestions}
              onChange={(e) => setFormData({ ...formData, suggestions: e.target.value })}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Share your suggestions..."
            />
          </div>

          <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700">
            Submit Feedback
          </button>
        </form>
      </div>
    </div>
  )
}

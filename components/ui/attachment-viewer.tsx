"use client"

import React from 'react'

export default function AttachmentViewer({ urls }: { urls?: string[] }) {
  if (!urls || urls.length === 0) return null

  return (
    <div className="mt-4">
      <h4 className="font-semibold mb-2">Attachments</h4>
      <div className="flex flex-wrap gap-3">
        {urls.map((u, idx) => {
          const isImage = /\.(jpg|jpeg|png|gif|webp|bmp)$/i.test(u)
          return (
            <div key={idx} className="w-28">
              {isImage ? (
                <a href={u} target="_blank" rel="noreferrer" className="block">
                  <img src={u} alt={`attachment-${idx}`} className="w-28 h-20 object-cover rounded" />
                </a>
              ) : (
                <a href={u} target="_blank" rel="noreferrer" className="block px-3 py-2 bg-gray-50 rounded border text-sm text-blue-600">
                  View file
                </a>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

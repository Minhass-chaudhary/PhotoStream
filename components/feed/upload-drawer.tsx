"use client"

import { X } from "lucide-react"
import { UploadForm } from "@/components/feed/upload-form"

interface UploadDrawerProps {
  onClose: () => void
  onUploadSuccess?: () => void
}

export function UploadDrawer({ onClose, onUploadSuccess }: UploadDrawerProps) {
  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />

      {/* Drawer Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-card rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border sticky top-0 bg-card">
            <h2 className="text-xl font-bold text-foreground">Upload Photo</h2>
            <button onClick={onClose} className="p-1 hover:bg-secondary rounded-full transition">
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Form */}
          <UploadForm
            onSuccess={() => {
              onUploadSuccess?.()
              onClose()
            }}
          />
        </div>
      </div>
    </>
  )
}

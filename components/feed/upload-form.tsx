"use client"

import type React from "react"
import { useEffect, useMemo, useRef, useState } from "react"
import { Upload, X, Loader2, Minus, Plus, RotateCcw } from "lucide-react"
import { usePhotos } from "@/context/photo-context"

interface UploadFormProps {
  onSuccess?: () => void
}

export function UploadForm({ onSuccess }: UploadFormProps) {
  const { upload } = usePhotos()
  const [formData, setFormData] = useState({
    file: null as File | null,
    title: "",
    caption: "",
    location: "",
    peoplePresentStr: "",
  })
  const [preview, setPreview] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [imgDims, setImgDims] = useState<{ width: number; height: number } | null>(null)
  const [frameSize, setFrameSize] = useState<{ width: number; height: number }>({ width: 0, height: 0 })
  const frameRef = useRef<HTMLDivElement | null>(null)
  const dragStart = useRef<{ x: number; y: number; offsetX: number; offsetY: number } | null>(null)

  useEffect(() => {
    const updateFrame = () => {
      if (frameRef.current) {
        setFrameSize({ width: frameRef.current.clientWidth, height: frameRef.current.clientHeight })
      }
    }
    updateFrame()
    window.addEventListener("resize", updateFrame)
    return () => window.removeEventListener("resize", updateFrame)
  }, [])

  const baseScale = useMemo(() => {
    if (!imgDims || !frameSize.width || !frameSize.height) return 1
    return Math.max(frameSize.width / imgDims.width, frameSize.height / imgDims.height)
  }, [frameSize.height, frameSize.width, imgDims])

  const clampOffset = (next: { x: number; y: number }, zoomValue = zoom) => {
    if (!imgDims || !frameSize.width || !frameSize.height) return next
    const scaledWidth = imgDims.width * baseScale * zoomValue
    const scaledHeight = imgDims.height * baseScale * zoomValue
    const maxX = Math.max(0, (scaledWidth - frameSize.width) / 2)
    const maxY = Math.max(0, (scaledHeight - frameSize.height) / 2)
    return {
      x: Math.min(Math.max(next.x, -maxX), maxX),
      y: Math.min(Math.max(next.y, -maxY), maxY),
    }
  }

  const startDrag = (clientX: number, clientY: number) => {
    dragStart.current = { x: clientX, y: clientY, offsetX: offset.x, offsetY: offset.y }
  }

  const handleDragMove = (clientX: number, clientY: number) => {
    if (!dragStart.current) return
    const deltaX = clientX - dragStart.current.x
    const deltaY = clientY - dragStart.current.y
    setOffset(clampOffset({ x: dragStart.current.offsetX + deltaX, y: dragStart.current.offsetY + deltaY }))
  }

  const stopDrag = () => {
    dragStart.current = null
  }

  const handleZoomChange = (value: number) => {
    const nextZoom = Math.min(Math.max(value, 1), 3)
    setZoom(nextZoom)
    setOffset((prev) => clampOffset(prev, nextZoom))
  }

  const resetCrop = () => {
    setZoom(1)
    setOffset({ x: 0, y: 0 })
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setFormData((prev) => ({ ...prev, file }))
      const reader = new FileReader()
      reader.onload = (event) => {
        const result = event.target?.result as string
        setPreview(result)
        const img = new Image()
        img.onload = () => {
          setImgDims({ width: img.width, height: img.height })
          resetCrop()
        }
        img.src = result
      }
      reader.readAsDataURL(file)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!formData.file) {
      setError("Please select an image")
      return
    }

    if (!formData.title.trim()) {
      setError("Please add a title")
      return
    }

    setLoading(true)

    try {
      let fileToUpload = formData.file

      if (preview && imgDims && frameSize.width && frameSize.height && formData.file) {
        try {
          const img = new Image()
          img.src = preview
          await new Promise<void>((resolve, reject) => {
            img.onload = () => resolve()
            img.onerror = () => reject(new Error("Failed to load image for cropping"))
          })

          const canvas = document.createElement("canvas")
          const targetWidth = 1080
          const targetHeight = 1920
          canvas.width = targetWidth
          canvas.height = targetHeight
          const ctx = canvas.getContext("2d")
          if (ctx) {
            const scale = baseScale * zoom
            const displayWidth = imgDims.width * scale
            const displayHeight = imgDims.height * scale
            const offsetX = (frameSize.width - displayWidth) / 2 + offset.x
            const offsetY = (frameSize.height - displayHeight) / 2 + offset.y
            const sx = Math.max(0, -offsetX / scale)
            const sy = Math.max(0, -offsetY / scale)
            const sWidth = Math.min(imgDims.width, frameSize.width / scale)
            const sHeight = Math.min(imgDims.height, frameSize.height / scale)

            ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, targetWidth, targetHeight)
            const blob = await new Promise<Blob | null>((resolve) =>
              canvas.toBlob(resolve, formData.file?.type || "image/jpeg", 0.95)
            )
            if (blob) {
              fileToUpload = new File([blob], formData.file?.name || "upload.jpg", { type: blob.type })
            }
          }
        } catch (cropError) {
          console.error("Crop failed, using original file", cropError)
        }
      }

      await upload({
        file: fileToUpload as File,
        title: formData.title,
        caption: formData.caption,
        location: formData.location || undefined,
        people_present: formData.peoplePresentStr
          ? formData.peoplePresentStr.split(",").map((person) => person.trim())
          : undefined,
      })

      onSuccess?.()
    } catch (err) {
      setError("Failed to upload. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-5">
      {/* File Upload */}
      <div>
        <label className="block text-sm font-semibold text-foreground mb-3">Photo</label>
        {preview ? (
          <div className="space-y-3">
            <div
              ref={frameRef}
              className="relative mx-auto w-full max-w-[360px] aspect-[9/16] rounded-xl bg-black overflow-hidden border border-border shadow-[0_20px_60px_-40px_rgba(0,0,0,0.9)]"
              onMouseDown={(e) => startDrag(e.clientX, e.clientY)}
              onMouseMove={(e) => handleDragMove(e.clientX, e.clientY)}
              onMouseUp={stopDrag}
              onMouseLeave={stopDrag}
              onTouchStart={(e) => startDrag(e.touches[0].clientX, e.touches[0].clientY)}
              onTouchMove={(e) => {
                e.preventDefault()
                handleDragMove(e.touches[0].clientX, e.touches[0].clientY)
              }}
              onTouchEnd={stopDrag}
            >
              <img
                src={preview || "/placeholder.svg"}
                alt="Preview"
                className="absolute left-1/2 top-1/2 select-none pointer-events-none"
                style={{
                  transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) scale(${baseScale * zoom})`,
                  transformOrigin: "center",
                }}
              />
              <div className="absolute left-3 top-3 bg-black/60 text-white/80 text-xs px-2 py-1 rounded-full">
                Drag to reposition
              </div>
              <button
                type="button"
                onClick={() => {
                  setPreview("")
                  setFormData((prev) => ({ ...prev, file: null }))
                  setImgDims(null)
                  resetCrop()
                }}
                className="absolute top-3 right-3 p-2 bg-black/60 hover:bg-black/80 text-white rounded-full transition"
                aria-label="Remove"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleZoomChange(zoom - 0.1)}
                className="p-2 rounded-full border border-border text-foreground hover:bg-secondary transition"
                aria-label="Zoom out"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                type="range"
                min={1}
                max={3}
                step={0.05}
                value={zoom}
                onChange={(e) => handleZoomChange(Number(e.target.value))}
                className="flex-1 accent-primary"
              />
              <button
                type="button"
                onClick={() => handleZoomChange(zoom + 0.1)}
                className="p-2 rounded-full border border-border text-foreground hover:bg-secondary transition"
                aria-label="Zoom in"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={resetCrop}
                className="flex items-center gap-1 px-3 py-2 rounded-full border border-border text-foreground hover:bg-secondary transition text-sm"
              >
                <RotateCcw className="w-4 h-4" /> Reset
              </button>
            </div>
          </div>
        ) : (
          <label className="flex flex-col items-center justify-center w-full border-2 border-dashed border-border rounded-xl p-8 text-center cursor-pointer hover:border-primary hover:bg-primary/5 transition">
            <Upload className="w-10 h-10 text-muted-foreground mb-2" />
            <span className="text-sm font-medium text-foreground">Click to select a photo</span>
            <span className="text-xs text-muted-foreground mt-1">PNG, JPG, GIF up to 10MB</span>
            <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          </label>
        )}
      </div>

      {/* Title */}
      <div>
        <label htmlFor="title" className="block text-sm font-semibold text-foreground mb-2">
          Title
        </label>
        <input
          id="title"
          type="text"
          name="title"
          value={formData.title}
          onChange={handleInputChange}
          placeholder="Give your photo a title"
          className="w-full px-4 py-2 border border-border rounded-lg bg-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>

      {/* Caption */}
      <div>
        <label htmlFor="caption" className="block text-sm font-semibold text-foreground mb-2">
          Caption
        </label>
        <textarea
          id="caption"
          name="caption"
          value={formData.caption}
          onChange={handleInputChange}
          placeholder="Write a caption... (optional)"
          rows={3}
          className="w-full px-4 py-2 border border-border rounded-lg bg-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
        />
      </div>

      {/* Location */}
      <div>
        <label htmlFor="location" className="block text-sm font-semibold text-foreground mb-2">
          Location
        </label>
        <input
          id="location"
          type="text"
          name="location"
          value={formData.location}
          onChange={handleInputChange}
          placeholder="Add location (optional)"
          className="w-full px-4 py-2 border border-border rounded-lg bg-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>

      {error && (
        <div className="p-3 bg-destructive/10 border border-destructive rounded-lg text-destructive text-sm">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3 rounded-lg transition flex items-center justify-center gap-2 disabled:opacity-50"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Uploading...
          </>
        ) : (
          "Share Photo"
        )}
      </button>
    </form>
  )
}

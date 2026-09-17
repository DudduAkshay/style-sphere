import { ImagePlus, Replace, Upload } from 'lucide-react'
import { useRef, useState, type DragEvent } from 'react'
import { resizeImageFile } from '../../lib/image'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/jpg'])
const MAX_BYTES = 8 * 1024 * 1024

export function PhotoUploader({
  previewUrl,
  onUpload,
  onReplace,
}: {
  previewUrl: string | null
  onUpload: (dataUrl: string) => void
  onReplace: () => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleFile(file: File | undefined) {
    if (!file) return
    if (!ALLOWED_TYPES.has(file.type) && !file.type.startsWith('image/')) {
      setError('Use a JPG, PNG, or WebP image.')
      return
    }
    if (file.size > MAX_BYTES) {
      setError('Image is too large. Please use a file under 8 MB.')
      return
    }
    setError(null)
    setLoading(true)
    try {
      onUpload(await resizeImageFile(file, 900, 0.85))
    } catch {
      setError('Could not read that image. Try another photo.')
    } finally {
      setLoading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div className="space-y-3">
      <Card
        className={`border-dashed p-4 ${dragging ? 'border-lavender bg-lavender-soft/40' : ''}`}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event: DragEvent) => {
          event.preventDefault()
          setDragging(false)
          void handleFile(event.dataTransfer.files[0])
        }}
      >
        {previewUrl ? (
          <img
            src={previewUrl}
            alt="Uploaded photo preview"
            className="mx-auto max-h-[min(52dvh,480px)] w-full rounded-[1.1rem] object-cover"
          />
        ) : (
          <div className="flex min-h-48 flex-col items-center justify-center px-4 text-center">
            <Upload className="text-lavender" strokeWidth={1.6} />
            <p className="mt-3 font-display text-2xl">Upload your photo</p>
            <p className="mt-1 max-w-xs text-sm text-muted">
              Gallery or drag and drop. Photos stay in this session only.
            </p>
          </div>
        )}
      </Card>

      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" loading={loading} onClick={() => inputRef.current?.click()}>
          <ImagePlus size={18} /> {previewUrl ? 'Choose another' : 'Gallery'}
        </Button>
        <Button variant="soft" disabled={!previewUrl} onClick={onReplace}>
          <Replace size={18} /> Clear photo
        </Button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/*"
        className="sr-only"
        onChange={(event) => void handleFile(event.target.files?.[0])}
      />
      {error ? <p className="text-sm text-danger">{error}</p> : null}
    </div>
  )
}

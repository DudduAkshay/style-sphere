import { Camera, CameraOff } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'

export function CameraCapture({
  onFrameReady,
  previewUrl,
}: {
  onFrameReady: (dataUrl: string) => void
  previewUrl: string | null
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [active, setActive] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [starting, setStarting] = useState(false)

  async function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    setActive(false)
  }

  async function startCamera() {
    setError(null)
    setStarting(true)
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError('Camera is not supported in this browser.')
        return
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
      setActive(true)
    } catch {
      setError('Camera permission denied or unavailable. You can upload a photo instead.')
      setActive(false)
    } finally {
      setStarting(false)
    }
  }

  function captureFrame() {
    const video = videoRef.current
    if (!video || !active) return
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth || 720
    canvas.height = video.videoHeight || 960
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      setError('Could not capture camera frame.')
      return
    }
    ctx.translate(canvas.width, 0)
    ctx.scale(-1, 1)
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    onFrameReady(canvas.toDataURL('image/jpeg', 0.88))
  }

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  return (
    <div className="space-y-3">
      <Card className="overflow-hidden p-0">
        <div className="relative aspect-[3/4] max-h-[min(58dvh,520px)] bg-ink/90">
          {active ? (
            <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              className="h-full w-full scale-x-[-1] object-cover"
            />
          ) : previewUrl ? (
            <img src={previewUrl} alt="Captured frame" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center text-cream">
              <Camera size={28} strokeWidth={1.6} className="opacity-80" />
              <p className="text-sm text-cream/80">Start the camera to see your live feed.</p>
            </div>
          )}
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-2">
        {active ? (
          <Button variant="secondary" onClick={() => void stopCamera()}>
            <CameraOff size={18} /> Stop
          </Button>
        ) : (
          <Button variant="secondary" loading={starting} onClick={() => void startCamera()}>
            <Camera size={18} /> Start camera
          </Button>
        )}
        <Button variant="soft" disabled={!active} onClick={captureFrame}>
          Use this frame
        </Button>
      </div>

      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <p className="text-xs text-muted">
        Live frames stay on your device until you try on. No continuous upload.
      </p>
    </div>
  )
}

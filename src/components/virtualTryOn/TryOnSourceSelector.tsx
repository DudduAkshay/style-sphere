import { Camera, ImagePlus } from 'lucide-react'
import { Card } from '../ui/Card'
import type { VirtualTryOnSourceMode } from '../../stores/virtualTryOnStore'

export function TryOnSourceSelector({
  value,
  onChange,
}: {
  value: VirtualTryOnSourceMode | null
  onChange: (mode: VirtualTryOnSourceMode) => void
}) {
  const options: {
    mode: VirtualTryOnSourceMode
    title: string
    body: string
    icon: typeof Camera
  }[] = [
    {
      mode: 'camera',
      title: 'Use Camera',
      body: 'Live preview, then capture a frame for try-on.',
      icon: Camera,
    },
    {
      mode: 'upload',
      title: 'Upload Photo',
      body: 'Choose a clear photo of yourself from your gallery.',
      icon: ImagePlus,
    },
  ]

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {options.map((option) => {
        const Icon = option.icon
        const active = value === option.mode
        return (
          <button
            key={option.mode}
            type="button"
            onClick={() => onChange(option.mode)}
            className="text-left"
          >
            <Card
              className={`ss-card-hover h-full p-4 transition ${
                active ? 'border-lavender ring-2 ring-lavender/30' : ''
              }`}
            >
              <Icon className="text-lavender" size={22} strokeWidth={1.7} />
              <p className="mt-3 font-semibold">{option.title}</p>
              <p className="mt-1 text-sm text-muted">{option.body}</p>
            </Card>
          </button>
        )
      })}
    </div>
  )
}

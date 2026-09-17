import { useEffect, useState } from 'react'
import { useWardrobeStore } from '../../stores/wardrobeStore'

export function OutfitPreview({ className = '' }: { className?: string }) {
  const wornIds = useWardrobeStore((state) => state.wornIds)
  const flashId = useWardrobeStore((state) => state.flashId)
  const layeredItems = useWardrobeStore((state) => state.layeredItems)
  const layers = layeredItems()
  void wornIds
  const [bump, setBump] = useState(false)

  useEffect(() => {
    if (!flashId) return
    setBump(true)
    const id = window.setTimeout(() => setBump(false), 480)
    return () => window.clearTimeout(id)
  }, [flashId])

  return (
    <div
      className={`relative overflow-hidden rounded-[1.25rem] bg-[linear-gradient(180deg,#2a222c_0%,#1a151c_100%)] ${className}`}
    >
      <div
        className={`relative mx-auto aspect-[3/5] w-full max-w-[220px] transition duration-500 ${
          bump ? 'wardrobe-outfit-pop' : ''
        }`}
      >
        <img
          src="/images/wardrobe/mannequin.svg"
          alt="Fitting mannequin"
          className="absolute inset-0 h-full w-full object-contain"
        />
        {layers.map((item, index) => (
          <img
            key={item.id}
            src={item.layerUrl}
            alt=""
            className="wardrobe-layer absolute inset-0 h-full w-full object-contain"
            style={{ zIndex: 10 + index, animationDelay: `${index * 40}ms` }}
          />
        ))}
      </div>
      {layers.length === 0 ? (
        <p className="pointer-events-none absolute inset-x-4 bottom-4 text-center text-xs text-cream/55">
          Tap the hanger on any piece to wear it
        </p>
      ) : null}
    </div>
  )
}

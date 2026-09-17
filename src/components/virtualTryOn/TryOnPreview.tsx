import type { WardrobeItem } from '../../types'
import { Card } from '../ui/Card'

export function TryOnPreview({
  sourceImageUrl,
  item,
}: {
  sourceImageUrl: string | null
  item: WardrobeItem | null
}) {
  if (!sourceImageUrl && !item) return null

  return (
    <Card className="p-4">
      <p className="text-[11px] tracking-[0.18em] text-gold-deep uppercase">Ready to try on</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-xs font-semibold text-muted">Your photo</p>
          {sourceImageUrl ? (
            <img
              src={sourceImageUrl}
              alt="Try-on source"
              className="aspect-[3/4] w-full rounded-[1.1rem] object-cover"
            />
          ) : (
            <div className="flex aspect-[3/4] items-center justify-center rounded-[1.1rem] bg-lavender-soft/50 text-sm text-muted">
              Add a photo or camera frame
            </div>
          )}
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold text-muted">Wardrobe garment</p>
          {item ? (
            <div className="rounded-[1.1rem] border border-line bg-ivory/60 p-3">
              <img
                src={item.imageUrl}
                alt={item.name}
                className="mx-auto h-36 w-full object-contain"
              />
              <p className="mt-2 font-semibold">{item.name}</p>
              <p className="text-sm text-muted">{item.brand ?? item.category}</p>
            </div>
          ) : (
            <div className="flex aspect-[3/4] items-center justify-center rounded-[1.1rem] bg-lavender-soft/50 text-sm text-muted">
              Select a wardrobe item
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}

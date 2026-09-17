import { formatINR } from '../../lib/format'
import type { WardrobeItem } from '../../types'

export function GarmentCard({
  item,
  selected,
  onSelect,
}: {
  item: WardrobeItem
  selected: boolean
  onSelect: (id: string) => void
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      className={`ss-card-hover overflow-hidden rounded-[1.25rem] border bg-cream text-left transition ${
        selected ? 'border-lavender ring-2 ring-lavender/30' : 'border-line'
      }`}
    >
      <div className="aspect-[4/5] bg-lavender-soft/40">
        <img src={item.imageUrl} alt={item.name} className="h-full w-full object-contain p-3" />
      </div>
      <div className="space-y-1 p-3">
        <p className="line-clamp-2 text-sm font-semibold leading-snug">{item.name}</p>
        <p className="text-xs text-muted">{item.brand ?? 'Sphere Edit'}</p>
        <p className="text-sm font-semibold text-ink">{formatINR(item.price)}</p>
      </div>
    </button>
  )
}

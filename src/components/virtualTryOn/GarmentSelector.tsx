import { Search } from 'lucide-react'
import { WARDROBE_CATEGORIES } from '../../services/wardrobeService'
import type { WardrobeCategory, WardrobeItem } from '../../types'
import { GarmentCard } from './GarmentCard'

export function GarmentSelector({
  items,
  selectedId,
  query,
  category,
  onQueryChange,
  onCategoryChange,
  onSelect,
}: {
  items: WardrobeItem[]
  selectedId: string | null
  query: string
  category: WardrobeCategory
  onQueryChange: (query: string) => void
  onCategoryChange: (category: WardrobeCategory) => void
  onSelect: (id: string) => void
}) {
  return (
    <section>
      <div className="mb-3">
        <h2 className="font-display text-2xl md:text-3xl">Your Wardrobe</h2>
        <p className="text-sm text-muted">
          Pick a piece from your Digital Wardrobe — Opaque Mode fits it as a solid clothing layer.
        </p>
      </div>

      <div className="relative mb-3">
        <Search
          size={16}
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
        />
        <input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search wardrobe…"
          className="min-h-11 w-full rounded-2xl border border-line bg-cream py-2 pr-3 pl-9 text-sm outline-none focus:border-lavender"
        />
      </div>

      <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto pb-1">
        {WARDROBE_CATEGORIES.map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => onCategoryChange(entry.id)}
            className={`min-h-9 shrink-0 rounded-full px-3.5 text-xs font-semibold transition ${
              category === entry.id ? 'bg-[#241c28] text-cream' : 'bg-cream text-muted'
            }`}
          >
            {entry.label}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <p className="rounded-[1.25rem] border border-dashed border-line bg-cream px-4 py-8 text-center text-sm text-muted">
          No wardrobe pieces match this filter.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {items.map((item, index) => (
            <div
              key={item.id}
              className="animate-fade-up"
              style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
            >
              <GarmentCard
                item={item}
                selected={selectedId === item.id}
                onSelect={onSelect}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

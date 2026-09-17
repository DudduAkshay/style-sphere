import { Search, Sparkles } from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FittingRoomPanel } from '../../components/wardrobe/FittingRoomPanel'
import { MyWardrobeSection } from '../../components/wardrobe/MyWardrobeSection'
import { WardrobeProductCard } from '../../components/wardrobe/WardrobeProductCard'
import { PageHeader } from '../../components/ui/PageHeader'
import { WARDROBE_CATEGORIES, WardrobeService } from '../../services/wardrobeService'
import { useWardrobeStore } from '../../stores/wardrobeStore'

export function WardrobePage() {
  const category = useWardrobeStore((state) => state.category)
  const query = useWardrobeStore((state) => state.query)
  const fittingOpen = useWardrobeStore((state) => state.fittingOpen)
  const wornIds = useWardrobeStore((state) => state.wornIds)
  const setCategory = useWardrobeStore((state) => state.setCategory)
  const setQuery = useWardrobeStore((state) => state.setQuery)
  const setFittingOpen = useWardrobeStore((state) => state.setFittingOpen)
  const items = WardrobeService.list()

  useEffect(() => {
    if (wornIds.length > 0 && !fittingOpen) setFittingOpen(true)
  }, [wornIds.length, fittingOpen, setFittingOpen])

  return (
    <div className="pb-4">
      <PageHeader
        title="Digital Wardrobe"
        subtitle="Tap the hanger — build a look in your fitting room."
        action={
          <button
            type="button"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#241c28] px-3 text-xs font-semibold text-cream"
            onClick={() => setFittingOpen(!fittingOpen)}
          >
            <Sparkles size={14} className="text-[#ff8a3d]" />
            {fittingOpen ? 'Hide room' : 'Fitting room'}
            {wornIds.length ? (
              <span className="ml-1 rounded-full bg-[#ff8a3d] px-1.5 py-0.5 text-[10px] text-white">
                {wornIds.length}
              </span>
            ) : null}
          </button>
        }
      />

      <div className="relative mt-1 grid gap-4 lg:grid-cols-[minmax(260px,320px)_1fr]">
        {/* Desktop fitting room */}
        <div className="hidden lg:block">
          <div className="sticky top-6 h-[min(78dvh,720px)]">
            <FittingRoomPanel onClose={() => setFittingOpen(false)} />
          </div>
        </div>

        <div>
          <MyWardrobeSection />

          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-3xl">New Arrivals</h2>
              <p className="text-sm text-muted">{items.length} pieces</p>
            </div>
            <Link
              to="/explore"
              className="text-xs font-semibold text-lavender underline-offset-2 hover:underline"
            >
              Ask a stylist about this look
            </Link>
          </div>

          <div className="relative mb-3">
            <Search
              size={16}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search products…"
              className="min-h-11 w-full rounded-2xl border border-line bg-cream py-2 pr-3 pl-9 text-sm outline-none focus:border-lavender"
            />
          </div>

          <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto pb-1">
            {WARDROBE_CATEGORIES.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => setCategory(entry.id)}
                className={`min-h-9 shrink-0 rounded-full px-3.5 text-xs font-semibold transition ${
                  category === entry.id
                    ? 'bg-[#241c28] text-cream'
                    : 'bg-cream text-muted'
                }`}
              >
                {entry.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {items.map((item, index) => (
              <div
                key={item.id}
                className="animate-fade-up"
                style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
              >
                <WardrobeProductCard item={item} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile fitting room sheet — matches video floating panel */}
      {fittingOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Dismiss fitting room"
            className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
            onClick={() => setFittingOpen(false)}
          />
          <div className="fitting-room-sheet absolute inset-y-0 left-0 w-[min(92vw,360px)] p-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <FittingRoomPanel onClose={() => setFittingOpen(false)} />
          </div>
        </div>
      ) : null}
    </div>
  )
}

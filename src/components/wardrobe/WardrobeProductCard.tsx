import { Heart, Shirt, ShoppingBag, Star } from 'lucide-react'
import { formatINR } from '../../lib/format'
import { useWardrobeStore } from '../../stores/wardrobeStore'
import type { WardrobeItem } from '../../types'

export function WardrobeProductCard({ item }: { item: WardrobeItem }) {
  const favorites = useWardrobeStore((state) => state.favorites)
  const wornIds = useWardrobeStore((state) => state.wornIds)
  const flashId = useWardrobeStore((state) => state.flashId)
  const toggleFavorite = useWardrobeStore((state) => state.toggleFavorite)
  const toggleWear = useWardrobeStore((state) => state.toggleWear)

  const favorited = favorites.includes(item.id)
  const worn = wornIds.includes(item.id)
  const flashing = flashId === item.id
  const onSale = Boolean(item.compareAt && item.compareAt > item.price)

  return (
    <article
      className={`wardrobe-card group relative overflow-hidden rounded-[1.35rem] bg-[#241c28] text-cream shadow-[0_12px_32px_rgba(32,24,32,0.12)] ${
        flashing ? 'wardrobe-card-flash' : ''
      } ${worn ? 'ring-2 ring-[#ff8a3d]/60' : ''}`}
    >
      <button
        type="button"
        aria-label={favorited ? 'Remove favorite' : 'Save item'}
        className="absolute top-3 left-3 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/25 text-cream backdrop-blur-sm transition hover:bg-black/40"
        onClick={() => toggleFavorite(item.id)}
      >
        <Heart size={15} className={favorited ? 'fill-[#ff8a3d] text-[#ff8a3d]' : ''} />
      </button>

      <button
        type="button"
        aria-label={worn ? 'Remove from fitting room' : 'Try on with hanger'}
        className={`absolute top-3 left-13 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-sm transition ${
          worn
            ? 'bg-[#ff8a3d] text-white scale-110'
            : 'bg-black/25 text-cream hover:bg-[#ff8a3d] hover:text-white'
        }`}
        style={{ left: '3.15rem' }}
        onClick={() => toggleWear(item.id)}
      >
        <Shirt size={15} />
      </button>

      <div className="absolute top-3 right-3 z-20 inline-flex items-center gap-1 rounded-full bg-black/25 px-2 py-1 text-[11px] font-semibold text-[#f5d27a] backdrop-blur-sm">
        <Star size={11} className="fill-[#f5d27a] text-[#f5d27a]" />
        {item.rating.toFixed(1)}
      </div>

      {onSale ? (
        <span className="absolute top-14 right-3 z-20 rounded-full bg-[#ff8a3d] px-2 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">
          Sale
        </span>
      ) : null}

      <button
        type="button"
        className="relative block w-full pt-10 pb-16"
        onClick={() => toggleWear(item.id)}
      >
        <img
          src={item.imageUrl}
          alt={item.name}
          className="mx-auto h-44 w-full object-contain transition duration-500 group-hover:scale-[1.04]"
        />
      </button>

      <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-2 p-3 pr-14">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{item.name}</p>
          <p className="mt-0.5 text-sm">
            <span className="font-semibold text-[#ffb07a]">{formatINR(item.price)}</span>
            {onSale ? (
              <span className="ml-2 text-xs text-cream/45 line-through">
                {formatINR(item.compareAt!)}
              </span>
            ) : null}
          </p>
        </div>
      </div>

      {/* Exact video interaction: orange quarter-circle corner CTA */}
      <button
        type="button"
        aria-label="Add to look"
        className="wardrobe-corner absolute right-0 bottom-0 z-20 flex h-16 w-16 items-end justify-end p-3"
        onClick={() => toggleWear(item.id)}
      >
        <span className="wardrobe-corner-fill absolute inset-0 bg-[#ff8a3d]" />
        <ShoppingBag size={18} className="relative z-10 text-white" />
      </button>
    </article>
  )
}

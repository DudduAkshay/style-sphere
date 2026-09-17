import { Heart } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { HandPreview } from '../../components/nails/HandPreview'
import { NailPreferences } from '../../components/nails/NailPreferences'
import { PageHeader } from '../../components/ui/PageHeader'
import { StickyCta } from '../../components/ui/StickyCta'
import { NAIL_ART_CATEGORIES } from '../../constants'
import { mockNailColors } from '../../data/mock'
import { FavoritesService } from '../../services/favoritesService'
import { NailRecommendationService } from '../../services/nailRecommendationService'
import { useAuthStore } from '../../stores/authStore'
import { useFavoritesStore } from '../../stores/favoritesStore'
import { useNailStudioStore } from '../../stores/nailStudioStore'
import { useUiStore } from '../../stores/uiStore'
import type { NailArtCategory } from '../../types'

export function NailDesignsPage() {
  const user = useAuthStore((state) => state.user)
  const [category, setCategory] = useState<NailArtCategory | 'All'>('All')
  const selectedDesignId = useNailStudioStore((state) => state.selectedDesignId)
  const selectedColorId = useNailStudioStore((state) => state.selectedColorId)
  const skinTone = useNailStudioStore((state) => state.skinTone)
  const occasion = useNailStudioStore((state) => state.occasion)
  const savedDesignIds = useNailStudioStore((state) => state.savedDesignIds)
  const selectDesign = useNailStudioStore((state) => state.selectDesign)
  const selectColor = useNailStudioStore((state) => state.selectColor)
  const toggleSavedDesign = useNailStudioStore((state) => state.toggleSavedDesign)
  const pushToast = useUiStore((state) => state.pushToast)
  useFavoritesStore((state) => state.favorites)

  const designs = NailRecommendationService.designs(
    skinTone,
    occasion,
    category,
    selectedColorId,
  )

  return (
    <div>
      <PageHeader
        title="Complete Nail Looks"
        subtitle="Preview every design on a complete hand."
        backTo="/studio/colors"
      />
      <NailPreferences compact />
      <div className="no-scrollbar -mx-4 mt-4 mb-4 flex gap-2 overflow-x-auto px-4">
        {(['All', ...NAIL_ART_CATEGORIES] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setCategory(item)}
            className={`min-h-10 shrink-0 rounded-full px-4 text-sm ${item === category ? 'bg-lavender text-white' : 'bg-cream text-muted'}`}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl">
            {category === 'All' ? `${occasion} looks` : `${category} looks`}
          </h2>
          <p className="mt-1 text-xs text-muted">
            {designs.length} complete-hand suggestions for {skinTone} skin · {occasion}
          </p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {designs.map((design, index) => {
          const color = mockNailColors.find((item) => item.id === design.matchingColorId)
          const selected = selectedDesignId === design.id
          const saved = savedDesignIds.includes(design.id)
          const favorited = user
            ? FavoritesService.isFavorite(user.id, 'nailDesign', design.id)
            : false
          return (
            <article
              key={design.id}
              className={`overflow-hidden rounded-[1.25rem] border bg-cream ${selected ? 'border-lavender ring-2 ring-lavender/40' : 'border-line'}`}
            >
              <button
                type="button"
                className="w-full text-left"
                onClick={() => {
                  selectDesign(design.id)
                  selectColor(design.matchingColorId)
                }}
              >
                <HandPreview
                  skinTone={skinTone}
                  colorHex={color?.hex ?? '#C5B4E3'}
                  accentHex={design.accentHex}
                  pattern={design.pattern}
                  className="w-full"
                />
                <div className="p-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium">{design.name}</p>
                    {index < 3 ? (
                      <span className="shrink-0 rounded-full bg-lavender-soft px-2 py-1 text-[10px] font-semibold text-lavender">
                        Top match
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs text-muted">
                    {color?.name} · {design.style}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-gold-deep">
                    {design.recommendationScore}% match · {occasion}
                  </p>
                </div>
              </button>
              <div className="flex justify-end px-2 pb-2">
                <button
                  type="button"
                  aria-label={`Favorite ${design.name}`}
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-full ${favorited || saved ? 'text-lavender' : 'text-muted'}`}
                  onClick={() => {
                    if (user) FavoritesService.toggle(user.id, 'nailDesign', design.id)
                    toggleSavedDesign(design.id)
                    pushToast(favorited || saved ? 'Removed from favorites' : 'Saved to favorites', 'success')
                  }}
                >
                  <Heart size={16} fill={favorited || saved ? 'currentColor' : 'none'} />
                </button>
              </div>
            </article>
          )
        })}
      </div>
      <StickyCta>
        <Link
          to="/studio/try-on"
          className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-lavender text-sm font-semibold text-white"
        >
          Try On
        </Link>
      </StickyCta>
    </div>
  )
}

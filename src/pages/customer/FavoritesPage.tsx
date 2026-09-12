import { Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DesignerCard } from '../../components/designers/DesignerCard'
import { HandPreview } from '../../components/nails/HandPreview'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { mockNailColors, mockNailDesigns } from '../../data/mock'
import { FavoritesService } from '../../services/favoritesService'
import { DesignerService } from '../../services/designerService'
import { useAuthStore } from '../../stores/authStore'
import { useFavoritesStore } from '../../stores/favoritesStore'
import { useNailStudioStore } from '../../stores/nailStudioStore'

export function FavoritesPage() {
  const user = useAuthStore((state) => state.user)
  useFavoritesStore((state) => state.favorites)
  const looks = useNailStudioStore((state) => state.savedLooks)
  const skinTone = useNailStudioStore((state) => state.skinTone)
  if (!user) return null

  const favorites = FavoritesService.list(user.id)
  const designers = favorites
    .filter((item) => item.type === 'designer')
    .map((item) => DesignerService.getById(item.targetId))
    .filter(Boolean)
  const designs = favorites
    .filter((item) => item.type === 'nailDesign')
    .map((item) => mockNailDesigns.find((design) => design.id === item.targetId))
    .filter(Boolean)
  const savedLooks = favorites
    .filter((item) => item.type === 'look')
    .map((item) => looks.find((look) => look.id === item.targetId))
    .filter(Boolean)

  const empty = designers.length + designs.length + savedLooks.length === 0

  return (
    <div>
      <PageHeader title="Favorites" backTo="/profile" />
      <div className="mb-5 hidden md:block">
        <h2 className="font-display text-3xl">My Favorites</h2>
        <p className="mt-1 text-sm text-muted">Experts, nail designs, and looks you love.</p>
      </div>

      {empty ? (
        <EmptyState
          title="Save the experts and looks you love"
          body="Tap the heart on a designer or design to keep it here."
          action={
            <Link to="/explore" className="inline-flex min-h-11 items-center rounded-full bg-lavender px-5 text-sm font-semibold text-white">
              Explore Experts
            </Link>
          }
        />
      ) : (
        <div className="space-y-8">
          {designers.length > 0 ? (
            <section>
              <h3 className="mb-3 font-display text-2xl">Designers</h3>
              <div className="grid gap-3 md:grid-cols-2">
                {designers.map((designer) =>
                  designer ? (
                    <DesignerCard key={designer.id} designer={designer} to={`/designers/${designer.id}`} />
                  ) : null,
                )}
              </div>
            </section>
          ) : null}

          {designs.length > 0 ? (
            <section>
              <h3 className="mb-3 font-display text-2xl">Nail Designs</h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {designs.map((design) => {
                  if (!design) return null
                  const color = mockNailColors.find((item) => item.id === design.matchingColorId)
                  return (
                    <div key={design.id} className="overflow-hidden rounded-[1.2rem] border border-line bg-cream">
                      <Link to="/studio/designs">
                        <HandPreview
                          skinTone={skinTone}
                          colorHex={color?.hex ?? '#E95778'}
                          accentHex={design.accentHex}
                          pattern={design.pattern}
                          className="w-full"
                        />
                      </Link>
                      <div className="flex items-center justify-between gap-2 p-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">{design.name}</p>
                          <p className="text-xs text-muted">{design.category}</p>
                        </div>
                        <button
                          type="button"
                          aria-label="Remove favorite"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-ivory"
                          onClick={() => FavoritesService.toggle(user.id, 'nailDesign', design.id)}
                        >
                          <Heart size={15} className="fill-lavender text-lavender" />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          ) : null}

          {savedLooks.length > 0 ? (
            <section>
              <h3 className="mb-3 font-display text-2xl">Looks</h3>
              <div className="grid grid-cols-2 gap-3">
                {savedLooks.map((look) =>
                  look ? (
                    <Link
                      key={look.id}
                      to="/studio/looks"
                      className="overflow-hidden rounded-[1.2rem] border border-line bg-cream"
                    >
                      <img
                        src={look.outfitImageUrl}
                        alt={look.name}
                        className="h-28 w-full object-cover bg-lavender-soft"
                      />
                      <p className="truncate px-3 py-2 text-sm font-semibold">{look.name}</p>
                    </Link>
                  ) : null,
                )}
              </div>
            </section>
          ) : null}
        </div>
      )}
    </div>
  )
}

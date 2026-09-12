import { Link } from 'react-router-dom'
import { HandPreview } from '../../components/nails/HandPreview'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { mockNailColors, mockNailDesigns } from '../../data/mock'
import { LooksService } from '../../services/looksService'
import { useAuthStore } from '../../stores/authStore'
import { useNailStudioStore } from '../../stores/nailStudioStore'

export function MyLooksPage() {
  const user = useAuthStore((state) => state.user)
  const savedLooks = useNailStudioStore((state) => state.savedLooks)
  const looks = user ? savedLooks.filter((look) => look.customerId === user.id) : []

  return (
    <div>
      <PageHeader title="My Looks" subtitle="Saved colours, designs, and complete edits." />
      {looks.length === 0 ? (
        <EmptyState
          title="No saved nail looks"
          body="Save your favorite nail combinations and find them here."
          action={
            <Link to="/studio" className="inline-flex min-h-11 items-center rounded-full bg-lavender px-5 text-sm font-semibold text-white">
              Try Nail Studio
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {looks.map((look) => {
            const color = mockNailColors.find((item) => item.id === look.colorId)
            const design = mockNailDesigns.find((item) => item.id === look.designId)
            return (
              <article key={look.id} className="overflow-hidden rounded-[1.35rem] border border-line bg-cream">
                <div className="grid grid-cols-[1fr_1.1fr]">
                  {look.outfitImageUrl ? (
                    <img src={look.outfitImageUrl} alt="" className="h-full min-h-40 object-cover" />
                  ) : (
                    <div className="bg-lavender-soft" />
                  )}
                  <HandPreview
                    skinTone={look.skinTone}
                    colorHex={color?.hex ?? '#C5B4E3'}
                    accentHex={design?.accentHex}
                    pattern={design?.pattern ?? 'solid'}
                    className="w-full"
                  />
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-display text-2xl">{look.name}</h2>
                      <p className="text-sm text-muted">
                        {color?.name} · {design?.name}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="text-sm text-danger"
                      onClick={() => LooksService.remove(look.id)}
                    >
                      Delete
                    </button>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link
                      to="/studio"
                      className="inline-flex min-h-10 items-center rounded-full border border-line bg-ivory px-4 text-xs font-semibold"
                    >
                      Try Again
                    </Link>
                    <Link
                      to="/explore"
                      className="inline-flex min-h-10 items-center rounded-full bg-lavender px-4 text-xs font-semibold text-white"
                    >
                      Book Stylist
                    </Link>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

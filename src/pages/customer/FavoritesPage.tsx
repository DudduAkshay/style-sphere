import { Link } from 'react-router-dom'
import { DesignerCard } from '../../components/designers/DesignerCard'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { FavoritesService } from '../../services/favoritesService'
import { DesignerService } from '../../services/designerService'
import { useAuthStore } from '../../stores/authStore'
import { useFavoritesStore } from '../../stores/favoritesStore'

export function FavoritesPage() {
  const user = useAuthStore((state) => state.user)
  useFavoritesStore((state) => state.favorites)
  if (!user) return null

  const designers = FavoritesService.list(user.id)
    .filter((item) => item.type === 'designer')
    .map((item) => DesignerService.getById(item.targetId))
    .filter(Boolean)

  return (
    <div>
      <PageHeader title="Favorites" backTo="/profile" />
      <div className="mb-5 hidden md:block">
        <h2 className="font-display text-3xl">My Favorites</h2>
        <p className="mt-1 text-sm text-muted">Fashion experts you love.</p>
      </div>

      {designers.length === 0 ? (
        <EmptyState
          title="Save the experts you love"
          body="Tap the heart on a designer profile to keep them here."
          action={
            <Link
              to="/explore"
              className="inline-flex min-h-11 items-center rounded-full bg-lavender px-5 text-sm font-semibold text-white"
            >
              Explore Experts
            </Link>
          }
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {designers.map((designer) =>
            designer ? (
              <DesignerCard key={designer.id} designer={designer} to={`/designers/${designer.id}`} />
            ) : null,
          )}
        </div>
      )}
    </div>
  )
}

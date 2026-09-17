import { SlidersHorizontal } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DesignerCard } from '../../components/designers/DesignerCard'
import { BottomSheet } from '../../components/ui/BottomSheet'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { TextInput, Select } from '../../components/ui/Fields'
import { PageHeader } from '../../components/ui/PageHeader'
import { SPECIALTIES, STYLE_PREFERENCES } from '../../constants'
import { designerMatchScore, DesignerService } from '../../services/designerService'
import { PersonaService } from '../../services/personaService'
import { useAuthStore } from '../../stores/authStore'
import { useBookingStore } from '../../stores/bookingStore'
import { useDesignerStore } from '../../stores/designerStore'
import { usePersonaStore } from '../../stores/personaStore'
import type { ConsultationType, DesignerFilters } from '../../types'

export function ExplorePage() {
  const [params, setParams] = useSearchParams()
  const user = useAuthStore((state) => state.user)
  useDesignerStore((state) => state.designers)
  useBookingStore((state) => state.bookings)
  usePersonaStore((state) => state.personas)
  const persona = user ? PersonaService.get(user.id) : undefined
  const [filtersOpen, setFiltersOpen] = useState(false)

  const query = params.get('q') ?? ''
  const specialty = params.get('specialty') ?? ''
  const typeParam = params.get('type')
  const availability = (params.get('availability') as DesignerFilters['availability']) || 'any'
  const minRating = params.get('rating') ?? ''
  const maxPrice = params.get('price') ?? ''
  const sort = (params.get('sort') as DesignerFilters['sort']) || (persona?.stylePreferences.length ? 'for_you' : 'recommended')

  function patchParams(patch: Record<string, string | null>) {
    const next = new URLSearchParams(params)
    Object.entries(patch).forEach(([key, value]) => {
      if (!value) next.delete(key)
      else next.set(key, value)
    })
    setParams(next)
  }

  const filters: DesignerFilters = useMemo(
    () => ({
      query: query || undefined,
      specialty: specialty || undefined,
      minRating: minRating ? Number(minRating) : undefined,
      availability,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      sort,
      needs: persona?.stylePreferences,
      consultationType:
        typeParam === 'CHAT' || typeParam === 'VOICE' || typeParam === 'VIDEO'
          ? (typeParam as ConsultationType)
          : 'ALL',
    }),
    [query, specialty, minRating, availability, maxPrice, typeParam, sort, persona?.stylePreferences],
  )

  const designers = DesignerService.list(filters)

  const filterControls = (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      <Select
        value={specialty}
        onChange={(event) => patchParams({ specialty: event.target.value || null })}
        aria-label="Specialty"
      >
        <option value="">All specialties</option>
        {SPECIALTIES.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </Select>
      <Select
        value={typeParam ?? 'ALL'}
        aria-label="Consultation type"
        onChange={(event) =>
          patchParams({ type: event.target.value === 'ALL' ? null : event.target.value })
        }
      >
        <option value="ALL">All consultation types</option>
        <option value="CHAT">Chat</option>
        <option value="VOICE">Voice</option>
        <option value="VIDEO">Video</option>
      </Select>
      <Select
        value={minRating}
        onChange={(event) => patchParams({ rating: event.target.value || null })}
        aria-label="Minimum rating"
      >
        <option value="">Any rating</option>
        <option value="4.5">4.5+</option>
        <option value="4.8">4.8+</option>
      </Select>
      <Select
        value={availability}
        onChange={(event) =>
          patchParams({
            availability: event.target.value === 'any' ? null : event.target.value,
          })
        }
        aria-label="Availability"
      >
        <option value="any">Any availability</option>
        <option value="online">Online now</option>
        <option value="today">Open today</option>
      </Select>
      <Select
        value={maxPrice}
        onChange={(event) => patchParams({ price: event.target.value || null })}
        aria-label="Price"
      >
        <option value="">Any price</option>
        <option value="349">Up to ₹349 listed</option>
        <option value="449">Up to ₹449 listed</option>
        <option value="599">Up to ₹599 listed</option>
        <option value="749">Up to ₹749 listed</option>
      </Select>
      <Select
        value={sort}
        onChange={(event) => patchParams({ sort: event.target.value })}
        aria-label="Sort"
      >
        <option value="recommended">Recommended</option>
        <option value="for_you">For your style</option>
        <option value="rating">Top Rated</option>
        <option value="popular">Most Popular</option>
        <option value="price_asc">Price Low → High</option>
        <option value="available">Available Now</option>
      </Select>
    </div>
  )

  return (
    <div>
      <PageHeader title="Explore" showMenu />
      <div className="-mt-1 mb-4 md:mt-0">
        <h2 className="font-display text-[1.9rem] leading-tight md:text-[2.3rem]">Find Your Style Expert</h2>
        <p className="mt-1 text-sm text-muted">Search designers, specialties, and consultation styles.</p>
      </div>

      {persona?.stylePreferences.length ? (
        <div className="mb-4">
          <p className="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">Matched to your needs</p>
          <div className="flex flex-wrap gap-2">
            {persona.stylePreferences.map((id) => (
              <span key={id} className="rounded-full bg-lavender-soft px-3 py-1 text-xs font-semibold text-lavender">
                {STYLE_PREFERENCES.find((item) => item.id === id)?.label}
              </span>
            ))}
            <button
              type="button"
              className="rounded-full border border-line px-3 py-1 text-xs font-semibold"
              onClick={() => patchParams({ sort: sort === 'for_you' ? 'recommended' : 'for_you' })}
            >
              {sort === 'for_you' ? 'Showing matches' : 'Show my matches'}
            </button>
          </div>
        </div>
      ) : null}

      <div className="mb-4 flex gap-2">
        <TextInput
          value={query}
          onChange={(event) => patchParams({ q: event.target.value || null })}
          placeholder="Search designers, specialties..."
          aria-label="Search designers"
          className="flex-1"
        />
        <Button
          variant="secondary"
          className="md:hidden"
          aria-label="Open filters"
          onClick={() => setFiltersOpen(true)}
        >
          <SlidersHorizontal size={18} />
        </Button>
      </div>

      <div className="mb-5 hidden md:block">{filterControls}</div>

      <p className="mb-3 text-xs font-semibold tracking-wide text-muted uppercase">
        {designers.length} experts
      </p>

      {designers.length === 0 ? (
        <EmptyState
          title="No designers match"
          body="Relax a filter or try another specialty to see more stylists."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setParams({})
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {designers.map((designer) => (
            <DesignerCard
              key={designer.id}
              designer={designer}
              to={`/designers/${designer.id}`}
              matchScore={persona ? designerMatchScore(designer, persona.stylePreferences) : 0}
            />
          ))}
        </div>
      )}

      <BottomSheet open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Filters & sort">
        {filterControls}
        <Button className="mt-4" fullWidth onClick={() => setFiltersOpen(false)}>
          Show {designers.length} experts
        </Button>
      </BottomSheet>
    </div>
  )
}

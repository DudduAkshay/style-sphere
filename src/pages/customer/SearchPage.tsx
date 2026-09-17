import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { DesignerCard } from '../../components/designers/DesignerCard'
import { EmptyState } from '../../components/ui/EmptyState'
import { TextInput } from '../../components/ui/Fields'
import { PageHeader } from '../../components/ui/PageHeader'
import { DISCOVERY_CATEGORIES } from '../../constants'
import { DesignerService } from '../../services/designerService'
import { useDesignerStore } from '../../stores/designerStore'

const suggestions = [
  { label: 'Bridal', href: '/explore?specialty=Bridal%20Fashion' },
  { label: 'Celebrity', href: '/explore?specialty=Celebrity%20Styling' },
  { label: 'Party Styling', href: '/explore?specialty=Party%20Styling' },
  { label: 'Video consultation', href: '/explore?type=VIDEO' },
  { label: 'Online now', href: '/explore?availability=online' },
  { label: 'Voice call', href: '/explore?type=VOICE' },
]

export function SearchPage() {
  const [query, setQuery] = useState('')
  useDesignerStore((state) => state.designers)

  const designers = useMemo(
    () => (query.trim() ? DesignerService.list({ query: query.trim(), sort: 'recommended' }) : []),
    [query],
  )

  const categoryHits = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return DISCOVERY_CATEGORIES.filter(
      (item) => item.label.toLowerCase().includes(q) || item.specialty.toLowerCase().includes(q),
    )
  }, [query])

  return (
    <div>
      <PageHeader title="Search" backTo="/home" />
      <div className="mb-5 hidden md:block">
        <h2 className="font-display text-3xl">Search StyleSphere</h2>
        <p className="mt-1 text-sm text-muted">Designers, specialties, and fashion categories.</p>
      </div>

      <div className="relative mb-5">
        <Search className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" size={18} />
        <TextInput
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search designers, specialties..."
          aria-label="Global search"
          className="pl-10"
          autoFocus
        />
      </div>

      {!query.trim() ? (
        <section>
          <p className="mb-3 text-xs font-semibold tracking-wide text-muted uppercase">Suggestions</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((item) => (
              <Link
                key={item.label}
                to={item.href}
                className="rounded-full border border-line bg-cream px-4 py-2 text-sm font-semibold"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {DISCOVERY_CATEGORIES.map((category) => (
              <Link
                key={category.id}
                to={`/explore?specialty=${encodeURIComponent(category.specialty)}`}
                className="rounded-[1.1rem] border border-line bg-cream px-3 py-4 text-center text-sm font-semibold"
              >
                {category.label}
              </Link>
            ))}
          </div>
        </section>
      ) : (
        <div className="space-y-6">
          {categoryHits.length > 0 ? (
            <section>
              <p className="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">Categories</p>
              <div className="space-y-2">
                {categoryHits.map((item) => (
                  <Link
                    key={item.id}
                    to={`/explore?specialty=${encodeURIComponent(item.specialty)}`}
                    className="block rounded-[1.1rem] border border-line bg-cream px-4 py-3 text-sm font-semibold"
                  >
                    {item.label} stylists
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          <section>
            <p className="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">
              Designers · {designers.length}
            </p>
            {designers.length === 0 ? (
              <EmptyState title="No matches" body="Try a specialty like Bridal or Celebrity." />
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {designers.map((designer) => (
                  <DesignerCard key={designer.id} designer={designer} to={`/designers/${designer.id}`} />
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}

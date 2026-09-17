import { BadgeCheck, Heart, MessageCircle, Phone, Share2, Video } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Avatar } from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { Stars } from '../../components/ui/Stars'
import { StickyCta } from '../../components/ui/StickyCta'
import { formatDate, formatINR } from '../../lib/format'
import { DesignerService } from '../../services/designerService'
import { FavoritesService } from '../../services/favoritesService'
import { useAuthStore } from '../../stores/authStore'
import { useDesignerStore } from '../../stores/designerStore'
import { useFavoritesStore } from '../../stores/favoritesStore'
import { useUiStore } from '../../stores/uiStore'
import type { ConsultationType } from '../../types'

const typeMeta: Record<ConsultationType, { label: string; icon: typeof Video }> = {
  CHAT: { label: 'Chat', icon: MessageCircle },
  VOICE: { label: 'Voice', icon: Phone },
  VIDEO: { label: 'Video', icon: Video },
}

export function DesignerProfilePage() {
  const { designerId = '' } = useParams()
  const user = useAuthStore((state) => state.user)
  const pushToast = useUiStore((state) => state.pushToast)
  useDesignerStore((state) => state.designers)
  useFavoritesStore((state) => state.favorites)
  const designer = DesignerService.getById(designerId)
  const portfolio = DesignerService.getPortfolio(designerId)
  const reviews = DesignerService.getReviews(designerId)
  const availability = DesignerService.getAvailability(designerId)
  const favorited = user ? FavoritesService.isFavorite(user.id, 'designer', designerId) : false

  if (!designer) {
    return <EmptyState title="Designer unavailable" body="This profile could not be found." />
  }

  return (
    <div>
      <PageHeader
        title="Profile"
        backTo="/explore"
        action={
          <div className="flex gap-1">
            <button
              type="button"
              aria-label={favorited ? 'Remove favorite' : 'Save favorite'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-cream"
              onClick={() => {
                if (!user) return
                FavoritesService.toggle(user.id, 'designer', designer.id)
              }}
            >
              <Heart size={17} className={favorited ? 'fill-lavender text-lavender' : 'text-ink'} />
            </button>
            <button
              type="button"
              aria-label="Share profile"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-cream"
              onClick={() => {
                void navigator.clipboard?.writeText(window.location.href)
                pushToast('Profile link copied', 'success')
              }}
            >
              <Share2 size={17} />
            </button>
          </div>
        }
      />

      <div className="flex items-start gap-4">
        <Avatar src={designer.avatarUrl} alt={designer.name} size={96} online={designer.online} />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-1.5 font-display text-3xl leading-tight">
            {designer.name}
            {designer.verified ? (
              <BadgeCheck size={20} className="text-lavender" aria-label="Verified" />
            ) : null}
          </p>
          <p className="text-sm text-muted">{designer.professionalTitle}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
            <Stars value={designer.rating} />
            <span>
              {designer.rating} · {designer.reviewCount} reviews
            </span>
            <Badge tone={designer.online ? 'success' : 'muted'}>
              {designer.online ? 'Online now' : 'Offline'}
            </Badge>
          </div>
          <div className="mt-3 hidden gap-2 md:flex">
            <button
              type="button"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line bg-cream px-4 text-xs font-semibold"
              onClick={() => {
                if (!user) return
                FavoritesService.toggle(user.id, 'designer', designer.id)
              }}
            >
              <Heart size={14} className={favorited ? 'fill-lavender text-lavender' : ''} />
              {favorited ? 'Saved' : 'Favorite'}
            </button>
            <button
              type="button"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line bg-cream px-4 text-xs font-semibold"
              onClick={() => {
                void navigator.clipboard?.writeText(window.location.href)
                pushToast('Profile link copied', 'success')
              }}
            >
              <Share2 size={14} /> Share
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-4 gap-2">
        {[
          { label: 'Experience', value: `${designer.experienceYears} yrs` },
          { label: 'Clients', value: String(designer.clientsServed) },
          { label: 'Rating', value: designer.rating.toFixed(1) },
          { label: 'Reviews', value: String(designer.reviewCount) },
        ].map((stat) => (
          <div key={stat.label} className="rounded-[1.1rem] border border-line bg-cream py-3 text-center">
            <p className="font-display text-xl md:text-2xl">{stat.value}</p>
            <p className="text-[10px] text-muted md:text-[11px]">{stat.label}</p>
          </div>
        ))}
      </div>

      <section className="mt-6">
        <h2 className="font-display text-2xl">About</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink/90">{designer.bio}</p>
        <p className="mt-2 text-xs text-muted">
          {designer.location} · {designer.languages.join(' · ')}
        </p>
      </section>

      <section className="mt-6">
        <h2 className="font-display text-2xl">Expertise</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {designer.specialties.map((item) => (
            <Badge key={item}>{item}</Badge>
          ))}
        </div>
        <ul className="mt-3 space-y-1 text-sm text-muted">
          {designer.expertise.map((item) => (
            <li key={item}>· {item}</li>
          ))}
        </ul>
      </section>

      <section className="mt-6">
        <h2 className="font-display text-2xl">
          {designer.online ? 'Talk now' : 'Services'}
        </h2>
          {designer.online ? (
            <p className="mt-1 text-sm text-muted">
              {designer.name.split(' ')[0]} is online — send a request, then you both start after she
              accepts.
            </p>
          ) : null}
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {(Object.keys(typeMeta) as ConsultationType[]).map((type) => {
            const Icon = typeMeta[type].icon
            const label =
              type === 'CHAT' ? 'Chat now' : type === 'VOICE' ? 'Voice now' : 'Video now'
            return (
              <Link
                key={type}
                to={`/designers/${designer.id}/book?type=${type}`}
                className={`rounded-[1.2rem] border p-4 transition ${
                  designer.online && type === 'CHAT'
                    ? 'border-lavender/50 bg-[linear-gradient(180deg,#f7f2ff_0%,#fffbf8_100%)] shadow-sm'
                    : 'border-line bg-cream hover:border-lavender/40'
                }`}
              >
                <Icon size={18} className="text-lavender" />
                <p className="mt-2 text-sm font-medium">
                  {designer.online ? label : typeMeta[type].label}
                </p>
                <p className="text-xs text-muted">
                  per {designer.priceBasisMinutes || 15} min
                </p>
                <p className="mt-1 font-semibold text-gold-deep">
                  {formatINR(designer.pricing[type])}
                </p>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="mt-6">
        <h2 className="font-display text-2xl">Portfolio</h2>
        {portfolio.length === 0 ? (
          <p className="mt-2 text-sm text-muted">Portfolio coming soon.</p>
        ) : (
          <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3">
            {portfolio.map((item) => (
              <figure key={item.id} className="overflow-hidden rounded-[1.2rem]">
                <img src={item.imageUrl} alt={item.caption} className="h-44 w-full object-cover md:h-52" />
                <figcaption className="bg-cream px-3 py-2 text-xs text-muted">{item.caption}</figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>

      <section className="mt-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl">Reviews</h2>
            <p className="mt-1 flex items-center gap-2 text-sm">
              <span className="font-display text-3xl">{designer.rating}</span>
              <Stars value={designer.rating} />
            </p>
          </div>
        </div>
        <div className="mt-3 space-y-3">
          {reviews.map((review) => (
            <Card key={review.id} className="p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="font-medium">{review.customerName}</p>
                <Stars value={review.rating} />
              </div>
              <p className="mt-1 text-[11px] text-muted">{formatDate(review.createdAt.slice(0, 10))}</p>
              <p className="mt-2 text-sm text-muted">{review.text}</p>
            </Card>
          ))}
        </div>
      </section>

      {!designer.online && availability ? (
        <section className="mt-6 mb-2">
          <h2 className="font-display text-2xl">Availability</h2>
          <p className="mt-2 text-sm text-muted">
            Durations offered: {availability.durations.map((item) => `${item} min`).join(', ')}
          </p>
          <p className="mt-1 text-xs text-muted">
            Slots are generated from working hours, breaks, and existing bookings.
          </p>
        </section>
      ) : null}

      <StickyCta>
        <Link
          to={`/designers/${designer.id}/book?type=${designer.online ? 'CHAT' : 'VIDEO'}`}
          className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-lavender text-sm font-semibold text-white"
        >
          {designer.online
            ? `Chat now · ${formatINR(designer.pricing.CHAT)}`
            : 'Book Consultation'}
        </Link>
      </StickyCta>
    </div>
  )
}

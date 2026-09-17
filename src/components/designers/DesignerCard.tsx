import { BadgeCheck, Heart, MessageCircle, Phone, Video } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatINR } from '../../lib/format'
import { FavoritesService } from '../../services/favoritesService'
import { useAuthStore } from '../../stores/authStore'
import { useFavoritesStore } from '../../stores/favoritesStore'
import type { Designer } from '../../types'
import { Avatar } from '../ui/Avatar'
import { Badge } from '../ui/Badge'
import { Card } from '../ui/Card'
import { Stars } from '../ui/Stars'

export function DesignerCard({
  designer,
  to,
  compact,
  matchScore,
}: {
  designer: Designer
  to: string
  compact?: boolean
  matchScore?: number
}) {
  const user = useAuthStore((state) => state.user)
  useFavoritesStore((state) => state.favorites)
  const favorited = user
    ? FavoritesService.isFavorite(user.id, 'designer', designer.id)
    : false
  const starting = Math.min(designer.pricing.CHAT, designer.pricing.VOICE, designer.pricing.VIDEO)

  if (compact) {
    return (
      <Link to={to} className="block w-44 shrink-0 focus-visible:outline-offset-4">
        <Card className="ss-card-hover overflow-hidden p-0">
          <div className="relative bg-lavender-soft/50 p-3 pb-0">
            <Avatar src={designer.avatarUrl} alt={designer.name} size={72} online={designer.online} />
          </div>
          <div className="p-3">
            <p className="truncate text-sm font-semibold">{designer.name}</p>
            <p className="truncate text-[11px] text-muted">{designer.professionalTitle}</p>
            <div className="mt-1 flex items-center gap-1 text-[11px] text-muted">
              <Stars value={designer.rating} />
              <span>{designer.rating}</span>
            </div>
            <p className="mt-1 text-xs font-semibold text-gold-deep">
              {designer.online
                ? `Chat ${formatINR(designer.pricing.CHAT)}`
                : `Video ${formatINR(designer.pricing.VIDEO)}`}
            </p>
            {designer.online ? (
              <p className="mt-1 text-[10px] font-semibold tracking-wide text-success uppercase">
                Online · Chat now
              </p>
            ) : null}
          </div>
        </Card>
      </Link>
    )
  }

  return (
    <Card className="ss-card-hover p-3">
      <div className="flex gap-3">
        <Link to={to} className="shrink-0 focus-visible:outline-offset-4">
          <Avatar src={designer.avatarUrl} alt={designer.name} size={72} online={designer.online} />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <Link to={to} className="min-w-0 focus-visible:outline-offset-4">
              <p className="flex items-center gap-1 truncate font-medium text-ink">
                {designer.name}
                {designer.verified ? (
                  <BadgeCheck size={15} className="shrink-0 text-lavender" aria-label="Verified" />
                ) : null}
              </p>
              <p className="truncate text-xs text-muted">{designer.professionalTitle}</p>
            </Link>
            <button
              type="button"
              aria-label={favorited ? 'Remove favorite' : 'Save favorite'}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ivory"
              onClick={(event) => {
                event.preventDefault()
                if (!user) return
                FavoritesService.toggle(user.id, 'designer', designer.id)
              }}
            >
              <Heart
                size={16}
                className={favorited ? 'fill-lavender text-lavender' : 'text-muted'}
              />
            </button>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
            <span className="inline-flex items-center gap-1">
              <Stars value={designer.rating} />
              {designer.rating} ({designer.reviewCount})
            </span>
            <span>· {designer.experienceYears} yrs</span>
            <span className="font-semibold text-gold-deep">
              from {formatINR(starting)}/{designer.priceBasisMinutes || 15}m
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {designer.specialties.slice(0, 2).map((item) => (
              <Badge key={item}>{item}</Badge>
            ))}
            <Badge tone={designer.online ? 'success' : 'muted'}>
              {designer.online ? 'Online' : designer.location}
            </Badge>
            {matchScore ? <Badge tone="lavender">Matches your style</Badge> : null}
          </div>
          <div className="mt-2 flex items-center gap-3 text-[11px] text-muted">
            <span className="inline-flex items-center gap-1">
              <MessageCircle size={12} /> Chat {formatINR(designer.pricing.CHAT)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Phone size={12} /> Voice {formatINR(designer.pricing.VOICE)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Video size={12} /> Video {formatINR(designer.pricing.VIDEO)}
            </span>
          </div>
          <div className="mt-3 flex gap-2">
            <Link
              to={to}
              className="inline-flex min-h-10 flex-1 items-center justify-center rounded-full border border-line bg-cream text-xs font-semibold text-ink"
            >
              View Profile
            </Link>
            <Link
              to={`/designers/${designer.id}/book?type=${designer.online ? 'CHAT' : 'VIDEO'}`}
              className="inline-flex min-h-10 flex-1 items-center justify-center rounded-full bg-lavender text-xs font-semibold text-white"
            >
              {designer.online ? 'Chat now' : 'Book'}
            </Link>
          </div>
        </div>
      </div>
    </Card>
  )
}

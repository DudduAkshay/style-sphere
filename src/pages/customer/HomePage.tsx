import {
  BadgeCheck,
  HeartHandshake,
  Lock,
  MessageCircle,
  Phone,
  ShieldCheck,
  Shirt,
  Sparkles,
  Star,
  Video,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { DesignerCard } from '../../components/designers/DesignerCard'
import { HandPreview } from '../../components/nails/HandPreview'
import { FloralDecor } from '../../components/ui/FloralDecor'
import { PageHeader } from '../../components/ui/PageHeader'
import { Stars } from '../../components/ui/Stars'
import { DISCOVERY_CATEGORIES } from '../../constants'
import { mockNailColors } from '../../data/mock'
import { formatINR } from '../../lib/format'
import { DesignerService } from '../../services/designerService'
import { NailRecommendationService } from '../../services/nailRecommendationService'
import { useAuthStore } from '../../stores/authStore'
import { useDesignerStore } from '../../stores/designerStore'
import { useNailStudioStore } from '../../stores/nailStudioStore'

const howSteps = [
  { title: 'Find Your Expert', body: 'Browse verified stylists by specialty, price, and availability.' },
  { title: 'Choose Your Consultation', body: 'Pick chat, voice, or video — whatever fits your moment.' },
  { title: 'Book Your Time', body: 'Select a duration and slot generated from real availability.' },
  { title: 'Get Styled', body: 'Join your session and leave with a clearer, more confident look.' },
]

const trustItems = [
  { icon: BadgeCheck, title: 'Verified Experts', body: 'Professionals reviewed for portfolio and client care.' },
  { icon: Lock, title: 'Secure Payments', body: 'Mock checkout today — ready for Razorpay or Stripe.' },
  { icon: HeartHandshake, title: 'Personalized Advice', body: 'Advice tailored to your body, occasion, and taste.' },
  { icon: Video, title: 'Flexible Consultations', body: 'Chat, voice, or video — book what you need.' },
  { icon: Star, title: 'Real Reviews', body: 'Transparent ratings from StyleSphere clients.' },
  { icon: ShieldCheck, title: 'Private Conversations', body: 'Your looks and chats stay in your account.' },
]

const inspiration = [
  { title: 'Trending Nail Looks', to: '/studio', image: '/images/nails/designs/french-lilac.svg' },
  { title: 'Popular Styling', to: '/explore', image: '/images/portfolio/blush-drape.svg' },
  { title: 'Bridal Inspiration', to: '/explore?specialty=Bridal%20Fashion', image: '/images/portfolio/ivory-lehenga.svg' },
  { title: 'Party Looks', to: '/explore?specialty=Party%20Styling', image: '/images/portfolio/cocktail.svg' },
]

export function HomePage() {
  const user = useAuthStore((state) => state.user)
  const skinTone = useNailStudioStore((state) => state.skinTone)
  const occasion = useNailStudioStore((state) => state.occasion)
  useDesignerStore((state) => state.designers)
  const online = DesignerService.list({ availability: 'online', sort: 'available' })
  const featured = DesignerService.featured()
  const reviews = DesignerService.allReviews().slice(0, 4)
  const onlineCount = DesignerService.onlineCount()
  const trendingNails = NailRecommendationService.designs(skinTone, occasion).slice(0, 10)

  return (
    <div className="space-y-12 md:space-y-16">
      <PageHeader title="Home" showMenu />

      {/* Hero */}
      <section className="relative overflow-hidden rounded-[1.75rem] border border-lavender/15 bg-[linear-gradient(145deg,#fde7ed_0%,#fffbf7_48%,#f8ebe4_100%)] px-5 py-8 md:px-10 md:py-14">
        <FloralDecor className="pointer-events-none absolute -right-8 -top-6 h-36 w-44 opacity-60" />
        <div className="relative z-10 grid gap-8 md:grid-cols-[1.1fr_0.9fr] md:items-center">
          <div>
            <p className="text-[11px] tracking-[0.22em] text-gold-deep uppercase">StyleSphere</p>
            <h2 className="mt-2 max-w-[12ch] font-display text-[2.4rem] leading-[1.05] md:text-[3.4rem]">
              Your Style.
              <br />
              Your Experts.
              <br />
              Your Sphere.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted md:text-base">
              Discover your perfect look, explore beauty inspiration, and connect with fashion experts who understand your style
              {user ? `, ${user.name.split(' ')[0]}` : ''}.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/wardrobe"
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-lavender px-6 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(233,87,120,0.22)]"
              >
                Open Digital Wardrobe
              </Link>
              <Link
                to="/explore"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-line bg-cream px-6 text-sm font-semibold text-ink"
              >
                Explore Experts
              </Link>
            </div>
          </div>
          <div className="relative hidden overflow-hidden rounded-[1.4rem] md:block">
            <img
              src="/images/portfolio/blush-drape.svg"
              alt="Soft blush draped evening look"
              className="h-72 w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/25 to-transparent" />
          </div>
        </div>
      </section>

      {/* Online experts */}
      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-[11px] tracking-[0.18em] text-gold-deep uppercase">Live now</p>
            <h3 className="font-display text-[1.85rem] leading-tight">Fashion Experts Online Now</h3>
            <p className="mt-1 text-sm text-muted">● {onlineCount} fashion experts online</p>
          </div>
          <Link to="/explore?availability=online" className="shrink-0 text-sm font-semibold text-lavender">
            View All Experts
          </Link>
        </div>
        <div className="no-scrollbar -mx-1 flex gap-3 overflow-x-auto px-1 pb-1 md:grid md:grid-cols-4 md:overflow-visible">
          {online.slice(0, 8).map((designer) => (
            <DesignerCard key={designer.id} designer={designer} to={`/designers/${designer.id}`} compact />
          ))}
        </div>
      </section>

      {/* Quick services */}
      <section>
        <h3 className="font-display text-[1.85rem]">Quick Services</h3>
        <p className="mt-1 text-sm text-muted">Nails, fashion try-on, and designer consultations.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {[
            { to: '/studio', icon: Sparkles, title: 'AI Nail Studio', body: 'Find nails that match your outfit.' },
            { to: '/virtual-try-on', icon: Shirt, title: 'Virtual Try-On', body: 'Opaque Mode fashion try-on with photo or camera.' },
            { to: '/explore', icon: Star, title: 'Designer Consultation', body: 'Talk to a fashion expert.' },
            { to: '/explore?type=VIDEO', icon: Video, title: 'Video Styling', body: 'Get personalized styling advice.' },
            { to: '/explore?type=CHAT', icon: MessageCircle, title: 'Chat With Expert', body: 'Quick style guidance.' },
          ].map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.title}
                to={item.to}
                className="ss-card-hover rounded-[1.25rem] border border-line bg-cream p-4"
              >
                <Icon className="text-lavender" size={20} strokeWidth={1.7} />
                <p className="mt-3 font-semibold">{item.title}</p>
                <p className="mt-1 text-sm text-muted">{item.body}</p>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Nail studio promo */}
      <section className="relative overflow-hidden rounded-[1.75rem] border border-line bg-cream px-5 py-7 md:grid md:grid-cols-2 md:gap-8 md:px-8 md:py-10">
        <FloralDecor className="pointer-events-none absolute -left-6 bottom-0 h-28 w-36 opacity-50" />
        <div className="relative z-10">
          <p className="text-[11px] tracking-[0.18em] text-lavender uppercase">AI Nail Studio</p>
          <h3 className="mt-2 font-display text-[2rem] leading-tight md:text-[2.4rem]">
            Your Outfit.
            <br />
            Your Perfect Nails.
          </h3>
          <ol className="mt-4 space-y-2 text-sm text-muted">
            <li>1. Upload outfit</li>
            <li>2. AI analysis & dominant colours</li>
            <li>3. Nail colours, art & try-on</li>
          </ol>
          <Link
            to="/studio"
            className="mt-6 inline-flex min-h-12 items-center justify-center rounded-full bg-lavender px-6 text-sm font-semibold text-white"
          >
            Try Nail Studio
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 md:mt-0">
          <img src="/images/outfits/lavender-evening.svg" alt="Outfit upload example" className="h-36 rounded-[1.1rem] object-cover" />
          <img src="/images/nails/designs/french-lilac.svg" alt="Nail art recommendation" className="h-36 rounded-[1.1rem] object-cover" />
          <img src="/images/nails/lavender-mist.svg" alt="Recommended nail colour" className="h-36 rounded-[1.1rem] object-cover" />
          <img src="/images/hands/medium.svg" alt="Virtual try-on preview" className="h-36 rounded-[1.1rem] object-cover" />
        </div>
      </section>

      {/* Featured designers */}
      <section>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h3 className="font-display text-[1.85rem]">Meet Your Style Experts</h3>
            <p className="mt-1 text-sm text-muted">Verified designers ready for chat, voice, and video.</p>
          </div>
          <Link to="/explore" className="text-sm font-semibold text-lavender">
            Explore All
          </Link>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {featured.slice(0, 4).map((designer) => (
            <DesignerCard key={designer.id} designer={designer} to={`/designers/${designer.id}`} />
          ))}
        </div>
      </section>

      {/* Specialties */}
      <section>
        <h3 className="font-display text-[1.85rem]">Browse by Specialty</h3>
        <p className="mt-1 text-sm text-muted">Discovery categories that filter the designer marketplace.</p>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {DISCOVERY_CATEGORIES.map((category) => (
            <Link
              key={category.id}
              to={`/explore?specialty=${encodeURIComponent(category.specialty)}`}
              className="rounded-[1.15rem] border border-line bg-cream px-3 py-4 text-center text-sm font-semibold"
            >
              {category.label}
            </Link>
          ))}
        </div>
      </section>

      {/* Trending nails */}
      <section>
        <div className="mb-4 flex items-end justify-between">
          <h3 className="font-display text-[1.85rem]">Trending Nail Looks</h3>
          <Link to="/studio" className="text-sm font-semibold text-lavender">
            Open Studio
          </Link>
        </div>
        <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
          {trendingNails.map((design) => {
            const color = mockNailColors.find((item) => item.id === design.matchingColorId)
            return (
              <Link
                key={design.id}
                to="/studio/designs"
                className="w-36 shrink-0 overflow-hidden rounded-[1.15rem] border border-line bg-cream"
              >
                <HandPreview
                  skinTone={skinTone}
                  colorHex={color?.hex ?? '#E95778'}
                  accentHex={design.accentHex}
                  pattern={design.pattern}
                  className="w-full"
                />
                <div className="p-2.5">
                  <p className="truncate text-sm font-semibold">{design.name}</p>
                  <p className="text-xs text-muted">{design.category}</p>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* How it works */}
      <section>
        <h3 className="font-display text-[1.85rem]">How It Works</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {howSteps.map((step, index) => (
            <div key={step.title} className="rounded-[1.25rem] border border-line bg-cream p-4">
              <p className="text-[11px] tracking-[0.18em] text-gold-deep uppercase">Step {index + 1}</p>
              <p className="mt-2 font-semibold">{step.title}</p>
              <p className="mt-1 text-sm text-muted">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Trust */}
      <section>
        <h3 className="font-display text-[1.85rem]">Why StyleSphere</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {trustItems.map((item) => {
            const Icon = item.icon
            return (
              <div key={item.title} className="rounded-[1.25rem] border border-line bg-cream p-4">
                <Icon className="text-lavender" size={18} />
                <p className="mt-3 font-semibold">{item.title}</p>
                <p className="mt-1 text-sm text-muted">{item.body}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Reviews */}
      <section>
        <h3 className="font-display text-[1.85rem]">Loved by Clients</h3>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {reviews.map((review) => {
            const designer = DesignerService.getById(review.designerId)
            return (
              <blockquote key={review.id} className="rounded-[1.25rem] border border-line bg-cream p-4">
                <Stars value={review.rating} />
                <p className="mt-3 text-sm leading-relaxed text-ink/90">“{review.text}”</p>
                <footer className="mt-3 text-xs text-muted">
                  {review.customerName}
                  {designer ? ` · consulted ${designer.name}` : ''}
                </footer>
              </blockquote>
            )
          })}
        </div>
      </section>

      {/* Inspiration */}
      <section>
        <h3 className="font-display text-[1.85rem]">Style Inspiration</h3>
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          {inspiration.map((item) => (
            <Link key={item.title} to={item.to} className="group overflow-hidden rounded-[1.25rem]">
              <img src={item.image} alt={item.title} className="h-36 w-full object-cover transition group-hover:scale-[1.03]" />
              <p className="bg-cream px-3 py-2 text-sm font-semibold">{item.title}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="rounded-[1.75rem] border border-lavender/20 bg-[linear-gradient(160deg,#fde7ed,#fffbf7)] px-6 py-10 text-center">
        <h3 className="font-display text-[2rem] md:text-[2.4rem]">Ready to find your style?</h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted">
          Explore verified fashion experts or start with AI Nail Studio — your next look is one tap away.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/explore"
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-lavender px-6 text-sm font-semibold text-white"
          >
            Explore Designers
          </Link>
          <Link
            to="/studio"
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-line bg-cream px-6 text-sm font-semibold"
          >
            Try Nail Studio
          </Link>
        </div>
        <p className="mt-6 text-xs text-muted">
          Starting from {formatINR(249)} chat · Voice and video available · <Phone className="inline" size={12} /> consultations
        </p>
      </section>
    </div>
  )
}

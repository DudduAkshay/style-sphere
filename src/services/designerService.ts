import { mockAvailability, mockDesigners, mockPortfolio, mockReviews } from '../data/mock'
import { STYLE_TO_SPECIALTIES } from '../constants'
import { supabase } from '../lib/supabaseClient'
import { useAuthStore } from '../stores/authStore'
import { useDesignerStore } from '../stores/designerStore'
import { generateAvailableSlots, hasSlotsToday } from '../lib/slots'
import { todayISO } from '../lib/format'
import { useBookingStore } from '../stores/bookingStore'
import type {
  Designer,
  DesignerAvailability,
  DesignerFilters,
  DesignerPortfolioItem,
  DesignerPricing,
  Review,
  StylePreferenceId,
  Weekday,
} from '../types'

type DesignerRow = {
  id: string
  profile_id: string
  professional_title: string | null
  bio: string | null
  specialties: string[] | null
  experience_years: number | null
  languages: string[] | null
  location: string | null
  rating: number | null
  consultation_count: number | null
  is_verified: boolean | null
  is_online: boolean | null
  price_chat: number | null
  price_voice: number | null
  price_video: number | null
  price_basis_minutes: number | null
  profiles: {
    id: string
    full_name: string
    avatar_url: string | null
  } | null
}

export type DesignerOnboardingInput = {
  fullName: string
  avatarUrl?: string
  professionalTitle: string
  bio: string
  specialties: string[]
  experienceYears: number
  languages: string[]
  location?: string
  pricing: DesignerPricing
  online: boolean
}

function defaultAvailability(designerId: string): DesignerAvailability {
  const day = { enabled: true, start: '10:00', end: '18:00', breaks: [{ start: '13:00', end: '14:00' }] }
  const sunday = { enabled: false, start: '10:00', end: '18:00', breaks: [] as { start: string; end: string }[] }
  const weekly = {
    monday: day,
    tuesday: day,
    wednesday: day,
    thursday: day,
    friday: day,
    saturday: { enabled: true, start: '11:00', end: '17:00', breaks: [] as { start: string; end: string }[] },
    sunday,
  } as Record<Weekday, typeof day>
  return {
    designerId,
    weekly,
    durations: [15, 30, 45, 60],
    blockedDates: [],
    bufferMinutes: 10,
  }
}

function mapRow(row: DesignerRow): Designer {
  const profile = row.profiles
  return {
    id: row.id,
    userId: row.profile_id,
    name: profile?.full_name ?? 'Designer',
    professionalTitle: row.professional_title ?? '',
    bio: row.bio ?? '',
    avatarUrl: profile?.avatar_url || '/images/designers/meera-kapoor.svg',
    specialties: row.specialties ?? [],
    expertise: row.specialties ?? [],
    experienceYears: row.experience_years ?? 0,
    languages: row.languages ?? [],
    rating: Number(row.rating ?? 0),
    reviewCount: row.consultation_count ?? 0,
    pricing: {
      CHAT: Number(row.price_chat ?? 0),
      VOICE: Number(row.price_voice ?? 0),
      VIDEO: Number(row.price_video ?? 0),
    },
    priceBasisMinutes: row.price_basis_minutes ?? 15,
    online: Boolean(row.is_online),
    // Surface live marketplace designers on Home / Explore (not only seeded mock "featured").
    featured: Boolean(row.is_online) || Boolean(row.is_verified),
    verified: Boolean(row.is_verified),
    location: row.location ?? '',
    clientsServed: row.consultation_count ?? 0,
  }
}

function sortDesigners(list: Designer[], sort: DesignerFilters['sort']): Designer[] {
  const copy = [...list]
  switch (sort) {
    case 'rating':
      return copy.sort((a, b) => b.rating - a.rating)
    case 'popular':
      return copy.sort((a, b) => b.reviewCount - a.reviewCount)
    case 'price_asc':
      return copy.sort((a, b) => a.pricing.VIDEO - b.pricing.VIDEO)
    case 'available':
      return copy.sort((a, b) => Number(b.online) - Number(a.online) || b.rating - a.rating)
    case 'recommended':
    default:
      return copy.sort(
        (a, b) =>
          Number(b.featured) - Number(a.featured) ||
          Number(b.online) - Number(a.online) ||
          b.rating - a.rating,
      )
  }
}

function applyFilters(designers: Designer[], filters: DesignerFilters): Designer[] {
  const { availability } = useDesignerStore.getState()
  const bookings = useBookingStore.getState().bookings
  const query = filters.query?.trim().toLowerCase()
  return designers.filter((designer) => {
    if (filters.specialty && !designer.specialties.includes(filters.specialty)) return false
    if (filters.minRating && designer.rating < filters.minRating) return false
    if (filters.consultationType && filters.consultationType !== 'ALL') {
      if (!designer.pricing[filters.consultationType]) return false
    }
    const maxListed = Math.max(designer.pricing.CHAT, designer.pricing.VOICE, designer.pricing.VIDEO)
    if (filters.maxPrice && maxListed > filters.maxPrice) return false
    if (filters.availability === 'online' && !designer.online) return false
    if (filters.availability === 'today') {
      const avail = availability.find((item) => item.designerId === designer.id)
      if (!avail || !hasSlotsToday(avail, todayISO(), bookings)) return false
    }
    if (query) {
      const haystack = [
        designer.name,
        designer.professionalTitle,
        designer.location,
        ...designer.specialties,
        ...designer.expertise,
      ]
        .join(' ')
        .toLowerCase()
      if (!haystack.includes(query)) return false
    }
    return true
  })
}

export function designerMatchScore(designer: Designer, needs: StylePreferenceId[] = []): number {
  if (needs.length === 0) return 0
  return needs.reduce((score, need) => {
    const specialties = STYLE_TO_SPECIALTIES[need] ?? []
    const hits = specialties.filter((item) => designer.specialties.includes(item)).length
    return score + hits
  }, 0)
}

export const DesignerService = {
  async refreshFromSupabase(): Promise<Designer[]> {
    const { data, error } = await supabase
      .from('designers')
      .select(
        `
        id,
        profile_id,
        professional_title,
        bio,
        specialties,
        experience_years,
        languages,
        location,
        rating,
        consultation_count,
        is_verified,
        is_online,
        price_chat,
        price_voice,
        price_video,
        price_basis_minutes,
        profiles:profile_id ( id, full_name, avatar_url )
      `,
      )
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Failed to load designers', error.message)
      if (import.meta.env.DEV) {
        useDesignerStore.getState().setDesigners(mockDesigners)
        return mockDesigners
      }
      useDesignerStore.getState().setDesigners([])
      return []
    }

    const remote = ((data ?? []) as unknown as DesignerRow[]).map(mapRow)
    // Keep demo mock designers for richness, and always surface real Supabase designers (new signups).
    const remoteIds = new Set(remote.map((d) => d.id))
    const remoteUserIds = new Set(remote.map((d) => d.userId))
    const mockExtras = mockDesigners.filter(
      (d) => !remoteIds.has(d.id) && !remoteUserIds.has(d.userId),
    )
    const merged = [...remote, ...mockExtras]

    if (merged.length === 0 && import.meta.env.DEV) {
      useDesignerStore.getState().setDesigners(mockDesigners)
      useDesignerStore.getState().setSource('mock-fallback')
      return mockDesigners
    }

    useDesignerStore.getState().setDesigners(merged)
    useDesignerStore.getState().setSource(remote.length > 0 ? 'supabase' : 'mock-fallback')
    return merged
  },

  list(filters: DesignerFilters = {}): Designer[] {
    return sortDesigners(applyFilters(useDesignerStore.getState().designers, filters), filters.sort ?? 'recommended')
  },

  onlineCount(): number {
    return useDesignerStore.getState().designers.filter((designer) => designer.online).length
  },

  featured(): Designer[] {
    const all = useDesignerStore.getState().designers
    const featured = all.filter((designer) => designer.featured)
    // Real marketplace designers are rarely flagged featured — still show them on Home.
    if (featured.length >= 4) return featured
    const rest = all.filter((designer) => !designer.featured)
    return [...featured, ...rest].slice(0, 12)
  },

  getById(id: string): Designer | undefined {
    return useDesignerStore.getState().designers.find((designer) => designer.id === id)
  },

  getByUserId(userId: string): Designer | undefined {
    return useDesignerStore.getState().designers.find((designer) => designer.userId === userId)
  },

  getAvailability(designerId: string): DesignerAvailability | undefined {
    return (
      useDesignerStore.getState().availability.find((item) => item.designerId === designerId) ??
      defaultAvailability(designerId)
    )
  },

  getPortfolio(designerId: string): DesignerPortfolioItem[] {
    return useDesignerStore.getState().portfolio.filter((item) => item.designerId === designerId)
  },

  getReviews(designerId: string): Review[] {
    return useDesignerStore.getState().reviews.filter((item) => item.designerId === designerId)
  },

  allReviews(): Review[] {
    return useDesignerStore.getState().reviews
  },

  async registerAsDesigner(input: DesignerOnboardingInput): Promise<Designer> {
    const { data: designerId, error } = await supabase.rpc('register_as_designer', {
      p_full_name: input.fullName,
      p_avatar_url: input.avatarUrl ?? null,
      p_professional_title: input.professionalTitle,
      p_bio: input.bio,
      p_specialties: input.specialties,
      p_experience_years: input.experienceYears,
      p_languages: input.languages,
      p_location: input.location ?? '',
      p_price_chat: input.pricing.CHAT,
      p_price_voice: input.pricing.VOICE,
      p_price_video: input.pricing.VIDEO,
      p_is_online: input.online,
    })

    if (error || !designerId) {
      throw new Error(error?.message ?? 'Could not complete designer registration.')
    }

    // Default marketplace rate basis: ₹price / 15 minutes (AstroTalk-style packs).
    await supabase.from('designers').update({ price_basis_minutes: 15 }).eq('id', designerId)

    const session = useAuthStore.getState().user
    if (session) {
      useAuthStore.getState().setUser({ ...session, role: 'DESIGNER', name: input.fullName })
    }

    await this.refreshFromSupabase()
    const designer = this.getById(String(designerId))
    if (!designer) throw new Error('Designer profile was created but could not be loaded.')
    return designer
  },

  async updateProfile(id: string, patch: Partial<Designer>): Promise<void> {
    const designer = this.getById(id)
    if (!designer) throw new Error('Designer not found.')

    const { error: designerError } = await supabase
      .from('designers')
      .update({
        professional_title: patch.professionalTitle ?? designer.professionalTitle,
        bio: patch.bio ?? designer.bio,
        specialties: patch.specialties ?? designer.specialties,
        experience_years: patch.experienceYears ?? designer.experienceYears,
        languages: patch.languages ?? designer.languages,
        location: patch.location ?? designer.location,
        is_online: patch.online ?? designer.online,
      })
      .eq('id', id)
      .eq('profile_id', designer.userId)

    if (designerError) throw new Error(designerError.message)

    if (patch.name || patch.avatarUrl) {
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          full_name: patch.name ?? designer.name,
          avatar_url: patch.avatarUrl ?? designer.avatarUrl,
        })
        .eq('id', designer.userId)
      if (profileError) throw new Error(profileError.message)
    }

    await this.refreshFromSupabase()
  },

  async updatePricing(id: string, pricing: DesignerPricing): Promise<void> {
    const designer = this.getById(id)
    if (!designer) throw new Error('Designer not found.')

    const { error } = await supabase
      .from('designers')
      .update({
        price_chat: pricing.CHAT,
        price_voice: pricing.VOICE,
        price_video: pricing.VIDEO,
      })
      .eq('id', id)
      .eq('profile_id', designer.userId)

    if (error) throw new Error(error.message)
    await this.refreshFromSupabase()
  },

  updateAvailability(next: DesignerAvailability) {
    useDesignerStore.getState().updateAvailability(next)
  },

  getSlots(designerId: string, date: string, duration: number) {
    const availability = this.getAvailability(designerId)
    if (!availability) return []
    const bookings = useBookingStore
      .getState()
      .bookings.filter((booking) => booking.designerId === designerId)
    return generateAvailableSlots(availability, date, duration, bookings)
  },
}

// Keep mock seed helpers available for store init
export const designerMockSeed = {
  designers: mockDesigners,
  availability: mockAvailability,
  portfolio: mockPortfolio,
  reviews: mockReviews,
}

import { STYLE_TO_SPECIALTIES } from '../constants'
import { generateAvailableSlots, hasSlotsToday } from '../lib/slots'
import { todayISO } from '../lib/format'
import { useBookingStore } from '../stores/bookingStore'
import { useDesignerStore } from '../stores/designerStore'
import type {
  Designer,
  DesignerAvailability,
  DesignerFilters,
  DesignerPortfolioItem,
  DesignerPricing,
  Review,
  StylePreferenceId,
} from '../types'

export function designerMatchScore(designer: Designer, needs: StylePreferenceId[] = []): number {
  if (needs.length === 0) return 0
  return needs.reduce((score, need) => {
    const specialties = STYLE_TO_SPECIALTIES[need] ?? []
    const hits = specialties.filter((item) => designer.specialties.includes(item)).length
    return score + hits
  }, 0)
}

function sortDesigners(list: Designer[], sort: DesignerFilters['sort'], needs: StylePreferenceId[] = []): Designer[] {
  const copy = [...list]
  if (sort === 'for_you' || (sort === 'recommended' && needs.length > 0)) {
    return copy.sort(
      (a, b) =>
        designerMatchScore(b, needs) - designerMatchScore(a, needs) ||
        Number(b.featured) - Number(a.featured) ||
        b.rating - a.rating,
    )
  }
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

export const DesignerService = {
  list(filters: DesignerFilters = {}): Designer[] {
    const { designers, availability } = useDesignerStore.getState()
    const bookings = useBookingStore.getState().bookings
    const query = filters.query?.trim().toLowerCase()
    const needs = filters.needs ?? []
    const filtered = designers.filter((designer) => {
      if (filters.specialty && !designer.specialties.includes(filters.specialty)) return false
      if (needs.length > 0 && filters.sort === 'for_you') {
        if (designerMatchScore(designer, needs) === 0) return false
      }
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
    return sortDesigners(filtered, filters.sort ?? 'recommended', needs)
  },

  onlineCount(): number {
    return useDesignerStore.getState().designers.filter((designer) => designer.online).length
  },

  featured(): Designer[] {
    return useDesignerStore.getState().designers.filter((designer) => designer.featured)
  },

  getById(id: string): Designer | undefined {
    return useDesignerStore.getState().designers.find((designer) => designer.id === id)
  },

  getByUserId(userId: string): Designer | undefined {
    return useDesignerStore.getState().designers.find((designer) => designer.userId === userId)
  },

  getAvailability(designerId: string): DesignerAvailability | undefined {
    return useDesignerStore.getState().availability.find((item) => item.designerId === designerId)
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

  updateProfile(id: string, patch: Partial<Designer>) {
    useDesignerStore.getState().updateDesigner(id, patch)
  },

  updatePricing(id: string, pricing: DesignerPricing) {
    useDesignerStore.getState().updatePricing(id, pricing)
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

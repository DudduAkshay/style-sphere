import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { mockReviews } from '../data/mock'
import type { Review } from '../types'

interface ReviewState {
  reviews: Review[]
  reply: (id: string, text: string) => void
}

export const useReviewStore = create<ReviewState>()(
  persist(
    (set) => ({
      reviews: mockReviews.map((item, index) =>
        index === 0
          ? {
              ...item,
              serviceType: 'VIDEO' as const,
              reply: 'Thank you, Aisha — it was a joy to refine that ivory palette with you.',
            }
          : {
              ...item,
              serviceType: item.text.toLowerCase().includes('voice') ? ('VOICE' as const) : ('VIDEO' as const),
            },
      ),
      reply: (id, text) =>
        set((state) => ({
          reviews: state.reviews.map((item) => (item.id === id ? { ...item, reply: text } : item)),
        })),
    }),
    { name: 'ss-reviews' },
  ),
)

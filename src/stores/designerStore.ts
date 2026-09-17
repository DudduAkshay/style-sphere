import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  mockAvailability,
  mockDesigners,
  mockPortfolio,
  mockReviews,
} from '../data/mock'
import type {
  Designer,
  DesignerAvailability,
  DesignerPortfolioItem,
  DesignerPricing,
  Review,
} from '../types'

type DesignerSource = 'mock-fallback' | 'supabase' | 'seed'

interface DesignerState {
  designers: Designer[]
  availability: DesignerAvailability[]
  portfolio: DesignerPortfolioItem[]
  reviews: Review[]
  source: DesignerSource
  setDesigners: (designers: Designer[]) => void
  setSource: (source: DesignerSource) => void
  updateDesigner: (id: string, patch: Partial<Designer>) => void
  updatePricing: (id: string, pricing: DesignerPricing) => void
  updateAvailability: (next: DesignerAvailability) => void
  addPortfolioItem: (item: DesignerPortfolioItem) => void
  removePortfolioItem: (id: string) => void
}

export const useDesignerStore = create<DesignerState>()(
  persist(
    (set) => ({
      designers: mockDesigners,
      availability: mockAvailability,
      portfolio: mockPortfolio,
      reviews: mockReviews,
      source: 'seed',
      setDesigners: (designers) => set({ designers }),
      setSource: (source) => set({ source }),
      updateDesigner: (id, patch) =>
        set((state) => ({
          designers: state.designers.map((designer) =>
            designer.id === id ? { ...designer, ...patch } : designer,
          ),
        })),
      updatePricing: (id, pricing) =>
        set((state) => ({
          designers: state.designers.map((designer) =>
            designer.id === id ? { ...designer, pricing } : designer,
          ),
        })),
      updateAvailability: (next) =>
        set((state) => ({
          availability: state.availability.map((item) =>
            item.designerId === next.designerId ? next : item,
          ),
        })),
      addPortfolioItem: (item) =>
        set((state) => ({ portfolio: [item, ...state.portfolio] })),
      removePortfolioItem: (id) =>
        set((state) => ({
          portfolio: state.portfolio.filter((item) => item.id !== id),
        })),
    }),
    {
      name: 'ss-designers',
      partialize: (state) => ({
        availability: state.availability,
        portfolio: state.portfolio,
        reviews: state.reviews,
      }),
    },
  ),
)

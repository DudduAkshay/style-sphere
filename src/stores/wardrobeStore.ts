import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { mockWardrobeItems } from '../data/mock/wardrobe'
import type { WardrobeCategory, WardrobeItem, WardrobeLayerSlot } from '../types'

const SLOT_ORDER: WardrobeLayerSlot[] = ['bottom', 'top', 'outer', 'footwear', 'accessory']

interface WardrobeState {
  items: WardrobeItem[]
  /** User-uploaded clothes for Virtual Try-On (persisted). */
  userClothes: WardrobeItem[]
  category: WardrobeCategory
  query: string
  favorites: string[]
  wornIds: string[]
  fittingOpen: boolean
  flashId: string | null
  setCategory: (category: WardrobeCategory) => void
  setQuery: (query: string) => void
  toggleFavorite: (id: string) => void
  toggleWear: (id: string) => void
  removePick: (id: string) => void
  startOver: () => void
  setFittingOpen: (open: boolean) => void
  addUserClothes: (item: WardrobeItem) => void
  removeUserClothes: (id: string) => void
  wornItems: () => WardrobeItem[]
  layeredItems: () => WardrobeItem[]
}

export const useWardrobeStore = create<WardrobeState>()(
  persist(
    (set, get) => ({
      items: mockWardrobeItems,
      userClothes: [],
      category: 'all',
      query: '',
      favorites: [],
      wornIds: [],
      fittingOpen: false,
      flashId: null,

      setCategory: (category) => set({ category }),
      setQuery: (query) => set({ query }),
      setFittingOpen: (fittingOpen) => set({ fittingOpen }),
      addUserClothes: (item) =>
        set((state) => ({ userClothes: [item, ...state.userClothes] })),
      removeUserClothes: (id) =>
        set((state) => ({
          userClothes: state.userClothes.filter((item) => item.id !== id),
        })),

      toggleFavorite: (id) =>
        set((state) => ({
          favorites: state.favorites.includes(id)
            ? state.favorites.filter((item) => item !== id)
            : [...state.favorites, id],
        })),

      toggleWear: (id) => {
        const item = get().items.find((entry) => entry.id === id)
        if (!item) return
        const current = get().wornIds
        const wearing = current.includes(id)
        let next: string[]
        if (wearing) {
          next = current.filter((entry) => entry !== id)
        } else {
          // One piece per slot — newest replaces same slot (layers on top)
          const withoutSlot = current.filter((entry) => {
            const worn = get().items.find((i) => i.id === entry)
            return worn?.slot !== item.slot
          })
          next = [...withoutSlot, id]
        }
        set({ wornIds: next, fittingOpen: true, flashId: id })
        window.setTimeout(() => {
          if (get().flashId === id) set({ flashId: null })
        }, 700)
      },

      removePick: (id) =>
        set((state) => ({ wornIds: state.wornIds.filter((entry) => entry !== id) })),

      startOver: () => set({ wornIds: [], flashId: null }),

      wornItems: () => {
        const { items, wornIds } = get()
        return wornIds
          .map((id) => items.find((item) => item.id === id))
          .filter((item): item is WardrobeItem => Boolean(item))
      },

      layeredItems: () => {
        const worn = get().wornItems()
        return SLOT_ORDER.flatMap((slot) => worn.filter((item) => item.slot === slot))
      },
    }),
    {
      name: 'ss-digital-wardrobe',
      partialize: (state) => ({
        favorites: state.favorites,
        wornIds: state.wornIds,
        userClothes: state.userClothes,
      }),
    },
  ),
)

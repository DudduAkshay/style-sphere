import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { mockFavorites } from '../data/mock'
import { createId } from '../lib/format'
import type { Favorite, FavoriteType } from '../types'

interface FavoritesState {
  favorites: Favorite[]
  toggle: (userId: string, type: FavoriteType, targetId: string) => void
  isFavorite: (userId: string, type: FavoriteType, targetId: string) => boolean
  listForUser: (userId: string) => Favorite[]
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      favorites: mockFavorites,
      toggle: (userId, type, targetId) => {
        const existing = get().favorites.find(
          (item) => item.userId === userId && item.type === type && item.targetId === targetId,
        )
        if (existing) {
          set((state) => ({
            favorites: state.favorites.filter((item) => item.id !== existing.id),
          }))
          return
        }
        const favorite: Favorite = {
          id: createId('fav'),
          userId,
          type,
          targetId,
          createdAt: new Date().toISOString(),
        }
        set((state) => ({ favorites: [favorite, ...state.favorites] }))
      },
      isFavorite: (userId, type, targetId) =>
        get().favorites.some(
          (item) => item.userId === userId && item.type === type && item.targetId === targetId,
        ),
      listForUser: (userId) => get().favorites.filter((item) => item.userId === userId),
    }),
    { name: 'ss-favorites' },
  ),
)

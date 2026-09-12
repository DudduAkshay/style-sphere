import { useFavoritesStore } from '../stores/favoritesStore'
import type { FavoriteType } from '../types'

export const FavoritesService = {
  toggle(userId: string, type: FavoriteType, targetId: string) {
    useFavoritesStore.getState().toggle(userId, type, targetId)
  },
  isFavorite(userId: string, type: FavoriteType, targetId: string) {
    return useFavoritesStore.getState().isFavorite(userId, type, targetId)
  },
  list(userId: string) {
    return useFavoritesStore.getState().listForUser(userId)
  },
}

import { createId } from '../lib/format'
import { useVirtualTryOnStore } from '../stores/virtualTryOnStore'
import type { SavedVirtualTryOnLook } from '../types'

/** Fashion wardrobe try-on looks — separate from Nail Studio LooksService. */
export const FashionTryOnLooksService = {
  list(customerId: string): SavedVirtualTryOnLook[] {
    return useVirtualTryOnStore
      .getState()
      .savedLooks.filter((look) => look.customerId === customerId)
  },

  save(input: {
    customerId: string
    wardrobeItemId: string
    garmentName: string
    garmentImageUrl: string
    resultImage: string
  }): SavedVirtualTryOnLook {
    const look: SavedVirtualTryOnLook = {
      id: createId('vto_look'),
      createdAt: new Date().toISOString(),
      ...input,
    }
    useVirtualTryOnStore.getState().addSavedLook(look)
    return look
  },

  remove(id: string) {
    useVirtualTryOnStore.getState().removeSavedLook(id)
  },
}

import { createId } from '../lib/format'
import { useNailStudioStore } from '../stores/nailStudioStore'
import type { NailLook, SkinToneId } from '../types'

export const LooksService = {
  list(customerId: string): NailLook[] {
    return useNailStudioStore.getState().savedLooks.filter((look) => look.customerId === customerId)
  },

  save(input: {
    customerId: string
    name: string
    outfitImageUrl?: string
    colorId: string
    designId: string
    skinTone: SkinToneId
  }): NailLook {
    const look: NailLook = {
      id: createId('look'),
      createdAt: new Date().toISOString(),
      ...input,
    }
    useNailStudioStore.getState().addLook(look)
    return look
  },

  remove(id: string) {
    useNailStudioStore.getState().removeLook(id)
  },
}

import { createId } from '../lib/format'
import { mockWardrobeItems } from '../data/mock/wardrobe'
import { useWardrobeStore } from '../stores/wardrobeStore'
import type { WardrobeCategory, WardrobeItem } from '../types'

export const WARDROBE_CATEGORIES: Array<{ id: WardrobeCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'jackets', label: 'Jackets' },
  { id: 'tops', label: 'Tops' },
  { id: 'bottoms', label: 'Bottoms' },
  { id: 'footwear', label: 'Footwear' },
  { id: 'accessories', label: 'Accessories' },
  { id: 'ethnic', label: 'Ethnic' },
]

export const WardrobeService = {
  list(): WardrobeItem[] {
    const { category, query, items } = useWardrobeStore.getState()
    const q = query.trim().toLowerCase()
    return items.filter((item) => {
      if (category !== 'all' && item.category !== category) return false
      if (!q) return true
      return (
        item.name.toLowerCase().includes(q) ||
        item.brand?.toLowerCase().includes(q) ||
        item.tags?.some((tag) => tag.includes(q))
      )
    })
  },

  getById(id: string) {
    const state = useWardrobeStore.getState()
    return state.userClothes.find((item) => item.id === id) ?? state.items.find((item) => item.id === id)
  },

  /** Personal uploaded clothes only (Virtual Try-On source). */
  listUserClothes(customerId?: string): WardrobeItem[] {
    const clothes = useWardrobeStore.getState().userClothes
    if (!customerId) return clothes
    return clothes.filter((item) => !item.customerId || item.customerId === customerId)
  },

  addUserClothes(input: {
    customerId: string
    name: string
    imageDataUrl: string
    category?: Exclude<WardrobeCategory, 'all'>
    slot?: WardrobeItem['slot']
  }): WardrobeItem {
    const item: WardrobeItem = {
      id: createId('uw'),
      name: input.name.trim() || 'My outfit',
      category: input.category ?? 'tops',
      slot: input.slot ?? 'top',
      price: 0,
      rating: 5,
      imageUrl: input.imageDataUrl,
      layerUrl: input.imageDataUrl,
      brand: 'My Wardrobe',
      userUploaded: true,
      customerId: input.customerId,
      tags: ['uploaded'],
    }
    useWardrobeStore.getState().addUserClothes(item)
    return item
  },

  catalog() {
    return mockWardrobeItems
  },
}

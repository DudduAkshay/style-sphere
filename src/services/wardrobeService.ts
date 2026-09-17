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
    return useWardrobeStore.getState().items.find((item) => item.id === id)
  },

  catalog() {
    return mockWardrobeItems
  },
}

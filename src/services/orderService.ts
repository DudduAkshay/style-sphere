import { wait } from '../lib/format'
import { useOrderStore } from '../stores/orderStore'
import type { FashionOrder, FashionOrderStatus } from '../types'

export const OrderService = {
  listForDesigner(designerId: string): FashionOrder[] {
    return useOrderStore
      .getState()
      .orders.filter((item) => item.designerId === designerId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  },

  getById(id: string) {
    return useOrderStore.getState().orders.find((item) => item.id === id)
  },

  async setStatus(id: string, status: FashionOrderStatus) {
    await wait(250)
    const current = this.getById(id)
    if (!current) throw new Error('Order not found.')
    const next = { ...current, status }
    useOrderStore.getState().upsert(next)
    return next
  },

  async addProgress(id: string, note: string, previewImageUrl?: string) {
    await wait(200)
    const current = this.getById(id)
    if (!current) throw new Error('Order not found.')
    const next: FashionOrder = {
      ...current,
      progressNotes: [...current.progressNotes, note.trim()],
      previewImageUrl: previewImageUrl || current.previewImageUrl,
    }
    useOrderStore.getState().upsert(next)
    return next
  },

  remaining(order: FashionOrder) {
    return Math.max(0, order.total - order.advance)
  },
}

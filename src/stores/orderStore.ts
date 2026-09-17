import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { mockFashionOrders } from '../data/mock/orders'
import type { FashionOrder, FashionOrderStatus } from '../types'

interface OrderState {
  orders: FashionOrder[]
  upsert: (order: FashionOrder) => void
  setStatus: (id: string, status: FashionOrderStatus) => void
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set) => ({
      orders: mockFashionOrders,
      upsert: (order) =>
        set((state) => ({
          orders: state.orders.some((item) => item.id === order.id)
            ? state.orders.map((item) => (item.id === order.id ? order : item))
            : [order, ...state.orders],
        })),
      setStatus: (id, status) =>
        set((state) => ({
          orders: state.orders.map((item) => (item.id === id ? { ...item, status } : item)),
        })),
    }),
    { name: 'ss-orders' },
  ),
)

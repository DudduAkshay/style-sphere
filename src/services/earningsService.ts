import { useEarningsStore } from '../stores/earningsStore'
import type { EarningTransaction } from '../types'

function startOfWeek(date: Date): Date {
  const copy = new Date(date)
  const day = copy.getDay()
  const diff = day === 0 ? 6 : day - 1
  copy.setDate(copy.getDate() - diff)
  copy.setHours(0, 0, 0, 0)
  return copy
}

export const EarningsService = {
  list(designerId: string): EarningTransaction[] {
    return useEarningsStore
      .getState()
      .transactions.filter((item) => item.designerId === designerId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  },

  summary(designerId: string) {
    const items = this.list(designerId)
    const now = new Date()
    const month = now.getMonth()
    const year = now.getFullYear()
    const weekStart = startOfWeek(now).getTime()

    const total = items.reduce((sum, item) => sum + item.amount, 0)
    const thisMonth = items
      .filter((item) => {
        const date = new Date(item.createdAt)
        return date.getMonth() === month && date.getFullYear() === year
      })
      .reduce((sum, item) => sum + item.amount, 0)
    const thisWeek = items
      .filter((item) => new Date(item.createdAt).getTime() >= weekStart)
      .reduce((sum, item) => sum + item.amount, 0)
    const pendingPayout = items
      .filter((item) => item.status === 'PENDING_PAYOUT')
      .reduce((sum, item) => sum + item.amount, 0)
    const completedCount = items.filter((item) => item.status === 'COMPLETED').length

    return { total, thisMonth, thisWeek, pendingPayout, completedCount, items }
  },
}

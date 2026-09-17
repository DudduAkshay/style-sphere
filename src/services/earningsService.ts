import { useEarningsStore } from '../stores/earningsStore'
import type { EarningTransaction } from '../types'
import { todayISO } from '../lib/format'

function startOfWeek(date: Date): Date {
  const copy = new Date(date)
  const day = copy.getDay()
  const diff = day === 0 ? 6 : day - 1
  copy.setDate(copy.getDate() - diff)
  copy.setHours(0, 0, 0, 0)
  return copy
}

function isService(item: EarningTransaction) {
  return item.type === 'CHAT' || item.type === 'VOICE' || item.type === 'VIDEO'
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
    const today = todayISO()

    const services = items.filter(isService)
    const refunds = items.filter((item) => item.type === 'REFUND').reduce((sum, item) => sum + item.amount, 0)
    const fees = items.filter((item) => item.type === 'FEE').reduce((sum, item) => sum + item.amount, 0)
    const expenses = items.filter((item) => item.type === 'EXPENSE').reduce((sum, item) => sum + item.amount, 0)
    const gross = services.reduce((sum, item) => sum + item.amount, 0)
    const discounts = Math.round(gross * 0.04)
    const thisMonth = services
      .filter((item) => {
        const date = new Date(item.createdAt)
        return date.getMonth() === month && date.getFullYear() === year
      })
      .reduce((sum, item) => sum + item.amount, 0)
    const thisWeek = services
      .filter((item) => new Date(item.createdAt).getTime() >= weekStart)
      .reduce((sum, item) => sum + item.amount, 0)
    const todayEarnings = services
      .filter((item) => item.createdAt.slice(0, 10) === today)
      .reduce((sum, item) => sum + item.amount, 0)
    const pendingPayout = services
      .filter((item) => item.status === 'PENDING_PAYOUT')
      .reduce((sum, item) => sum + item.amount, 0)
    const completedPayments = services
      .filter((item) => item.status === 'COMPLETED')
      .reduce((sum, item) => sum + item.amount, 0)
    const completedCount = services.filter((item) => item.status === 'COMPLETED').length
    const byService = {
      CHAT: services.filter((item) => item.type === 'CHAT').reduce((sum, item) => sum + item.amount, 0),
      VOICE: services.filter((item) => item.type === 'VOICE').reduce((sum, item) => sum + item.amount, 0),
      VIDEO: services.filter((item) => item.type === 'VIDEO').reduce((sum, item) => sum + item.amount, 0),
    }
    const netSavings = gross - discounts - fees - expenses - refunds

    return {
      total: gross,
      thisMonth,
      thisWeek,
      todayEarnings,
      pendingPayout,
      completedPayments,
      completedCount,
      refunds,
      fees,
      expenses,
      discounts,
      netSavings,
      byService,
      items,
    }
  },
}

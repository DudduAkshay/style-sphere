import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { createId } from '../lib/format'

export type WalletTxType =
  | 'TOPUP'
  | 'HOLD'
  | 'RELEASE_DESIGNER'
  | 'REFUND'
  | 'WEEKLY_PAYOUT'
  | 'PLATFORM_FEE'

export interface WalletTx {
  id: string
  userId: string
  type: WalletTxType
  amount: number
  bookingId?: string
  label: string
  createdAt: string
}

interface WalletAccount {
  userId: string
  /** Spendable balance */
  balance: number
  /** Held for active consultations (customer side) */
  escrow: number
  /** Designer funds waiting for weekly payout */
  pendingPayout: number
}

interface WalletState {
  accounts: Record<string, WalletAccount>
  transactions: WalletTx[]
  ensureAccount: (userId: string, starterBalance?: number) => WalletAccount
  topUp: (userId: string, amount: number) => void
  holdForBooking: (userId: string, amount: number, bookingId: string, label: string) => void
  releaseToDesigner: (opts: {
    customerId: string
    designerUserId: string
    bookingId: string
    designerAmount: number
    platformFee: number
  }) => void
  refundToCustomer: (opts: {
    customerId: string
    bookingId: string
    amount: number
  }) => void
  runWeeklyPayout: (designerUserId: string) => number
}

function emptyAccount(userId: string, balance = 0): WalletAccount {
  return { userId, balance, escrow: 0, pendingPayout: 0 }
}

export const useWalletStore = create<WalletState>()(
  persist(
    (set, get) => ({
      accounts: {},
      transactions: [],

      ensureAccount: (userId, starterBalance = 5000) => {
        const existing = get().accounts[userId]
        if (existing) return existing
        const account = emptyAccount(userId, starterBalance)
        const tx: WalletTx = {
          id: createId('wtx'),
          userId,
          type: 'TOPUP',
          amount: starterBalance,
          label: 'Welcome wallet credit',
          createdAt: new Date().toISOString(),
        }
        set((state) => ({
          accounts: { ...state.accounts, [userId]: account },
          transactions: [tx, ...state.transactions],
        }))
        return account
      },

      topUp: (userId, amount) => {
        if (amount <= 0) return
        get().ensureAccount(userId, 0)
        const tx: WalletTx = {
          id: createId('wtx'),
          userId,
          type: 'TOPUP',
          amount,
          label: 'Wallet top-up',
          createdAt: new Date().toISOString(),
        }
        set((state) => {
          const account = state.accounts[userId] ?? emptyAccount(userId)
          return {
            accounts: {
              ...state.accounts,
              [userId]: { ...account, balance: account.balance + amount },
            },
            transactions: [tx, ...state.transactions],
          }
        })
      },

      holdForBooking: (userId, amount, bookingId, label) => {
        get().ensureAccount(userId, 0)
        const account = get().accounts[userId]
        if (!account || account.balance < amount) {
          throw new Error('Insufficient wallet balance. Top up to continue.')
        }
        const tx: WalletTx = {
          id: createId('wtx'),
          userId,
          type: 'HOLD',
          amount,
          bookingId,
          label,
          createdAt: new Date().toISOString(),
        }
        set((state) => {
          const current = state.accounts[userId]!
          return {
            accounts: {
              ...state.accounts,
              [userId]: {
                ...current,
                balance: current.balance - amount,
                escrow: current.escrow + amount,
              },
            },
            transactions: [tx, ...state.transactions],
          }
        })
      },

      releaseToDesigner: ({ customerId, designerUserId, bookingId, designerAmount, platformFee }) => {
        get().ensureAccount(customerId, 0)
        get().ensureAccount(designerUserId, 0)
        const total = designerAmount + platformFee
        const customer = get().accounts[customerId]
        if (!customer || customer.escrow < total) {
          throw new Error('No escrowed payment found for this booking.')
        }
        const now = new Date().toISOString()
        set((state) => {
          const c = state.accounts[customerId]!
          const d = state.accounts[designerUserId]!
          const txs: WalletTx[] = [
            {
              id: createId('wtx'),
              userId: designerUserId,
              type: 'RELEASE_DESIGNER',
              amount: designerAmount,
              bookingId,
              label: 'Consultation earnings (pending weekly payout)',
              createdAt: now,
            },
            {
              id: createId('wtx'),
              userId: customerId,
              type: 'PLATFORM_FEE',
              amount: platformFee,
              bookingId,
              label: 'Platform service fee',
              createdAt: now,
            },
          ]
          return {
            accounts: {
              ...state.accounts,
              [customerId]: { ...c, escrow: c.escrow - total },
              [designerUserId]: { ...d, pendingPayout: d.pendingPayout + designerAmount },
            },
            transactions: [...txs, ...state.transactions],
          }
        })
      },

      refundToCustomer: ({ customerId, bookingId, amount }) => {
        get().ensureAccount(customerId, 0)
        const customer = get().accounts[customerId]
        if (!customer || customer.escrow < amount) {
          throw new Error('Nothing left in escrow to refund.')
        }
        const tx: WalletTx = {
          id: createId('wtx'),
          userId: customerId,
          type: 'REFUND',
          amount,
          bookingId,
          label: 'Complaint refund to wallet',
          createdAt: new Date().toISOString(),
        }
        set((state) => {
          const c = state.accounts[customerId]!
          return {
            accounts: {
              ...state.accounts,
              [customerId]: {
                ...c,
                escrow: c.escrow - amount,
                balance: c.balance + amount,
              },
            },
            transactions: [tx, ...state.transactions],
          }
        })
      },

      runWeeklyPayout: (designerUserId) => {
        get().ensureAccount(designerUserId, 0)
        const account = get().accounts[designerUserId]!
        const amount = account.pendingPayout
        if (amount <= 0) return 0
        const tx: WalletTx = {
          id: createId('wtx'),
          userId: designerUserId,
          type: 'WEEKLY_PAYOUT',
          amount,
          label: 'Weekly payout credited',
          createdAt: new Date().toISOString(),
        }
        set((state) => {
          const d = state.accounts[designerUserId]!
          return {
            accounts: {
              ...state.accounts,
              [designerUserId]: {
                ...d,
                pendingPayout: 0,
                balance: d.balance + amount,
              },
            },
            transactions: [tx, ...state.transactions],
          }
        })
        return amount
      },
    }),
    { name: 'ss-wallets' },
  ),
)

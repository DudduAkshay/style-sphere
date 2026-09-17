import { useWalletStore } from '../stores/walletStore'

export const WalletService = {
  get(userId: string) {
    return useWalletStore.getState().ensureAccount(userId)
  },

  listTx(userId: string) {
    return useWalletStore
      .getState()
      .transactions.filter((tx) => tx.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  },

  topUp(userId: string, amount: number) {
    useWalletStore.getState().topUp(userId, amount)
  },

  hold(userId: string, amount: number, bookingId: string, label: string) {
    useWalletStore.getState().holdForBooking(userId, amount, bookingId, label)
  },

  releaseConsultation(opts: {
    customerId: string
    designerUserId: string
    bookingId: string
    designerAmount: number
    platformFee: number
  }) {
    useWalletStore.getState().releaseToDesigner(opts)
  },

  refundComplaint(customerId: string, bookingId: string, amount: number) {
    useWalletStore.getState().refundToCustomer({ customerId, bookingId, amount })
  },

  weeklyPayout(designerUserId: string) {
    return useWalletStore.getState().runWeeklyPayout(designerUserId)
  },
}

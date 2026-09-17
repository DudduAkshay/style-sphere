import { useReviewStore } from '../stores/reviewStore'

export const ReviewService = {
  listForDesigner(designerId: string) {
    return useReviewStore
      .getState()
      .reviews.filter((item) => item.designerId === designerId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  },

  reply(id: string, text: string) {
    useReviewStore.getState().reply(id, text.trim())
  },
}

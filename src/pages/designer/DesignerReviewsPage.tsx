import { useState } from 'react'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { Stars } from '../../components/ui/Stars'
import { Button } from '../../components/ui/Button'
import { Field, TextArea } from '../../components/ui/Fields'
import { consultationLabel } from '../../lib/format'
import { DesignerService } from '../../services/designerService'
import { ReviewService } from '../../services/reviewService'
import { useAuthStore } from '../../stores/authStore'
import { useReviewStore } from '../../stores/reviewStore'
import { useUiStore } from '../../stores/uiStore'

export function DesignerReviewsPage() {
  const user = useAuthStore((state) => state.user)
  const pushToast = useUiStore((state) => state.pushToast)
  useReviewStore((state) => state.reviews)
  const designer = user ? DesignerService.getByUserId(user.id) : undefined
  const reviews = designer ? ReviewService.listForDesigner(designer.id) : []
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const total = reviews.length
  const overall = total ? reviews.reduce((sum, item) => sum + item.rating, 0) / total : 0
  const dist = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((item) => item.rating === star).length,
  }))
  const byService = {
    CHAT: reviews.filter((item) => item.serviceType === 'CHAT'),
    VOICE: reviews.filter((item) => item.serviceType === 'VOICE'),
    VIDEO: reviews.filter((item) => item.serviceType === 'VIDEO'),
  }

  if (!designer) return null

  return (
    <div>
      <PageHeader title="Ratings & Reviews" backTo="/designer" />
      <p className="text-xs text-muted">Sample demo reviews are stored locally and labelled as customer feedback for the hackathon.</p>
      <Card className="mt-4 p-4">
        <p className="font-display text-4xl">{overall.toFixed(1)}</p>
        <Stars value={overall} />
        <p className="mt-1 text-sm text-muted">{total} reviews</p>
        <div className="mt-3 space-y-1">
          {dist.map((item) => (
            <p key={item.star} className="text-sm">
              {item.star} star · {item.count}
            </p>
          ))}
        </div>
      </Card>
      <Card className="mt-3 p-4 text-sm">
        <p className="font-semibold">Service-wise</p>
        <p className="mt-2">Chat {byService.CHAT.length}</p>
        <p>Voice {byService.VOICE.length}</p>
        <p>Video {byService.VIDEO.length}</p>
      </Card>
      <div className="mt-4 space-y-3">
        {reviews.map((review) => (
          <Card key={review.id} className="p-4">
            <p className="font-medium">{review.customerName}</p>
            <Stars value={review.rating} />
            {review.serviceType ? <p className="text-xs text-muted">{consultationLabel(review.serviceType)}</p> : null}
            <p className="mt-2 text-sm">{review.text}</p>
            {review.reply ? <p className="mt-2 rounded-xl bg-ivory px-3 py-2 text-sm text-muted">You: {review.reply}</p> : null}
            <div className="mt-3">
              <Field label="Reply">
                <TextArea
                  value={drafts[review.id] ?? ''}
                  onChange={(event) => setDrafts((state) => ({ ...state, [review.id]: event.target.value }))}
                />
              </Field>
              <Button
                className="mt-2"
                variant="soft"
                onClick={() => {
                  const text = drafts[review.id]
                  if (!text?.trim()) return
                  ReviewService.reply(review.id, text)
                  pushToast('Reply saved', 'success')
                }}
              >
                Send reply
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

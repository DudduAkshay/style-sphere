import { Card } from '../../components/ui/Card'
import { MetricCard } from '../../components/ui/MetricCard'
import { PageHeader } from '../../components/ui/PageHeader'
import { formatINR } from '../../lib/format'
import { DesignerService } from '../../services/designerService'
import { EarningsService } from '../../services/earningsService'
import { useAuthStore } from '../../stores/authStore'
import { useEarningsStore } from '../../stores/earningsStore'
import { CalendarCheck, Wallet } from 'lucide-react'

export function EarningsPage() {
  const user = useAuthStore((state) => state.user)
  useEarningsStore((state) => state.transactions)
  const designer = user ? DesignerService.getByUserId(user.id) : undefined
  if (!designer) return null
  const summary = EarningsService.summary(designer.id)
  const chartItems = summary.items.filter((item) => item.type === 'CHAT' || item.type === 'VOICE' || item.type === 'VIDEO').slice(0, 8).reverse()
  const max = Math.max(...chartItems.map((item) => item.amount), 1)

  return (
    <div>
      <PageHeader title="Earnings" backTo="/designer" showMenu />
      <h2 className="mb-4 font-display text-[1.85rem] leading-tight">Your studio revenue</h2>
      <p className="mb-4 text-xs text-muted">
        INR amounts are demo records. A payment gateway can be connected later — no live payouts run here.
      </p>
      <div className="grid grid-cols-2 gap-3">
        <MetricCard icon={<Wallet size={16} />} label="Total earnings" value={formatINR(summary.total)} actionLabel="All time" to="/designer/earnings" />
        <MetricCard icon={<Wallet size={16} />} label="This month" value={formatINR(summary.thisMonth)} actionLabel="This month" to="/designer/earnings" />
        <MetricCard icon={<Wallet size={16} />} label="Today" value={formatINR(summary.todayEarnings)} actionLabel="Today" to="/designer/earnings" />
        <MetricCard icon={<Wallet size={16} />} label="Pending payments" value={formatINR(summary.pendingPayout)} actionLabel="Pending" to="/designer/earnings" />
        <MetricCard icon={<Wallet size={16} />} label="Completed payments" value={formatINR(summary.completedPayments)} actionLabel="Paid" to="/designer/earnings" />
        <MetricCard icon={<CalendarCheck size={16} />} label="Refunds" value={formatINR(summary.refunds)} actionLabel="Refunds" to="/designer/earnings" />
      </div>

      <Card className="mt-5 p-4">
        <p className="text-sm font-semibold">Service-wise earnings</p>
        <p className="mt-2 text-sm">Chat {formatINR(summary.byService.CHAT)}</p>
        <p className="text-sm">Voice {formatINR(summary.byService.VOICE)}</p>
        <p className="text-sm">Video {formatINR(summary.byService.VIDEO)}</p>
      </Card>

      <Card className="mt-5 border-lavender/20 bg-[linear-gradient(180deg,#fffbf7_0%,#fde7ed_120%)] p-4">
        <p className="text-sm font-semibold">Monthly earnings chart</p>
        <div className="mt-4 flex h-36 items-end gap-2">
          {chartItems.map((item) => (
            <div key={item.id} className="flex flex-1 flex-col items-center gap-1">
              <div
                className="w-full rounded-t-xl bg-gradient-to-t from-lavender to-gold"
                style={{ height: `${Math.max(8, (item.amount / max) * 120)}px` }}
              />
              <span className="text-[10px] text-muted">{new Date(item.createdAt).getDate()}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card className="mt-5 p-4">
        <p className="text-sm font-semibold">Savings snapshot</p>
        <p className="mt-2 text-sm">Discounts provided {formatINR(summary.discounts)}</p>
        <p className="text-sm">Platform fees {formatINR(summary.fees)}</p>
        <p className="text-sm">Business expenses {formatINR(summary.expenses)}</p>
        <p className="mt-2 font-semibold">Net savings {formatINR(summary.netSavings)}</p>
      </Card>

      <h2 className="mt-6 font-display text-2xl">Earnings history</h2>
      <div className="mt-3 space-y-2">
        {summary.items.map((item) => (
          <Card key={item.id} className="flex items-center justify-between p-4 text-sm">
            <div>
              <p className="font-semibold">{item.label}</p>
              <p className="text-xs text-muted">
                {new Date(item.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · {item.type} ·{' '}
                {item.status === 'PENDING_PAYOUT' ? 'Pending' : 'Completed'}
              </p>
            </div>
            <p className="font-semibold text-gold-deep">{formatINR(item.amount)}</p>
          </Card>
        ))}
      </div>
    </div>
  )
}

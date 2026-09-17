import { Card } from '../../components/ui/Card'
import { MetricCard } from '../../components/ui/MetricCard'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button } from '../../components/ui/Button'
import { formatINR } from '../../lib/format'
import { DesignerService } from '../../services/designerService'
import { EarningsService } from '../../services/earningsService'
import { WalletService } from '../../services/walletService'
import { useAuthStore } from '../../stores/authStore'
import { useEarningsStore } from '../../stores/earningsStore'
import { useWalletStore } from '../../stores/walletStore'
import { useUiStore } from '../../stores/uiStore'
import { CalendarCheck, Wallet } from 'lucide-react'

export function EarningsPage() {
  const user = useAuthStore((state) => state.user)
  const pushToast = useUiStore((state) => state.pushToast)
  useEarningsStore((state) => state.transactions)
  useWalletStore((state) => state.accounts)
  const designer = user ? DesignerService.getByUserId(user.id) : undefined
  if (!user || !designer) return null

  const summary = EarningsService.summary(designer.id)
  const wallet = WalletService.get(user.id)
  const chartItems = summary.items.slice(0, 8).reverse()
  const max = Math.max(...chartItems.map((item) => item.amount), 1)

  function weeklyPayout() {
    const amount = WalletService.weeklyPayout(user!.id)
    if (amount <= 0) {
      pushToast('No pending weekly payout yet', 'info')
      return
    }
    pushToast(`Weekly payout of ${formatINR(amount)} credited to designer wallet`, 'success')
  }

  return (
    <div>
      <PageHeader title="Earnings" showMenu />
      <h2 className="mb-4 font-display text-[1.85rem] leading-tight">Studio revenue & wallet</h2>
      <div className="grid grid-cols-2 gap-3">
        <MetricCard
          icon={<Wallet size={16} />}
          label="Wallet balance"
          value={formatINR(wallet.balance)}
          actionLabel="Available"
          to="/designer/earnings"
        />
        <MetricCard
          icon={<Wallet size={16} />}
          label="Pending weekly"
          value={formatINR(wallet.pendingPayout)}
          actionLabel="Pays weekly"
          to="/designer/earnings"
        />
        <MetricCard
          icon={<Wallet size={16} />}
          label="This Week"
          value={formatINR(summary.thisWeek)}
          actionLabel="Sessions"
          to="/designer/earnings"
        />
        <MetricCard
          icon={<CalendarCheck size={16} />}
          label="Completed Sessions"
          value={String(summary.completedCount)}
          actionLabel="Bookings"
          to="/designer/bookings"
        />
      </div>

      <Button className="mt-4 w-full" variant="gold" onClick={weeklyPayout}>
        Run weekly payout now
      </Button>
      <p className="mt-2 text-xs text-muted">
        Successful consultations credit pending payout. Designers are paid weekly into the wallet
        balance (prototype — no bank transfer yet).
      </p>

      <Card className="mt-5 border-lavender/20 bg-[linear-gradient(180deg,#fffbf7_0%,#fde7ed_120%)] p-4">
        <p className="text-sm font-semibold">Consultation revenue</p>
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

      <h2 className="mt-6 font-display text-2xl">Transactions</h2>
      <div className="mt-3 space-y-2">
        {summary.items.map((item) => (
          <Card key={item.id} className="flex items-center justify-between p-4 text-sm">
            <div>
              <p className="font-semibold">{item.label}</p>
              <p className="text-xs text-muted">
                {new Date(item.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                })}{' '}
                · {item.status === 'PENDING_PAYOUT' ? 'Pending weekly payout' : 'Paid'}
              </p>
            </div>
            <p className="font-semibold text-gold-deep">{formatINR(item.amount)}</p>
          </Card>
        ))}
      </div>
    </div>
  )
}

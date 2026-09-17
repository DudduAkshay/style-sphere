import { useState } from 'react'
import { Wallet } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { MetricCard } from '../../components/ui/MetricCard'
import { PageHeader } from '../../components/ui/PageHeader'
import { formatINR } from '../../lib/format'
import { WalletService } from '../../services/walletService'
import { useAuthStore } from '../../stores/authStore'
import { useWalletStore } from '../../stores/walletStore'
import { useUiStore } from '../../stores/uiStore'

export function CustomerWalletPage() {
  const user = useAuthStore((state) => state.user)
  const pushToast = useUiStore((state) => state.pushToast)
  useWalletStore((state) => state.accounts)
  useWalletStore((state) => state.transactions)
  const [busy, setBusy] = useState(false)
  if (!user) return null

  const account = WalletService.get(user.id)
  const txs = WalletService.listTx(user.id)

  function topUp(amount: number) {
    setBusy(true)
    try {
      WalletService.topUp(user!.id, amount)
      pushToast(`Added ${formatINR(amount)} to wallet`, 'success')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <PageHeader title="Wallet" backTo="/profile" />
      <h2 className="mb-4 font-display text-[1.85rem]">Your StyleSphere wallet</h2>
      <div className="grid grid-cols-2 gap-3">
        <MetricCard
          icon={<Wallet size={16} />}
          label="Available"
          value={formatINR(account.balance)}
          actionLabel="Top up"
          to="/wallet"
        />
        <MetricCard
          icon={<Wallet size={16} />}
          label="In escrow"
          value={formatINR(account.escrow)}
          actionLabel="Held"
          to="/wallet"
        />
      </div>
      <p className="mt-3 text-xs text-muted">
        Consultation fees are held in escrow before chat / voice / video. After a good session the
        designer is paid; after an approved complaint, money returns here.
      </p>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {[500, 1000, 2000].map((amount) => (
          <Button key={amount} variant="soft" disabled={busy} onClick={() => topUp(amount)}>
            +{formatINR(amount)}
          </Button>
        ))}
      </div>
      <h3 className="mt-6 font-display text-2xl">Activity</h3>
      <div className="mt-3 space-y-2">
        {txs.length === 0 ? (
          <p className="text-sm text-muted">No wallet activity yet.</p>
        ) : (
          txs.map((tx) => (
            <Card key={tx.id} className="flex items-center justify-between p-4 text-sm">
              <div>
                <p className="font-semibold">{tx.label}</p>
                <p className="text-xs text-muted">{new Date(tx.createdAt).toLocaleString('en-IN')}</p>
              </div>
              <p className="font-semibold text-gold-deep">{formatINR(tx.amount)}</p>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}

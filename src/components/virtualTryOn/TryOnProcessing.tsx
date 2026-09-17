import { Sparkles } from 'lucide-react'
import type { VirtualTryOnProcessingStage } from '../../services/virtualTryOnService'
import { getVirtualTryOnProcessingStages } from '../../services/virtualTryOnService'
import { Card } from '../ui/Card'

export function TryOnProcessing({
  stage,
  isDemo,
}: {
  stage: VirtualTryOnProcessingStage | null
  isDemo: boolean
}) {
  const stages = getVirtualTryOnProcessingStages()

  return (
    <Card className="overflow-hidden p-6 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-lavender-soft">
        <Sparkles className="animate-pulse text-lavender" size={26} />
      </div>
      <p className="mt-4 text-[11px] tracking-[0.18em] text-gold-deep uppercase">Opaque Mode</p>
      <h2 className="mt-2 font-display text-3xl">Preparing your look</h2>
      <p className="mt-2 text-sm text-muted">
        {isDemo
          ? 'Running a local demo composite with your wardrobe item — not live AI inference.'
          : 'Processing your try-on with the configured provider.'}
      </p>

      <ol className="mx-auto mt-6 max-w-sm space-y-2 text-left">
        {stages.map((entry) => {
          const active = stage === entry
          const done = stage ? stages.indexOf(entry) < stages.indexOf(stage) : false
          return (
            <li
              key={entry}
              className={`rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
                active
                  ? 'border-lavender bg-lavender-soft text-lavender'
                  : done
                    ? 'border-line bg-cream text-ink'
                    : 'border-line/70 bg-ivory/50 text-muted'
              }`}
            >
              {entry}
              {active ? '…' : done ? ' ✓' : ''}
            </li>
          )
        })}
      </ol>
    </Card>
  )
}

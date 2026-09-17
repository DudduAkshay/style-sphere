import { ImagePlus, RefreshCw, Shirt, Sparkles } from 'lucide-react'
import type { VirtualTryOnResult, WardrobeItem } from '../../types'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'

export function TryOnResult({
  result,
  item,
  onTryAgain,
  onChangeOutfit,
  onChangePhoto,
  onSaveLook,
}: {
  result: VirtualTryOnResult
  item: WardrobeItem
  onTryAgain: () => void
  onChangeOutfit: () => void
  onChangePhoto: () => void
  onSaveLook: () => void
}) {
  const isDemo = result.provider === 'mock-demo'

  return (
    <div className="space-y-4">
      <div>
        <p className="text-[11px] tracking-[0.18em] text-gold-deep uppercase">Your Try-On</p>
        <h2 className="mt-1 font-display text-3xl">{item.name}</h2>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="relative">
          <img
            src={result.resultImage}
            alt={`Opaque try-on of ${item.name}`}
            className="mx-auto max-h-[min(62dvh,640px)] w-full object-contain bg-ink/5"
          />
          {isDemo ? (
            <p className="absolute top-3 left-3 rounded-full bg-ink/75 px-3 py-1 text-[11px] font-semibold tracking-wide text-cream uppercase">
              Demo composite
            </p>
          ) : null}
        </div>
      </Card>

      <Card className="p-4">
        <p className="text-[11px] tracking-[0.18em] text-gold-deep uppercase">Wardrobe item</p>
        <div className="mt-3 flex gap-3">
          <img
            src={item.imageUrl}
            alt=""
            className="h-20 w-16 rounded-xl border border-line object-contain bg-lavender-soft/40"
          />
          <div>
            <p className="font-semibold">{item.name}</p>
            <p className="text-sm text-muted">{item.brand}</p>
            <p className="mt-1 text-sm text-muted">{result.note}</p>
          </div>
        </div>
      </Card>

      <div className="grid gap-2 sm:grid-cols-2">
        <Button variant="primary" onClick={onSaveLook}>
          <Sparkles size={18} /> Save Look
        </Button>
        <Button variant="secondary" onClick={onTryAgain}>
          <RefreshCw size={18} /> Try Again
        </Button>
        <Button variant="soft" onClick={onChangeOutfit}>
          <Shirt size={18} /> Change Outfit
        </Button>
        <Button variant="ghost" onClick={onChangePhoto}>
          <ImagePlus size={18} /> Change Photo
        </Button>
      </div>
    </div>
  )
}

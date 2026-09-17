import { RotateCcw, X } from 'lucide-react'
import { useWardrobeStore } from '../../stores/wardrobeStore'
import { Button } from '../ui/Button'
import { OutfitPreview } from './OutfitPreview'

export function FittingRoomPanel({ onClose }: { onClose: () => void }) {
  const wornIds = useWardrobeStore((state) => state.wornIds)
  const wornItems = useWardrobeStore((state) => state.wornItems)
  const removePick = useWardrobeStore((state) => state.removePick)
  const startOver = useWardrobeStore((state) => state.startOver)
  const picks = wornItems()
  void wornIds

  return (
    <aside className="fitting-room flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-white/10 bg-[#1b151d]/92 text-cream shadow-2xl backdrop-blur-xl">
      <div className="flex items-start justify-between gap-3 px-4 pt-4">
        <div>
          <p className="font-display text-2xl">Fitting room</p>
          <p className="mt-1 text-xs text-cream/60">
            Tap the hanger on any product to wear it.
          </p>
        </div>
        <button
          type="button"
          aria-label="Close fitting room"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10"
          onClick={onClose}
        >
          <X size={16} />
        </button>
      </div>

      <div className="mt-3 px-4">
        <OutfitPreview />
      </div>

      <div className="mt-4 px-4">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold">Your picks</p>
          <p className="text-xs text-cream/50">
            {picks.length} piece{picks.length === 1 ? '' : 's'}
          </p>
        </div>
        <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-1">
          {picks.length === 0
            ? Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="h-14 w-14 shrink-0 rounded-full border border-dashed border-cream/20"
                />
              ))
            : picks.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  title={`Remove ${item.name}`}
                  className="wardrobe-pick relative h-14 w-14 shrink-0 overflow-hidden rounded-full border border-white/15 bg-[#2a222c]"
                  onClick={() => removePick(item.id)}
                >
                  <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                </button>
              ))}
        </div>
        <p className="mt-2 text-[11px] text-cream/45">
          Add another piece and it layers on top of the same slot.
        </p>
      </div>

      <div className="mt-auto flex gap-2 p-4">
        <Button
          variant="soft"
          className="!min-h-11 flex-1 !bg-white/10 !text-cream"
          onClick={() => startOver()}
        >
          <RotateCcw size={15} /> Start over
        </Button>
      </div>
    </aside>
  )
}

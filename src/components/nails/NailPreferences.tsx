import { NAIL_OCCASIONS, mockSkinTones } from '../../data/mock'
import { useNailStudioStore } from '../../stores/nailStudioStore'

export function NailPreferences({ compact = false }: { compact?: boolean }) {
  const skinTone = useNailStudioStore((state) => state.skinTone)
  const occasion = useNailStudioStore((state) => state.occasion)
  const setSkinTone = useNailStudioStore((state) => state.setSkinTone)
  const setOccasion = useNailStudioStore((state) => state.setOccasion)

  return (
    <section className={`rounded-[1.25rem] border border-line bg-cream ${compact ? 'p-3' : 'p-4'}`}>
      <div>
        <p className="text-sm font-semibold">Preview hand tone</p>
        <p className="text-[11px] text-muted">Recommendations update with your selection.</p>
        <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-1">
          {mockSkinTones.map((tone) => (
            <button
              key={tone.id}
              type="button"
              onClick={() => setSkinTone(tone.id)}
              aria-pressed={skinTone === tone.id}
              className={`min-h-10 shrink-0 rounded-full border px-3 text-xs font-semibold ${
                skinTone === tone.id
                  ? 'border-lavender bg-lavender-soft text-lavender'
                  : 'border-line bg-ivory text-muted'
              }`}
            >
              <span
                className="mr-1.5 inline-block h-4 w-4 rounded-full align-middle ring-1 ring-ink/10"
                style={{ backgroundColor: tone.hex }}
              />
              {tone.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <p className="text-sm font-semibold">Occasion</p>
        <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-1">
          {NAIL_OCCASIONS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setOccasion(item)}
              aria-pressed={occasion === item}
              className={`min-h-10 shrink-0 rounded-full px-4 text-xs font-semibold ${
                occasion === item ? 'bg-lavender text-white' : 'bg-ivory text-muted'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-muted">
        Recommendations change with your hand tone and occasion. Every colour can be worn by every skin tone — we only reorder what is most harmonious.
      </p>
    </section>
  )
}

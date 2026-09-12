export function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}) {
  return (
    <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1" role="tablist">
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={`min-h-10 shrink-0 rounded-full px-4 text-sm font-semibold transition ${
              active ? 'bg-lavender text-white' : 'bg-cream text-ink border border-line'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

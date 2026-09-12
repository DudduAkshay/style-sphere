import { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field, TextInput } from '../../components/ui/Fields'
import { PageHeader } from '../../components/ui/PageHeader'
import { DURATION_OPTIONS, WEEKDAY_LABELS, WEEKDAYS } from '../../constants'
import { DesignerService } from '../../services/designerService'
import { useAuthStore } from '../../stores/authStore'
import { useDesignerStore } from '../../stores/designerStore'
import { useUiStore } from '../../stores/uiStore'
import type { DesignerAvailability, Weekday } from '../../types'

export function AvailabilityPage() {
  const user = useAuthStore((state) => state.user)
  useDesignerStore((state) => state.availability)
  const pushToast = useUiStore((state) => state.pushToast)
  const designer = user ? DesignerService.getByUserId(user.id) : undefined
  const current = designer ? DesignerService.getAvailability(designer.id) : undefined
  const [draft, setDraft] = useState<DesignerAvailability | null>(current ?? null)
  const [blocked, setBlocked] = useState(current?.blockedDates.join(', ') ?? '')

  if (!designer || !draft) return <p>Availability not found.</p>

  function updateDay(day: Weekday, patch: Partial<DesignerAvailability['weekly'][Weekday]>) {
    setDraft((prev) => {
      if (!prev) return prev
      return {
        ...prev,
        weekly: { ...prev.weekly, [day]: { ...prev.weekly[day], ...patch } },
      }
    })
  }

  return (
    <div>
      <PageHeader title="Availability" subtitle="Slots are generated from this schedule." />
      <div className="space-y-3">
        {WEEKDAYS.map((day) => {
          const item = draft.weekly[day]
          return (
            <Card key={day} className="p-4">
              <div className="flex items-center justify-between">
                <p className="font-medium">{WEEKDAY_LABELS[day]}</p>
                <label className="flex min-h-10 items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={item.enabled}
                    onChange={(event) => updateDay(day, { enabled: event.target.checked })}
                  />
                  Available
                </label>
              </div>
              {item.enabled ? (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Field label="Start">
                    <TextInput
                      type="time"
                      value={item.start}
                      onChange={(event) => updateDay(day, { start: event.target.value })}
                    />
                  </Field>
                  <Field label="End">
                    <TextInput
                      type="time"
                      value={item.end}
                      onChange={(event) => updateDay(day, { end: event.target.value })}
                    />
                  </Field>
                </div>
              ) : (
                <p className="mt-2 text-sm text-muted">Unavailable</p>
              )}
            </Card>
          )
        })}
      </div>

      <div className="mt-5">
        <p className="mb-2 text-sm font-medium">Consultation durations</p>
        <div className="flex flex-wrap gap-2">
          {DURATION_OPTIONS.map((mins) => {
            const on = draft.durations.includes(mins)
            return (
              <button
                key={mins}
                type="button"
                className={`min-h-10 rounded-full px-4 text-sm ${on ? 'bg-lavender text-white' : 'bg-cream text-muted'}`}
                onClick={() =>
                  setDraft({
                    ...draft,
                    durations: on
                      ? draft.durations.filter((item) => item !== mins)
                      : [...draft.durations, mins].sort((a, b) => a - b),
                  })
                }
              >
                {mins} min
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-5">
        <Field label="Blocked dates" hint="YYYY-MM-DD, comma separated">
          <TextInput value={blocked} onChange={(event) => setBlocked(event.target.value)} />
        </Field>
      </div>

      <Button
        className="mt-6"
        fullWidth
        onClick={() => {
          DesignerService.updateAvailability({
            ...draft,
            blockedDates: blocked
              .split(',')
              .map((item) => item.trim())
              .filter(Boolean),
          })
          pushToast('Availability saved', 'success')
        }}
      >
        Save schedule
      </Button>
    </div>
  )
}

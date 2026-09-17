import { SERVICE_FEE_INR } from '../constants'
import { consultationLabel, createId, formatINR } from '../lib/format'
import { isUuid } from '../lib/ids'
import { supabase } from '../lib/supabaseClient'
import { useBookingStore } from '../stores/bookingStore'
import { useEarningsStore } from '../stores/earningsStore'
import { useNotificationStore } from '../stores/notificationStore'
import { ConsultationSessionService } from './consultationSessionService'
import { DesignerService } from './designerService'
import { WalletService } from './walletService'
import type { Booking, BookingDraft, BookingStatus, ConsultationType } from '../types'

type BookingRow = {
  id: string
  customer_id: string
  designer_id: string
  consultation_type: ConsultationType
  duration_minutes: number
  scheduled_at: string | null
  status: BookingStatus
  price: number
  note: string | null
  created_at: string
  customer?: { full_name: string | null; avatar_url: string | null } | null
}

function pad(n: number) {
  return String(n).padStart(2, '0')
}

function splitScheduled(scheduledAt: string | null, durationMinutes: number) {
  if (!scheduledAt) {
    return { date: '', startTime: '00:00', endTime: '00:00' }
  }
  const start = new Date(scheduledAt)
  const end = new Date(start.getTime() + durationMinutes * 60_000)
  const date = `${start.getFullYear()}-${pad(start.getMonth() + 1)}-${pad(start.getDate())}`
  const startTime = `${pad(start.getHours())}:${pad(start.getMinutes())}`
  const endTime = `${pad(end.getHours())}:${pad(end.getMinutes())}`
  return { date, startTime, endTime }
}

function mapRow(row: BookingRow): Booking {
  const { date, startTime, endTime } = splitScheduled(row.scheduled_at, row.duration_minutes)
  const price = Number(row.price)
  return {
    id: row.id,
    customerId: row.customer_id,
    designerId: row.designer_id,
    type: row.consultation_type,
    duration: row.duration_minutes,
    date,
    startTime,
    endTime,
    price,
    serviceFee: SERVICE_FEE_INR,
    total: price + SERVICE_FEE_INR,
    status: row.status,
    note: row.note ?? undefined,
    createdAt: row.created_at,
    customerName: row.customer?.full_name ?? undefined,
    customerAvatarUrl: row.customer?.avatar_url ?? undefined,
  }
}

function toScheduledAt(date: string, startTime: string): string {
  return new Date(`${date}T${startTime}:00`).toISOString()
}

function pushBookingNotice(userId: string, title: string, body: string, href?: string) {
  useNotificationStore.setState((state) => ({
    notifications: [
      {
        id: createId('ntf'),
        userId,
        kind: 'booking' as const,
        title,
        body,
        href,
        read: false,
        createdAt: new Date().toISOString(),
      },
      ...state.notifications,
    ],
  }))
}

export const BookingService = {
  async refreshFromSupabase(): Promise<Booking[]> {
    const { data, error } = await supabase
      .from('bookings')
      .select(
        `
        id,
        customer_id,
        designer_id,
        consultation_type,
        duration_minutes,
        scheduled_at,
        status,
        price,
        note,
        created_at,
        customer:profiles!bookings_customer_id_fkey ( full_name, avatar_url )
      `,
      )
      .order('scheduled_at', { ascending: true })

    if (error) {
      console.error('Failed to load bookings', error.message)
      const local = useBookingStore.getState().localBookings()
      useBookingStore.getState().setBookings(local)
      return local
    }

    const remote = ((data ?? []) as unknown as BookingRow[]).map(mapRow)
    const previous = useBookingStore.getState().bookings
    const instantById = new Map(
      previous.filter((b) => b.instant).map((b) => [b.id, true] as const),
    )
    const remoteMerged = remote.map((b) =>
      instantById.has(b.id) ? { ...b, instant: true } : b,
    )
    const local = useBookingStore.getState().localBookings()
    const bookings = [...remoteMerged, ...local]
    useBookingStore.getState().setBookings(bookings)
    return bookings
  },

  listForCustomer(customerId: string): Booking[] {
    return useBookingStore
      .getState()
      .bookings.filter((booking) => booking.customerId === customerId)
      .sort((a, b) => `${b.date}${b.startTime}`.localeCompare(`${a.date}${a.startTime}`))
  },

  listForDesigner(designerId: string): Booking[] {
    return useBookingStore
      .getState()
      .bookings.filter((booking) => booking.designerId === designerId)
      .sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`))
  },

  getById(id: string): Booking | undefined {
    return useBookingStore.getState().bookings.find((booking) => booking.id === id)
  },

  createLocal(
    customerId: string,
    draft: BookingDraft,
    status: BookingStatus = 'PENDING',
  ): Booking {
    const booking: Booking = {
      id: createId('bk'),
      customerId,
      designerId: draft.designerId,
      type: draft.type,
      duration: draft.duration,
      date: draft.date,
      startTime: draft.startTime,
      endTime: draft.endTime,
      price: draft.price,
      serviceFee: draft.serviceFee,
      total: draft.total,
      status,
      note: draft.note,
      createdAt: new Date().toISOString(),
      instant: draft.instant,
    }
    useBookingStore.getState().upsert(booking)
    return booking
  },

  async create(customerId: string, draft: BookingDraft): Promise<Booking> {
    if (isUuid(draft.designerId)) {
      const { data, error } = await supabase.rpc('create_booking', {
        p_designer_id: draft.designerId,
        p_consultation_type: draft.type,
        p_duration_minutes: draft.duration,
        p_scheduled_at: toScheduledAt(draft.date, draft.startTime),
        p_note: draft.note ?? null,
      })

      if (!error && data) {
        await this.refreshFromSupabase()
        const booking = this.getById((data as BookingRow).id)
        if (booking) {
          if (draft.instant) {
            const withInstant = { ...booking, instant: true }
            useBookingStore.getState().upsert(withInstant)
            return withInstant
          }
          return booking
        }
      }
      if (error) console.warn('create_booking RPC failed, using local booking', error.message)
    }

    return this.createLocal(customerId, draft, 'PENDING')
  },

  isInstant(booking: Booking): boolean {
    if (booking.instant) return true
    try {
      const scheduled = new Date(`${booking.date}T${booking.startTime}:00`).getTime()
      const created = new Date(booking.createdAt).getTime()
      return Number.isFinite(scheduled) && Math.abs(scheduled - created) < 5 * 60_000
    } catch {
      return false
    }
  },

  sessionPath(booking: Booking, role: 'CUSTOMER' | 'DESIGNER' = 'CUSTOMER'): string {
    if (booking.type === 'CHAT') {
      return role === 'DESIGNER' ? `/designer/messages/${booking.id}` : `/chat/${booking.id}`
    }
    if (booking.type === 'VOICE') {
      return role === 'DESIGNER'
        ? `/designer/call/voice/${booking.id}`
        : `/call/voice/${booking.id}`
    }
    return role === 'DESIGNER'
      ? `/designer/call/video/${booking.id}`
      : `/call/video/${booking.id}`
  },

  /**
   * After designer accepts an instant request: both sides go live together.
   */
  startLiveAfterAccept(booking: Booking): Booking {
    const designer = DesignerService.getById(booking.designerId)
    const live: Booking = { ...booking, status: 'IN_PROGRESS', instant: true }
    useBookingStore.getState().upsert(live)

    if (designer) {
      ConsultationSessionService.ensureStarted(live, designer)
      pushBookingNotice(
        live.customerId,
        'Request accepted',
        `${designer.name} accepted — your ${consultationLabel(live.type).toLowerCase()} is starting.`,
        this.sessionPath(live, 'CUSTOMER'),
      )
      pushBookingNotice(
        designer.userId,
        'Session starting',
        `${consultationLabel(live.type)} with ${live.customerName ?? 'client'} · ${formatINR(live.total)}`,
        this.sessionPath(live, 'DESIGNER'),
      )
    }

    return live
  },

  async accept(id: string) {
    const current = this.getById(id)
    if (!current) throw new Error('Booking not found.')

    if (isUuid(id)) {
      const { error } = await supabase.rpc('respond_to_booking', {
        p_booking_id: id,
        p_accept: true,
      })
      if (error) throw new Error(error.message)
      await this.refreshFromSupabase()
      // Preserve instant flag after refresh
      if (current.instant) {
        const refreshed = this.getById(id)
        if (refreshed) useBookingStore.getState().upsert({ ...refreshed, instant: true })
      }
    } else {
      useBookingStore.getState().setStatus(id, 'CONFIRMED')
    }

    let booking = this.getById(id)
    if (!booking) throw new Error('Booking not found.')
    if (current.instant) booking = { ...booking, instant: true }

    if (this.isInstant(booking)) {
      booking = this.startLiveAfterAccept(booking)
    }

    return booking
  },

  async reject(id: string) {
    const current = this.getById(id)
    if (!current) throw new Error('Booking not found.')

    if (isUuid(id)) {
      const { error } = await supabase.rpc('respond_to_booking', {
        p_booking_id: id,
        p_accept: false,
      })
      if (error) throw new Error(error.message)
      await this.refreshFromSupabase()
    } else {
      useBookingStore.getState().setStatus(id, 'REJECTED')
    }

    try {
      WalletService.refundComplaint(current.customerId, current.id, current.total)
    } catch {
      // No escrow / already refunded
    }

    pushBookingNotice(
      current.customerId,
      'Request declined',
      'The designer declined. Your wallet has been refunded.',
      '/wallet',
    )

    return this.getById(id) ?? { ...current, status: 'REJECTED' as const }
  },

  /** @deprecated Prefer request → accept flow */
  async createInstant(customerId: string, draft: BookingDraft): Promise<Booking> {
    return this.create(customerId, { ...draft, instant: true })
  },

  async cancel(id: string) {
    const current = this.getById(id)
    if (!current) throw new Error('Booking not found.')

    if (isUuid(id)) {
      const { error } = await supabase.rpc('cancel_booking', { p_booking_id: id })
      if (error) throw new Error(error.message)
    }

    try {
      WalletService.refundComplaint(current.customerId, current.id, current.total)
    } catch {
      // Escrow may already be released/refunded.
    }

    if (isUuid(id)) {
      await this.refreshFromSupabase()
    } else {
      useBookingStore.getState().setStatus(id, 'CANCELLED')
    }

    const booking = this.getById(id)
    if (!booking) throw new Error('Booking not found.')
    return booking
  },

  /** Call flow not in Stage 4 — local/status helpers only. */
  async start(id: string) {
    const current = this.getById(id)
    if (!current) throw new Error('Booking not found.')
    useBookingStore.getState().setStatus(id, 'IN_PROGRESS')
    return { ...current, status: 'IN_PROGRESS' as const }
  },

  async complete(id: string) {
    const current = this.getById(id)
    if (!current) throw new Error('Booking not found.')
    const designer = DesignerService.getById(current.designerId)
    if (designer) {
      try {
        WalletService.releaseConsultation({
          customerId: current.customerId,
          designerUserId: designer.userId,
          bookingId: current.id,
          designerAmount: current.price,
          platformFee: current.serviceFee,
        })
      } catch {
        // Already released or no escrow — still mark complete.
      }
    }
    useBookingStore.getState().setStatus(id, 'COMPLETED')
    const updated = { ...current, status: 'COMPLETED' as const }
    useEarningsStore.getState().addFromBooking(updated)
    return updated
  },

  async complainAndRefund(id: string) {
    const current = this.getById(id)
    if (!current) throw new Error('Booking not found.')
    WalletService.refundComplaint(current.customerId, current.id, current.total)
    useBookingStore.getState().setStatus(id, 'CANCELLED')
    return { ...current, status: 'CANCELLED' as const }
  },

  async patch(id: string, patch: Partial<Booking>): Promise<Booking> {
    const current = this.getById(id)
    if (!current) throw new Error('Booking not found.')
    const updated = { ...current, ...patch, id }
    useBookingStore.getState().upsert(updated)
    return updated
  },

  async reschedule(id: string, date: string, startTime: string, endTime: string) {
    return this.patch(id, { date, startTime, endTime, status: 'CONFIRMED' })
  },
}

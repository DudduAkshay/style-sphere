import type { RealtimeChannel } from '@supabase/supabase-js'
import { supabase } from '../lib/supabaseClient'
import { useChatStore } from '../stores/chatStore'
import type { ChatMessage } from '../types'

type MessageRow = {
  id: string
  booking_id: string
  sender_id: string
  message: string
  attachment_url: string | null
  created_at: string
}

export type ChatConnectionStatus = 'connecting' | 'connected' | 'reconnecting' | 'error'

function mapRow(row: MessageRow): ChatMessage {
  return {
    id: row.id,
    bookingId: row.booking_id,
    senderId: row.sender_id,
    text: row.message,
    attachmentName: row.attachment_url ?? undefined,
    createdAt: row.created_at,
  }
}

function sortMessages(messages: ChatMessage[]) {
  return [...messages].sort((a, b) => a.createdAt.localeCompare(b.createdAt))
}

const channels = new Map<string, RealtimeChannel>()

export const ChatService = {
  list(bookingId: string): ChatMessage[] {
    return sortMessages(
      useChatStore.getState().messages.filter((item) => item.bookingId === bookingId),
    )
  },

  async load(bookingId: string): Promise<ChatMessage[]> {
    const { data, error } = await supabase
      .from('messages')
      .select('id, booking_id, sender_id, message, attachment_url, created_at')
      .eq('booking_id', bookingId)
      .order('created_at', { ascending: true })

    if (error) throw new Error(error.message)

    const mapped = ((data ?? []) as MessageRow[]).map(mapRow)
    useChatStore.getState().replaceForBooking(bookingId, mapped)
    return mapped
  },

  async loadForBookings(bookingIds: string[]): Promise<void> {
    const ids = [...new Set(bookingIds.filter(Boolean))]
    if (ids.length === 0) {
      useChatStore.getState().setMessages([])
      return
    }

    const { data, error } = await supabase
      .from('messages')
      .select('id, booking_id, sender_id, message, attachment_url, created_at')
      .in('booking_id', ids)
      .order('created_at', { ascending: true })

    if (error) throw new Error(error.message)

    const mapped = ((data ?? []) as MessageRow[]).map(mapRow)
    const other = useChatStore
      .getState()
      .messages.filter((item) => !ids.includes(item.bookingId))
    useChatStore.getState().setMessages(sortMessages([...other, ...mapped]))
  },

  subscribe(
    bookingId: string,
    listener: (messages: ChatMessage[]) => void,
    onStatus?: (status: ChatConnectionStatus) => void,
  ) {
    let active = true
    onStatus?.('connecting')

    void (async () => {
      try {
        const initial = await this.load(bookingId)
        if (!active) return
        listener(initial)
      } catch {
        if (!active) return
        onStatus?.('error')
        listener(this.list(bookingId))
      }
    })()

    const existing = channels.get(bookingId)
    if (existing) {
      void supabase.removeChannel(existing)
      channels.delete(bookingId)
    }

    const channel = supabase
      .channel(`messages:${bookingId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `booking_id=eq.${bookingId}`,
        },
        (payload) => {
          const row = payload.new as MessageRow
          if (!row?.id) return
          useChatStore.getState().upsertMessage(mapRow(row))
          listener(this.list(bookingId))
        },
      )
      .subscribe((status) => {
        if (!active) return
        if (status === 'SUBSCRIBED') onStatus?.('connected')
        else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') onStatus?.('error')
        else if (status === 'CLOSED') onStatus?.('reconnecting')
      })

    channels.set(bookingId, channel)

    const unsubStore = useChatStore.subscribe((state, prev) => {
      if (state.messages === prev.messages) return
      listener(this.list(bookingId))
    })

    return () => {
      active = false
      unsubStore()
      const current = channels.get(bookingId)
      if (current) {
        void supabase.removeChannel(current)
        channels.delete(bookingId)
      }
    }
  },

  async send(input: {
    bookingId: string
    senderId: string
    text: string
    attachmentName?: string
  }): Promise<ChatMessage> {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()
    if (userError || !user) throw new Error('You must be signed in to send messages.')

    if (input.senderId && input.senderId !== user.id) {
      throw new Error('Invalid sender.')
    }

    const { data, error } = await supabase
      .from('messages')
      .insert({
        booking_id: input.bookingId,
        sender_id: user.id,
        message: input.text.trim() || (input.attachmentName ? `Shared ${input.attachmentName}` : ''),
        attachment_url: input.attachmentName ?? null,
      })
      .select('id, booking_id, sender_id, message, attachment_url, created_at')
      .single()

    if (error || !data) throw new Error(error?.message ?? 'Could not send message.')

    const mapped = mapRow(data as MessageRow)
    useChatStore.getState().upsertMessage(mapped)
    return mapped
  },
}

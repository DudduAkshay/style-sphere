import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { mockMessages } from '../data/mock'
import type { ChatMessage } from '../types'

type ChatListener = (messages: ChatMessage[]) => void

interface ChatState {
  messages: ChatMessage[]
  addMessage: (message: ChatMessage) => void
  subscribe: (bookingId: string, listener: ChatListener) => () => void
}

const listeners = new Map<string, Set<ChatListener>>()

function notify(bookingId: string, messages: ChatMessage[]) {
  const set = listeners.get(bookingId)
  if (!set) return
  const scoped = messages.filter((item) => item.bookingId === bookingId)
  set.forEach((listener) => listener(scoped))
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      messages: mockMessages,
      addMessage: (message) => {
        set((state) => ({ messages: [...state.messages, message] }))
        notify(message.bookingId, get().messages)
      },
      subscribe: (bookingId, listener) => {
        const setForBooking = listeners.get(bookingId) ?? new Set<ChatListener>()
        setForBooking.add(listener)
        listeners.set(bookingId, setForBooking)
        listener(get().messages.filter((item) => item.bookingId === bookingId))
        return () => {
          setForBooking.delete(listener)
        }
      },
    }),
    {
      name: 'ss-chat',
      partialize: (state) => ({ messages: state.messages }),
    },
  ),
)

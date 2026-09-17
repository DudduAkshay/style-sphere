import { create } from 'zustand'
import type { ChatMessage } from '../types'

interface ChatState {
  messages: ChatMessage[]
  setMessages: (messages: ChatMessage[]) => void
  replaceForBooking: (bookingId: string, messages: ChatMessage[]) => void
  upsertMessage: (message: ChatMessage) => void
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  setMessages: (messages) => set({ messages }),
  replaceForBooking: (bookingId, messages) =>
    set((state) => ({
      messages: [...state.messages.filter((item) => item.bookingId !== bookingId), ...messages],
    })),
  upsertMessage: (message) =>
    set((state) => {
      if (state.messages.some((item) => item.id === message.id)) {
        return {
          messages: state.messages.map((item) => (item.id === message.id ? message : item)),
        }
      }
      return { messages: [...state.messages, message] }
    }),
}))

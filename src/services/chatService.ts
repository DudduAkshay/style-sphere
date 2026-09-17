import { createId, wait } from '../lib/format'
import { useChatStore } from '../stores/chatStore'
import { FashionAssistantService } from './fashionAssistantService'
import type { ChatMessage } from '../types'

export const ChatService = {
  list(bookingId: string): ChatMessage[] {
    return useChatStore.getState().messages.filter((item) => item.bookingId === bookingId)
  },

  subscribe(bookingId: string, listener: (messages: ChatMessage[]) => void) {
    return useChatStore.getState().subscribe(bookingId, listener)
  },

  async send(input: {
    bookingId: string
    senderId: string
    text: string
    attachmentName?: string
    fromAI?: boolean
  }): Promise<ChatMessage> {
    await wait(180)
    const message: ChatMessage = {
      id: createId('msg'),
      bookingId: input.bookingId,
      senderId: input.senderId,
      text: input.text.trim(),
      attachmentName: input.attachmentName,
      fromAI: input.fromAI,
      createdAt: new Date().toISOString(),
    }
    useChatStore.getState().addMessage(message)
    return message
  },

  async sendAssistantReply(bookingId: string, prompt: string) {
    await wait(420)
    return this.send({
      bookingId,
      senderId: FashionAssistantService.assistantId(),
      text: FashionAssistantService.reply(prompt),
      fromAI: true,
    })
  },
}

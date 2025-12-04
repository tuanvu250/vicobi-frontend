'use client'

import { ScrollArea } from '@/components/ui/scroll-area'
import { ChatMessage, ChatMessageProps } from './chat-message'
import { ChatInput } from './chat-input'
import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

interface ChatContentProps {
  messages: ChatMessageProps[]
  onSendMessage: (message: string) => void
  className?: string
}

export function ChatContent({
  messages,
  onSendMessage,
  className,
}: ChatContentProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  return (
    <div className={cn('flex flex-col overflow-hidden', className)}>
      <ScrollArea className="flex-1">
        <div className="flex flex-col gap-4">
          {messages.map((msg, index) => (
            <ChatMessage key={index} {...msg} />
          ))}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>
      <ChatInput onSend={onSendMessage} />
    </div>
  )
}

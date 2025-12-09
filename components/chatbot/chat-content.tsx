'use client'

import { ScrollArea } from '@/components/ui/scroll-area'
import { ChatMessage, ChatMessageProps } from './chat-message'
import { ChatInput } from './chat-input'
import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { AlertCircle, Bot } from 'lucide-react'

interface ChatContentProps {
  messages: ChatMessageProps[]
  onSendMessage: (message: string) => void
  onClearMessages?: () => void
  className?: string
  isLoading?: boolean
  disabled?: boolean
  maintenanceMode?: boolean
}

export function ChatContent({
  messages,
  onSendMessage,
  onClearMessages,
  className,
  isLoading,
  disabled,
  maintenanceMode,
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
          {isLoading && (
            <div className="flex items-center gap-2 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border">
                <Bot className="h-4 w-4" />
              </div>
              <div className="flex items-center gap-2 p-4">
                <div className="h-1 w-1 animate-bounce rounded-full bg-gray-400 [animation-delay:-0.4s]"></div>
                <div className="h-1 w-1 animate-bounce rounded-full bg-gray-400 [animation-delay:-0.2s]"></div>
                <div className="h-1 w-1 animate-bounce rounded-full bg-gray-400"></div>
              </div>
            </div>
          )}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>
      {maintenanceMode ? (
        <div className="p-4">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Không thể kết nối</AlertTitle>
            <AlertDescription>
              Dịch vụ hiện không thể kết nối, vui lòng thử lại sau.
            </AlertDescription>
          </Alert>
        </div>
      ) : (
        <ChatInput
          onSend={onSendMessage}
          onClear={onClearMessages}
          disabled={isLoading || disabled}
        />
      )}
    </div>
  )
}

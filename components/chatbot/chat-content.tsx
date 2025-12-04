'use client'

import { ScrollArea } from '@/components/ui/scroll-area'
import { ChatMessage, ChatMessageProps } from './chat-message'
import { ChatInput } from './chat-input'
import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { AlertCircle } from 'lucide-react'

interface ChatContentProps {
  messages: ChatMessageProps[]
  onSendMessage: (message: string) => void
  className?: string
  isLoading?: boolean
  disabled?: boolean
  maintenanceMode?: boolean
}

export function ChatContent({
  messages,
  onSendMessage,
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
              <div className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:-0.3s]"></div>
              <div className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:-0.15s]"></div>
              <div className="h-2 w-2 animate-bounce rounded-full bg-gray-400"></div>
            </div>
          )}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>
      {maintenanceMode ? (
        <div className="p-4">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Bảo trì</AlertTitle>
            <AlertDescription>
              Dịch vụ hiện đang bảo trì, vui lòng thử lại sau.
            </AlertDescription>
          </Alert>
        </div>
      ) : (
        <ChatInput onSend={onSendMessage} disabled={isLoading || disabled} />
      )}
    </div>
  )
}

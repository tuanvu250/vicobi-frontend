import { cn } from '@/lib/utils'
import { Bot, User } from 'lucide-react'

export interface ChatMessageProps {
  role: 'user' | 'bot'
  content: string
  timestamp?: string
}

export function ChatMessage({ role, content, timestamp }: ChatMessageProps) {
  return (
    <div
      className={cn(
        'flex w-full items-start gap-2 p-4',
        role === 'user' ? 'flex-row-reverse' : 'flex-row',
      )}
    >
      <div
        className={cn(
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border',
          role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted',
        )}
      >
        {role === 'user' ? <User size={16} /> : <Bot size={16} />}
      </div>
      <div
        className={cn(
          'flex max-w-[80%] flex-col gap-1 rounded-lg px-3 py-2 text-sm',
          role === 'user'
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted text-foreground',
        )}
      >
        <p>{content}</p>
        {timestamp && (
          <span className="text-[10px] opacity-50">{timestamp}</span>
        )}
      </div>
    </div>
  )
}

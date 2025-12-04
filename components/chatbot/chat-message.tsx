import { cn } from '@/lib/utils'
import { Bot, User } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'
import { useUserProfile } from '@/hooks/useUsers'
import ReactMarkdown from 'react-markdown'

export interface ChatMessageProps {
  role: 'user' | 'bot'
  content: string
  timestamp?: string
  isError?: boolean
}

export function ChatMessage({
  role,
  content,
  timestamp,
  isError,
}: ChatMessageProps) {
  const { data: profileResponse } = useUserProfile()
  return (
    <div
      className={cn(
        'flex w-full items-start gap-2 p-4',
        role === 'user' ? 'flex-row-reverse' : 'flex-row',
      )}
    >
      <div
        className={cn(
          'flex h-10 w-10 shrink-0 items-center justify-center rounded-full border',
          role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted',
          isError && 'bg-destructive text-destructive-foreground',
        )}
      >
        {role === 'user' ? (
          <>
            <Avatar className="rounded-full border">
              <AvatarImage
                src={profileResponse?.profile.avatarUrl || ''}
                alt={profileResponse?.profile.fullName || 'User'}
                className="object-cover"
              />
              <AvatarFallback className="bg-pink-100 text-xl text-pink-500">
                {profileResponse?.profile.fullName
                  ? profileResponse.profile.fullName.charAt(0).toUpperCase()
                  : 'U'}
              </AvatarFallback>
            </Avatar>
          </>
        ) : (
          <Bot size={20} />
        )}
      </div>
      <div
        className={cn(
          'flex max-w-[80%] flex-col gap-1 rounded-lg px-3 py-2 text-sm',
          role === 'user'
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted text-foreground shadow-[0_0_5px_rgba(0,0,0,0.1)]',
          isError && 'bg-destructive/10 text-destructive',
        )}
      >
        <div
          className={cn(
            'prose prose-sm max-w-none break-words',
            role === 'user'
              ? 'prose-invert text-primary-foreground'
              : 'text-foreground dark:prose-invert',
          )}
        >
          <ReactMarkdown>{content}</ReactMarkdown>
        </div>
        {timestamp && (
          <span className="text-[10px] opacity-50">{timestamp}</span>
        )}
      </div>
    </div>
  )
}

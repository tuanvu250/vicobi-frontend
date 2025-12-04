'use client'

import { FullPageChat } from '@/components/chatbot/full-page-chat'
import { useAuth } from '@/hooks/useAuth'

export default function ChatbotPage() {
  const { user } = useAuth()
  return (
    <div className="h-full w-full">
      <FullPageChat key={user?.sub} />
    </div>
  )
}

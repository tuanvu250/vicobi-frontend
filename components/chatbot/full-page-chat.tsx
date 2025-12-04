'use client'

import { useState } from 'react'
import { ChatContent } from './chat-content'
import { ChatMessageProps } from './chat-message'
import { motion } from 'framer-motion'

interface FullPageChatProps {
  initialMessages?: ChatMessageProps[]
}

export function FullPageChat({ initialMessages }: FullPageChatProps) {
  const [messages, setMessages] = useState<ChatMessageProps[]>(
    initialMessages || [
      {
        role: 'bot',
        content: 'Hello! How can I help you today?',
        timestamp: new Date().toLocaleTimeString(),
      },
    ],
  )

  const handleSendMessage = (content: string) => {
    const newMessage: ChatMessageProps = {
      role: 'user',
      content,
      timestamp: new Date().toLocaleTimeString(),
    }
    setMessages((prev) => [...prev, newMessage])

    // Simulate bot response
    setTimeout(() => {
      const botResponse: ChatMessageProps = {
        role: 'bot',
        content: 'This is a dummy response. API integration coming soon!',
        timestamp: new Date().toLocaleTimeString(),
      }
      setMessages((prev) => [...prev, botResponse])
    }, 1000)
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="flex h-[calc(100dvh-4rem)] flex-col bg-pink-50 lg:h-[100dvh]"
    >
      <motion.div variants={item} className="relative overflow-hidden">
        <div className="absolute inset-0 from-primary/10 via-primary/5 to-transparent" />
        <div className="container relative mx-auto px-6 pt-4">
          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-2 pl-2 pt-4">
              <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                Trợ lý ảo AI
              </h1>
              <p className="text-gray-500">
                Hỗ trợ giải đáp thắc mắc và quản lý tài chính thông minh.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="mr-4 flex items-center gap-2 text-sm opacity-90">
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
                  <span className="text-muted-foreground">Online</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div variants={item} className="flex-1 overflow-hidden bg-muted/5">
        <ChatContent
          messages={messages}
          onSendMessage={handleSendMessage}
          className="h-full bg-pink-50"
        />
      </motion.div>
    </motion.div>
  )
}

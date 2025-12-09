'use client'

import { useState, useEffect } from 'react'
import { ChatContent } from './chat-content'
import { ChatMessageProps } from './chat-message'
import { motion } from 'framer-motion'
import { useAskChatbot, useCheckHealthChatbot } from '@/hooks/useAIService'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'

interface FullPageChatProps {
  initialMessages?: ChatMessageProps[]
}

export function FullPageChat({ initialMessages }: FullPageChatProps) {
  const { user } = useAuth()
  const [messages, setMessages] = useState<ChatMessageProps[]>(
    initialMessages || [
      {
        role: 'bot',
        content: 'Xin chào! Tôi có thể giúp gì cho bạn?',
        timestamp: new Date().toLocaleTimeString(),
      },
    ],
  )
  const [isLoaded, setIsLoaded] = useState(false)

  // Load messages from localStorage on mount
  useEffect(() => {
    if (!user?.sub) return

    const savedMessages = localStorage.getItem(`chat_history_${user.sub}`)
    if (savedMessages) {
      try {
        setMessages(JSON.parse(savedMessages))
      } catch (error) {
        console.error('Failed to parse chat history:', error)
      }
    }
    setIsLoaded(true)
  }, [user?.sub])

  // Save messages to localStorage whenever they change
  useEffect(() => {
    if (isLoaded && messages.length > 0 && user?.sub) {
      localStorage.setItem(`chat_history_${user.sub}`, JSON.stringify(messages))
    }
  }, [messages, isLoaded, user?.sub])

  const { mutate: askChatbot, isPending } = useAskChatbot()
  const { data: healthData, isLoading: isCheckingHealth } =
    useCheckHealthChatbot()
  const isHealthy = healthData?.status === 'healthy'

  const handleSendMessage = (content: string) => {
    const newMessage: ChatMessageProps = {
      role: 'user',
      content,
      timestamp: new Date().toLocaleTimeString(),
    }
    setMessages((prev) => [...prev, newMessage])

    askChatbot(
      { question: content },
      {
        onSuccess: (data) => {
          if (data.answer) {
            const botResponse: ChatMessageProps = {
              role: 'bot',
              content: data.answer,
              timestamp: new Date().toLocaleTimeString(),
            }
            setMessages((prev) => [...prev, botResponse])
          }
        },
        onError: () => {
          const errorResponse: ChatMessageProps = {
            role: 'bot',
            content:
              'Xin lỗi, tôi không thể trả lời câu hỏi của bạn. Hãy thử lại sau.',
            timestamp: new Date().toLocaleTimeString(),
            isError: true,
          }
          setMessages((prev) => [...prev, errorResponse])
        },
      },
    )
  }

  const handleClearMessages = () => {
    const initialMessage: ChatMessageProps = {
      role: 'bot',
      content: 'Xin chào! Tôi có thể giúp gì cho bạn?',
      timestamp: new Date().toLocaleTimeString(),
    }
    setMessages([initialMessage])
    if (user?.sub) {
      localStorage.removeItem(`chat_history_${user.sub}`)
    }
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
      className="flex h-[calc(100dvh-4rem)] flex-col bg-pink-50 lg:h-[100vh]"
    >
      <motion.div variants={item} className="relative overflow-hidden">
        <div className="absolute inset-0 from-primary/10 via-primary/5 to-transparent" />
        <div className="container relative mx-auto px-2 pt-4 md:px-6">
          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-2 pl-2 pt-2">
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
                  <span
                    className={cn(
                      'h-2 w-2 rounded-full',
                      isCheckingHealth
                        ? 'animate-pulse bg-yellow-500'
                        : isHealthy
                          ? 'animate-pulse bg-green-500'
                          : 'bg-red-500',
                    )}
                  />
                  <span className="text-muted-foreground">
                    {isCheckingHealth
                      ? 'Checking...'
                      : isHealthy
                        ? 'Online'
                        : 'Offline'}
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div
        variants={item}
        className="flex-1 overflow-hidden bg-muted/5 p-3 md:p-6"
      >
        <ChatContent
          messages={messages}
          onSendMessage={handleSendMessage}
          onClearMessages={handleClearMessages}
          className="h-full rounded-xl bg-white shadow-[0_0_20px_hsl(var(--primary)/0.1)]"
          isLoading={isPending}
          disabled={!isHealthy || isCheckingHealth}
          maintenanceMode={!isHealthy && !isCheckingHealth}
        />
      </motion.div>
    </motion.div>
  )
}

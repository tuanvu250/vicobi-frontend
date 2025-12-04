'use client'

import { FullPageChat } from '@/components/chatbot/full-page-chat'
import { ChatMessageProps } from '@/components/chatbot/chat-message'

const MOCK_MESSAGES: ChatMessageProps[] = [
  {
    role: 'bot',
    content: 'Welcome to the Vicobi Chatbot Service! This is a test page.',
    timestamp: '10:00 AM',
  },
  {
    role: 'user',
    content: 'Can you show me how the chat looks with a long conversation?',
    timestamp: '10:01 AM',
  },
  {
    role: 'bot',
    content:
      'Certainly! I can simulate a conversation for you. What specific features are you interested in?',
    timestamp: '10:01 AM',
  },
  {
    role: 'user',
    content: 'I want to see how it handles multiple messages and scrolling.',
    timestamp: '10:02 AM',
  },
  {
    role: 'bot',
    content:
      'Understood. I will generate some more text to fill up the space so you can test the scrolling functionality. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    timestamp: '10:02 AM',
  },
]

export default function ChatbotPage() {
  return (
    <div className="h-full w-full">
      <FullPageChat initialMessages={MOCK_MESSAGES} />
    </div>
  )
}

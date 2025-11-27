'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Mic, Receipt, Sparkles } from 'lucide-react'
import { VoiceRecordingModal } from '@/components/modal/voice-to-text/voice-recording-modal'

export default function TransactionAIPage() {
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false)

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
      className="mx-auto min-h-screen w-full space-y-8 bg-pink-50 p-4 md:p-8"
    >
      <motion.div variants={item} className="relative overflow-hidden">
        <div className="absolute inset-0 from-primary/10 via-primary/5 to-transparent" />
        <div className="container relative mx-auto py-2">
          <div className="max-w-3xl">
            <h1 className="mb-4 text-balance text-3xl font-bold tracking-tight">
              Quản lý giao dịch{' '}
              <span className="text-primary">thông minh hơn</span>
            </h1>
            <p className="mb-8 max-w-2xl text-pretty text-lg text-muted-foreground">
              Tạo giao dịch bằng giọng nói hoặc chụp ảnh hóa đơn. AI sẽ tự động
              phân tích, phân loại và tổ chức chi tiêu của bạn.
            </p>
          </div>
        </div>
      </motion.div>

      <motion.div variants={item} className="container mx-auto px-4">
        <div className="grid gap-6 md:grid-cols-2 lg:gap-8">
          {/* Voice AI Card - Featured */}
          <Card
            className="group relative cursor-pointer overflow-hidden border-2 bg-gradient-to-br from-card to-card/80 transition-all duration-300 hover:border-primary/60 hover:shadow-lg hover:shadow-primary/10 md:row-span-2"
            onClick={() => setIsVoiceModalOpen(true)}
          >
            <div className="absolute right-0 top-0 -mr-8 -mt-8 opacity-10 transition-opacity group-hover:opacity-20">
              <Mic className="h-48 w-48" />
            </div>
            <CardHeader className="relative z-10">
              <div className="mb-2 flex items-start justify-between">
                <div className="rounded-lg bg-gradient-to-br from-primary to-primary/80 p-3 text-primary-foreground">
                  <Mic className="h-6 w-6" />
                </div>
                <div className="flex gap-1">
                  <div className="h-2 w-2 animate-pulse rounded-full bg-primary/30" />
                  <div className="h-2 w-2 rounded-full bg-primary/60" />
                </div>
              </div>
              <CardTitle className="text-2xl md:text-3xl">Voice AI</CardTitle>
              <CardDescription className="text-base">
                Ghi âm và tạo giao dịch
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10 space-y-6">
              <div className="space-y-3">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Chỉ cần nói, AI sẽ tự động:
                </p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                    <span>Phân tích chi tiêu của bạn</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                    <span>Phân loại và gắn tag tự động</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                    <span>Lưu ghi nhận nhanh chóng</span>
                  </li>
                </ul>
              </div>
              <Button
                size="lg"
                className="group/btn w-full bg-gradient-to-r from-primary to-primary/90 hover:from-primary hover:to-primary/80"
              >
                <Sparkles className="mr-2 h-4 w-4 transition-transform group-hover/btn:scale-110" />
                Bắt đầu ghi âm
              </Button>
            </CardContent>
          </Card>

          {/* Bill AI Card - Coming Soon */}
          <Card className="relative overflow-hidden border-2 border-dashed opacity-75 transition-opacity hover:opacity-90 md:row-span-2">
            <div className="absolute -right-8 -top-8 opacity-5">
              <Receipt className="h-32 w-32" />
            </div>
            <CardHeader className="relative z-10">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="mb-1 text-xl text-muted-foreground">
                    Bill AI
                  </CardTitle>
                  <CardDescription>Quét hóa đơn tự động</CardDescription>
                </div>
                <div className="rounded bg-muted px-2 py-1 text-xs font-semibold text-muted-foreground">
                  Sắp ra
                </div>
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <p className="mb-4 text-sm text-muted-foreground">
                Chụp ảnh hóa đơn và AI tự động trích xuất thông tin.
              </p>
              <Button variant="secondary" disabled className="w-full">
                Đang phát triển
              </Button>
            </CardContent>
          </Card>
        </div>
      </motion.div>

      <VoiceRecordingModal
        open={isVoiceModalOpen}
        onOpenChange={setIsVoiceModalOpen}
      />
    </motion.div>
  )
}

'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Mic, Receipt, Sparkles, CircleHelp } from 'lucide-react'
import { VoiceRecordingModal } from '@/components/modal/voice-to-text/voice-recording-modal'
import { ScanBillModal } from '@/components/modal/scan-bill/scan-bill-modal'
import { useAIServiceTour } from '@/hooks/useAIServiceTour'
import { useJars } from '@/hooks/useJars'
import { EnumJarType } from '@/lib/api/services/fetchJars'
import { toast } from 'sonner'

export default function TransactionAIPage() {
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false)
  const [isScanBillModalOpen, setIsScanBillModalOpen] = useState(false)
  const { startTour } = useAIServiceTour()
  const { data: jarsData } = useJars()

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

  const handleVoiceAIClick = () => {
    if (!jarsData?.jars) return

    const expenseJars = jarsData.jars.Expense || []
    const incomeJars = jarsData.jars.Income || []

    const hasValidExpenseJar = expenseJars.some((jar) => jar.currentBalance > 0)
    const hasValidIncomeJar = incomeJars.some(
      (jar) => jar.isDefault || jar.currentBalance < jar.targetAmount,
    )

    if (!hasValidExpenseJar) {
      toast.error(
        'Bạn cần có ít nhất một hũ chi tiêu có số dư > 0 để sử dụng tính năng này',
      )
      return
    }

    if (!hasValidIncomeJar) {
      toast.error(
        'Bạn cần có ít nhất một hũ thu nhập chưa đạt mục tiêu để sử dụng tính năng này',
      )
      return
    }

    setIsVoiceModalOpen(true)
  }

  const handleBillAIClick = () => {
    if (!jarsData?.jars) return

    const expenseJars = jarsData.jars.Expense || []
    const hasValidExpenseJar = expenseJars.some((jar) => jar.currentBalance > 0)

    if (!hasValidExpenseJar) {
      toast.error(
        'Bạn cần có ít nhất một hũ chi tiêu có số dư > 0 để sử dụng tính năng này',
      )
      return
    }

    setIsScanBillModalOpen(true)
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
          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-2">
              <h1
                id="ai-page-title"
                className="text-3xl font-bold tracking-tight text-gray-900"
              >
                Quản lý giao dịch thông minh hơn
              </h1>
              <p className="text-gray-500">
                AI sẽ tự động phân tích, phân loại và tổ chức chi tiêu của bạn.
              </p>
            </div>
            <Button
              variant="outline"
              onClick={startTour}
              className="h-10 w-10 p-0 shadow-none md:w-auto md:px-4"
            >
              <span className="hidden md:inline">Hướng dẫn</span>
              <CircleHelp className="h-5 w-5 md:hidden" />
            </Button>
          </div>
        </div>
      </motion.div>

      <motion.div variants={item} className="container mx-auto px-4">
        <div className="grid gap-6 md:grid-cols-2 lg:gap-8">
          {/* Voice AI Card - Featured */}
          <Card
            id="ai-voice-card"
            className="group relative cursor-pointer overflow-hidden border-2 from-card to-card/80 transition-all duration-300 hover:border-primary/60 hover:shadow-lg hover:shadow-primary/10 md:row-span-2"
            onClick={handleVoiceAIClick}
          >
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
              <CardTitle className="text-2xl md:text-3xl">
                Ghi âm và tạo giao dịch
              </CardTitle>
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

          {/* Bill AI Card */}
          <Card
            id="ai-bill-card"
            className="group relative cursor-pointer overflow-hidden border-2 from-card to-card/80 transition-all duration-300 hover:border-primary/60 hover:shadow-lg hover:shadow-primary/10 md:row-span-2"
            onClick={handleBillAIClick}
          >
            <CardHeader className="relative z-10">
              <div className="mb-2 flex items-start justify-between">
                <div className="rounded-lg bg-gradient-to-br from-primary to-primary/80 p-3 text-primary-foreground">
                  <Receipt className="h-6 w-6" />
                </div>
                <div className="flex gap-1">
                  <div className="h-2 w-2 animate-pulse rounded-full bg-primary/30" />
                  <div className="h-2 w-2 rounded-full bg-primary/60" />
                </div>
              </div>
              <CardTitle className="text-2xl md:text-3xl">
                Quét hóa đơn tự động
              </CardTitle>
            </CardHeader>
            <CardContent className="relative z-10 space-y-6">
              <div className="space-y-3">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Tải lên ảnh hóa đơn, AI sẽ:
                </p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                    <span>Trích xuất thông tin chi tiết</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                    <span>Tự động nhập liệu</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                    <span>Tiết kiệm thời gian</span>
                  </li>
                </ul>
              </div>
              <Button
                size="lg"
                className="group/btn w-full bg-gradient-to-r from-primary to-primary/90 hover:from-primary hover:to-primary/80"
              >
                <Sparkles className="mr-2 h-4 w-4 transition-transform group-hover/btn:scale-110" />
                Quét hóa đơn ngay
              </Button>
            </CardContent>
          </Card>
        </div>
      </motion.div>

      <VoiceRecordingModal
        open={isVoiceModalOpen}
        onOpenChange={setIsVoiceModalOpen}
      />
      <ScanBillModal
        open={isScanBillModalOpen}
        onOpenChange={setIsScanBillModalOpen}
      />
    </motion.div>
  )
}

'use client'

import { useMyWallet } from '@/hooks/useWallet'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Mic, Newspaper, RefreshCw, CircleHelp } from 'lucide-react'
import { WalletSummary } from '@/components/wallet/wallet-summary'
import { WalletActions } from '@/components/wallet/wallet-actions'
import { MonthlyStats } from './components/monthly-stats'
import { useEffect, useRef, useState } from 'react'
import { useGetTransactionStats } from '@/hooks/useTransactions'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { VoiceRecordingModal } from '@/components/modal/voice-to-text/voice-recording-modal'
import Link from 'next/link'
import { useSearchParams, useRouter } from 'next/navigation'
import { useWalletTour } from '@/hooks/useWalletTour'

const WalletPage = () => {
  const { data, isLoading, error, refetch, isFetching } = useMyWallet()
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false)
  const { startTour } = useWalletTour()

  const { mutateAsync: getTransactionStats, data: statsData } =
    useGetTransactionStats()
  const [timeRange, setTimeRange] = useState('monthly')

  const searchParams = useSearchParams()
  const router = useRouter()

  useEffect(() => {
    if (searchParams.get('tour') === 'true') {
      startTour()
      router.replace('/services/wallet')
    }
  }, [searchParams, startTour, router])

  useEffect(() => {
    getTransactionStats(timeRange as 'monthly' | 'weekly' | 'daily' | 'yearly')
  }, [timeRange])

  if (isLoading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-pink-500 border-t-transparent"></div>
          <p className="animate-pulse text-gray-500">Đang tải dữ liệu ví...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <Card className="w-full max-w-md border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-600">Đã xảy ra lỗi</CardTitle>
            <CardDescription>
              Không thể tải thông tin ví của bạn.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">{error.message}</p>
            <Button
              variant="outline"
              className="mt-4 w-full border-red-200 text-red-600 hover:bg-red-100"
              onClick={() => window.location.reload()}
            >
              Thử lại
            </Button>
          </CardContent>
        </Card>
      </div>
    )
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
      className="mx-auto min-h-screen w-full space-y-8 bg-pink-50 p-4 md:p-8"
    >
      {/* Header Section */}
      <motion.div variants={item} className="flex items-center justify-between">
        <div className="flex flex-col gap-2">
          <h1
            id="wallet-page-title"
            className="text-3xl font-bold tracking-tight text-gray-900"
          >
            Ví Của Tôi
          </h1>
          <p className="text-gray-500">Quản lý toàn bộ tài chính của bạn</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={startTour}
            className="h-10 w-10 p-0 shadow-none md:w-auto md:px-4"
          >
            <span className="hidden md:inline">Hướng dẫn</span>
            <CircleHelp className="h-5 w-5 md:hidden" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => {
              refetch()
              getTransactionStats(
                timeRange as 'monthly' | 'weekly' | 'daily' | 'yearly',
              )
            }}
            disabled={isFetching || isLoading}
            className="shadow-none"
          >
            <RefreshCw
              className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`}
            />
          </Button>
        </div>
      </motion.div>

      {/* Summary Cards */}
      <WalletSummary
        totalBalance={data?.walletData.totalBalance || 0}
        allocatedBalance={data?.walletData.allocatedBalance || 0}
        availableBalance={data?.walletData.availableBalance || 0}
        currency={'₫'}
      />

      {/* Stats Section */}
      <div
        id="wallet-transaction-stats"
        className="flex flex-col justify-between gap-4 md:flex-row md:items-center"
      >
        <div className="flex items-center gap-4">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Thống kê
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[180px] bg-white shadow-none">
              <SelectValue placeholder="Chọn thời gian" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">Hôm nay</SelectItem>
              <SelectItem value="weekly">Trong Tuần</SelectItem>
              <SelectItem value="monthly">Trong Tháng</SelectItem>
              <SelectItem value="yearly">Trong Năm</SelectItem>
            </SelectContent>
          </Select>
          <Link href="/services/transaction-history">
            <Button variant="outline" className="shadow-none">
              Xem chi tiết
            </Button>
          </Link>
        </div>
      </div>
      <div id="wallet-monthly-stats">
        <MonthlyStats stats={statsData?.data} />
      </div>

      <VoiceRecordingModal
        open={isVoiceModalOpen}
        onOpenChange={setIsVoiceModalOpen}
      />
    </motion.div>
  )
}

export default WalletPage

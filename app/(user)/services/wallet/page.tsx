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
import { RefreshCw } from 'lucide-react'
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
import { driver } from 'driver.js'
import 'driver.js/dist/driver.css'
import { useSearchParams, useRouter } from 'next/navigation'

const WalletPage = () => {
  const { data, isLoading, error, refetch, isFetching } = useMyWallet()
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false)
  const searchParams = useSearchParams()
  const router = useRouter()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const driverRef = useRef<any>(null)

  useEffect(() => {
    if (isLoading) return

    const isTour = searchParams.get('tour')
    if (isTour === 'true') {
      const driverObj = driver({
        showProgress: true,
        animate: true,
        nextBtnText: 'Tiếp theo',
        prevBtnText: 'Quay lại',
        doneBtnText: 'Hoàn thành',
        allowClose: false,
        steps: [
          {
            element: '#wallet-summary',
            popover: {
              title: 'Tổng quan ví',
              description:
                'Tại đây bạn có thể xem tổng số dư, số tiền đã phân bổ vào các hũ và số tiền thực tế có thể sử dụng.',
              side: 'bottom',
              align: 'start',
            },
          },
          {
            element: '#wallet-actions',
            disableActiveInteraction: true,
            popover: {
              title: 'Thao tác nhanh',
              description:
                'Các nút chức năng giúp bạn nạp tiền, rút tiền và đồng bộ dữ liệu ví một cách nhanh chóng.',
              side: 'bottom',
              align: 'start',
            },
          },
          {
            element: '#btn-deposit',
            popover: {
              title: 'Nạp tiền vào ví',
              description:
                'Để bắt đầu quản lý tài chính, bạn cần nạp tiền vào ví tổng. Hãy nhấn vào đây để nạp tiền.',
              side: 'bottom',
              align: 'start',
              onNextClick: () => {
                const btn = document.getElementById('btn-deposit')
                if (btn) btn.click()
              },
            },
            onHighlightStarted: () => {
              const btn = document.getElementById('btn-deposit')
              if (btn) {
                btn.addEventListener(
                  'click',
                  () => {
                    setTimeout(() => {
                      driverObj.moveNext()
                    }, 300)
                  },
                  { once: true },
                )
              }
            },
          },
          {
            element: '#deposit-amount',
            popover: {
              title: 'Nhập số tiền',
              description: 'Nhập số tiền bạn muốn nạp vào ví tại đây.',
              side: 'right',
              align: 'start',
              onPrevClick: () => {
                const closeBtn = document.getElementById('deposit-cancel')
                if (closeBtn) closeBtn.click()
                driverObj.movePrevious()
              },
            },
          },
          {
            element: '#deposit-description',
            popover: {
              title: 'Mô tả giao dịch',
              description: 'Nhập nội dung cho giao dịch nạp tiền này.',
              side: 'right',
              align: 'start',
            },
          },
          {
            element: '#deposit-submit',
            popover: {
              title: 'Xác nhận nạp tiền',
              description:
                'Sau khi điền đầy đủ thông tin, nhấn nút này để hoàn tất nạp tiền.',
              side: 'top',
              align: 'start',
            },
          },
          {
            element: '#wallet-total-balance',
            popover: {
              title: 'Số dư ví tổng',
              description:
                'Sau khi nạp tiền thành công, số tiền sẽ được hiển thị tại đây. Đây là tổng số tiền bạn đang có trong ví.',
              side: 'bottom',
              align: 'start',
            },
          },
        ],
        onDestroyStarted: () => {
          router.replace('/services/wallet')
          driverObj.destroy()
        },
      })

      driverRef.current = driverObj
      driverObj.drive()
    }
  }, [searchParams, router, isLoading])

  const { mutateAsync: getTransactionStats, data: statsData } =
    useGetTransactionStats()
  const [timeRange, setTimeRange] = useState('monthly')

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
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Ví Của Tôi
          </h1>
          <p className="text-gray-500">Quản lý toàn bộ tài chính của bạn</p>
        </div>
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
      </motion.div>

      {/* Summary Cards */}
      <WalletSummary
        totalBalance={data?.walletData.totalBalance || 0}
        allocatedBalance={data?.walletData.allocatedBalance || 0}
        availableBalance={data?.walletData.availableBalance || 0}
        currency={'₫'}
      />

      {/* Action Buttons */}
      <WalletActions
        onDepositSuccess={() => {
          if (driverRef.current && driverRef.current.isActive()) {
            driverRef.current.moveNext()
          }
        }}
      />

      {/* Stats Section */}
      <div
        id="wallet-stats-header"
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

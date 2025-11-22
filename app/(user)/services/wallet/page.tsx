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
import { MoreHorizontal } from 'lucide-react'
import { WalletSummary } from './_components/wallet-summary'
import { WalletActions } from './_components/wallet-actions'
import { MonthlyStats } from './_components/monthly-stats'
import { JarSection } from './_components/jar-section'
import { Jar } from '@/lib/api/services/fetchJars'

const WalletPage = () => {
  const { data, isLoading, error } = useMyWallet()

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

  // Logic to split jars (simulated for now, as API structure is flat)
  // In a real app, we'd filter by type. Here we just split them for demo purposes or show all in "Chi Tiêu"
  // Let's assume all current jars are "Expense" jars for now based on the image "Chi Tiêu" section.
  // If we had "Income" jars, we'd filter them here.
  const expenseJars = data?.moneyJars || []
  const incomeJars: Jar[] = [] // Placeholder if we had income jars

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="mx-auto min-h-screen w-full space-y-8 p-4 md:p-8"
    >
      {/* Header Section */}
      <motion.div variants={item} className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Ví Của Tôi
          </h1>
          <p className="text-gray-500">Quản lý toàn bộ tài chính của bạn</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="icon"
            className="rounded-lg border-none bg-pink-500 text-white hover:bg-pink-600"
          >
            <MoreHorizontal className="h-5 w-5" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="rounded-lg border-none bg-purple-500 text-white hover:bg-purple-600"
          >
            <MoreHorizontal className="h-5 w-5" />
          </Button>
        </div>
      </motion.div>

      {/* Summary Cards */}
      <WalletSummary
        totalBalance={data?.walletData.totalBalance || 0}
        allocatedBalance={data?.walletData.allocatedBalance || 0}
        availableBalance={data?.walletData.availableBalance || 0}
        currency={data?.walletData.currency || 'VND'}
      />

      {/* Action Buttons */}
      <WalletActions />

      {/* Monthly Stats */}
      <MonthlyStats />

      {/* Income Jars Section (Placeholder/Demo) */}
      <JarSection
        title="Thu Nhập"
        subtitle="Hũ thu nhập của bạn"
        jars={incomeJars} // Currently empty
        showAddButton={false}
      />
      {/* If no income jars, maybe show a placeholder or just hide it?
           For now, let's show the Expense Jars as the main list
       */}

      {/* Expense Jars Section */}
      <JarSection
        title="Chi Tiêu"
        subtitle="Các hũ chi tiêu của bạn"
        jars={expenseJars}
        showAddButton={true}
      />
    </motion.div>
  )
}

export default WalletPage

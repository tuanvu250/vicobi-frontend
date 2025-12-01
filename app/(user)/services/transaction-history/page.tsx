'use client'
import {
  useWalletTransactionSearch,
  useGetTransactionStats,
  useAllJarsTransactionSearch,
} from '@/hooks/useTransactions'
import { motion } from 'framer-motion'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { TransactionHistoryToolbar } from '@/components/transactions/transaction-history-toolbar'
import { JarTransactionTable } from '@/components/jars/jar-transaction-table'
import { useEffect, useState } from 'react'
import { startOfMonth, endOfMonth } from 'date-fns'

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

export default function TransactionHistoryPage() {
  const [source, setSource] = useState<'wallet' | 'jars'>('wallet')

  const walletData = useWalletTransactionSearch()
  const jarsData = useAllJarsTransactionSearch()

  const currentData = source === 'wallet' ? walletData : jarsData

  const {
    // State
    page,
    searchQuery,
    fromDate,
    toDate,
    minAmount,
    maxAmount,

    // Setters
    setPage,
    setSearchQuery,
    setFromDate,
    setToDate,
    setMinAmount,
    setMaxAmount,

    // Data
    transactions,
    refetch,
    pagination,
    isLoading,
    isFetching,
    error,
  } = currentData

  const { mutate: getStats, data: statsData } = useGetTransactionStats()

  useEffect(() => {
    const now = new Date()
    setFromDate(startOfMonth(now))
    setToDate(endOfMonth(now))
    getStats('monthly') // Default to monthly stats to get min/max for the initial view
  }, [setFromDate, setToDate, getStats])

  if (error) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <Card className="w-full max-w-md border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-600">Đã xảy ra lỗi</CardTitle>
            <CardDescription>Không thể tải lịch sử giao dịch.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">
              {error?.message || 'Vui lòng thử lại sau'}
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="mx-auto min-h-screen w-full space-y-8 bg-pink-50 p-4 md:p-8"
    >
      <motion.div variants={item} className="flex items-center justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Lịch sử giao dịch
          </h1>
          <p className="text-gray-500">
            Xem và quản lý tất cả các giao dịch của bạn
          </p>
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={() => refetch()}
          disabled={isFetching || isLoading}
          className="shadow-none"
        >
          <RefreshCw
            className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`}
          />
        </Button>
      </motion.div>

      {/* Toolbar */}
      <motion.div variants={item}>
        <TransactionHistoryToolbar
          searchQuery={searchQuery}
          onSearch={setSearchQuery}
          fromDate={fromDate}
          toDate={toDate}
          onFromDateChange={setFromDate}
          onToDateChange={setToDate}
          minAmount={minAmount}
          maxAmount={maxAmount}
          onMinAmountChange={setMinAmount}
          onMaxAmountChange={setMaxAmount}
          statsMin={statsData?.data?.smallestTransaction || 0}
          statsMax={statsData?.data?.largestTransaction || 10000000}
          source={source}
          onSourceChange={setSource}
        />
      </motion.div>

      {/* Transaction Table */}
      <motion.div variants={item}>
        <JarTransactionTable
          transactions={transactions}
          page={page}
          totalPages={pagination?.totalPages || 1}
          onPageChange={setPage}
          isLoading={isLoading || isFetching}
        />
      </motion.div>
    </motion.div>
  )
}

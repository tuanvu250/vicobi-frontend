'use client'

import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import {
  ArrowUp,
  ArrowDown,
  Activity,
  BarChart3,
  Maximize2,
  Minimize2,
} from 'lucide-react'

interface MonthlyStatsProps {
  stats?: {
    transactionCount: number
    totalIncome: number
    totalExpense: number
    averageTransaction: number
    largestTransaction: number
    smallestTransaction: number
  }
}

export const MonthlyStats = ({ stats }: MonthlyStatsProps) => {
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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount)
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
    >
      {/* Income This Month */}
      <motion.div variants={item}>
        <Card className="h-full rounded-2xl border-none bg-white shadow-none">
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm text-gray-500">Thu Nhập</p>
              <h3 className="mt-1 text-2xl font-bold text-green-600">
                {formatCurrency(stats?.totalIncome || 0)}
              </h3>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 text-green-600">
              <ArrowUp className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Expense This Month */}
      <motion.div variants={item}>
        <Card className="h-full rounded-2xl border-none bg-white shadow-none">
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm text-gray-500">Chi Tiêu</p>
              <h3 className="mt-1 text-2xl font-bold text-red-600">
                {formatCurrency(stats?.totalExpense || 0)}
              </h3>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100 text-red-600">
              <ArrowDown className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Transaction Count */}
      <motion.div variants={item}>
        <Card className="h-full rounded-2xl border-none bg-white shadow-none">
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm text-gray-500">Số Giao Dịch</p>
              <h3 className="mt-1 text-2xl font-bold text-blue-600">
                {stats?.transactionCount || 0}
              </h3>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
              <Activity className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Average Transaction */}
      <motion.div variants={item}>
        <Card className="h-full rounded-2xl border-none bg-white shadow-none">
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm text-gray-500">Trung Bình</p>
              <h3 className="mt-1 text-2xl font-bold text-purple-600">
                {formatCurrency(stats?.averageTransaction || 0)}
              </h3>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 text-purple-600">
              <BarChart3 className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Largest Transaction */}
      <motion.div variants={item}>
        <Card className="h-full rounded-2xl border-none bg-white shadow-none">
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm text-gray-500">Giao Dịch Lớn Nhất</p>
              <h3 className="mt-1 text-2xl font-bold text-orange-600">
                {formatCurrency(stats?.largestTransaction || 0)}
              </h3>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 text-orange-600">
              <Maximize2 className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Smallest Transaction */}
      <motion.div variants={item}>
        <Card className="h-full rounded-2xl border-none bg-white shadow-none">
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm text-gray-500">Giao Dịch Nhỏ Nhất</p>
              <h3 className="mt-1 text-2xl font-bold text-gray-600">
                {formatCurrency(stats?.smallestTransaction || 0)}
              </h3>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-gray-600">
              <Minimize2 className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}

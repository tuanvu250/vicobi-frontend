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
import { Plus } from 'lucide-react'
import { JarCard } from '../wallet/components/jar-card'
import { Jar } from '@/lib/api/services/fetchJars'

export default function JarPage() {
  const { data, isLoading, error } = useMyWallet()

  if (isLoading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-pink-500 border-t-transparent"></div>
          <p className="animate-pulse text-gray-500">Đang tải dữ liệu hũ...</p>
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
              Không thể tải thông tin hũ của bạn.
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

  // Split jars
  const expenseJars = data?.moneyJars || []
  const incomeJars: Jar[] = [
    {
      name: 'Máy bay',
      allocatedAmount: 1000000,
      targetAmount: 2000000,
      progressPercent: 50,
      createdAt: new Date(),
      updatedAt: new Date(),
      id: 'abcd',
      jarType: 1,
      purpose: 1,
      icon: 'icon',
      color: 'color',
      currentBalance: 1000000,
      duration: 1,
      startDate: new Date(),
      endDate: new Date(),
      isOverBudget: false,
      overBudgetNotifiedAt: new Date(),
      isDefault: false,
      autoReturnUnused: false,
      expiryNotifiedAt: new Date(),
      status: 1,
      walletId: 'abcd',
    },
    {
      name: 'Máy bay2',
      allocatedAmount: 1000000,
      targetAmount: 2000000,
      progressPercent: 50,
      createdAt: new Date(),
      updatedAt: new Date(),
      id: 'abcd',
      jarType: 1,
      purpose: 1,
      icon: 'icon',
      color: 'color',
      currentBalance: 1000000,
      duration: 1,
      startDate: new Date(),
      endDate: new Date(),
      isOverBudget: false,
      overBudgetNotifiedAt: new Date(),
      isDefault: false,
      autoReturnUnused: false,
      expiryNotifiedAt: new Date(),
      status: 1,
      walletId: 'abcd',
    },
    {
      name: 'Máy bay3',
      allocatedAmount: 1000000,
      targetAmount: 2000000,
      progressPercent: 50,
      createdAt: new Date(),
      updatedAt: new Date(),
      id: 'abcd',
      jarType: 1,
      purpose: 1,
      icon: 'icon',
      color: 'color',
      currentBalance: 1000000,
      duration: 1,
      startDate: new Date(),
      endDate: new Date(),
      isOverBudget: false,
      overBudgetNotifiedAt: new Date(),
      isDefault: false,
      autoReturnUnused: false,
      expiryNotifiedAt: new Date(),
      status: 1,
      walletId: 'abcd',
    },
  ]

  // Helper to get grid class
  const getGridClass = (count: number) => {
    if (count === 1) return 'grid-cols-1'
    if (count === 2) return 'grid-cols-1 md:grid-cols-2'
    return 'grid-cols-1 md:grid-cols-3'
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="mx-auto min-h-screen w-full space-y-8 bg-pink-50 p-4 md:p-8"
    >
      <motion.div variants={item} className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Quản Lý Hũ
          </h1>
          <p className="text-gray-500">
            Theo dõi và quản lý các hũ chi tiêu của bạn
          </p>
        </div>
        <Button className="bg-pink-500 text-white hover:bg-pink-600">
          <Plus className="mr-2 h-4 w-4" /> Thêm Hũ
        </Button>
      </motion.div>

      {/* Income Jars Section */}
      <motion.div variants={item} className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Thu Nhập</h2>
            <p className="text-sm text-gray-500">Hũ thu nhập của bạn</p>
          </div>
        </div>
        <div className={`grid gap-4 ${getGridClass(incomeJars.length)}`}>
          {incomeJars.map((jar, index) => (
            <JarCard key={jar.id || `income-${index}`} jar={jar} />
          ))}
        </div>
      </motion.div>

      {/* Expense Jars Section */}
      <motion.div variants={item} className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Chi Tiêu</h2>
            <p className="text-sm text-gray-500">Các hũ chi tiêu của bạn</p>
          </div>
        </div>
        <div className={`grid gap-4 ${getGridClass(expenseJars.length)}`}>
          {expenseJars.map((jar, index) => (
            <JarCard key={jar.id || `expense-${index}`} jar={jar} />
          ))}
        </div>
      </motion.div>
    </motion.div>
  )
}

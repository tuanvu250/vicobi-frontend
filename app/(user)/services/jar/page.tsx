'use client'

import { useJars } from '@/hooks/useJars'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Plus, RefreshCw, CircleHelp } from 'lucide-react'
import { JarCard } from '@/components/jars/jar-card'
import { CreateJarModal } from '@/components/modal/jar/create-jar-modal'
import { useSearchParams } from 'next/navigation'
import JarDetailsClient from './jar-details-client'
import { Suspense } from 'react'
import { useJarListTour } from '@/hooks/useJarListTour'

function JarPageContent() {
  const searchParams = useSearchParams()
  const id = searchParams.get('id')
  const { startTour } = useJarListTour()

  const { data, isLoading, error, refetch, isFetching } = useJars()

  if (id) {
    return <JarDetailsClient jarId={id} />
  }

  if (isLoading || isFetching) {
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

  const Income = data?.jars?.Income || []
  const Expense = data?.jars?.Expense || []

  const allJars = [...Expense, ...Income]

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
      {/* Header */}
      <motion.div
        variants={item}
        className="flex items-center justify-between gap-8 md:gap-4"
      >
        <div className="flex flex-col gap-2" id="jar-list-header">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Quản Lý Hũ
          </h1>
          <p className="text-gray-500">
            Theo dõi và quản lý các hũ chi tiêu của bạn
          </p>
        </div>
        <div className="flex flex-col gap-2 md:flex-row">
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={startTour}
              className="h-9 w-9 p-0 shadow-none md:w-auto md:px-4"
            >
              <span className="hidden md:inline">Hướng dẫn</span>
              <CircleHelp className="h-5 w-5 md:hidden" />
            </Button>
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
          </div>
          <CreateJarModal existingJars={allJars} onSuccess={() => refetch()}>
            <Button
              id="jar-list-add-btn"
              className="bg-pink-500 p-2 text-white shadow-none hover:bg-pink-600"
            >
              <Plus className="hidden h-4 w-4 md:inline" /> Thêm Hũ
            </Button>
          </CreateJarModal>
        </div>
      </motion.div>

      {/* Income Jars Section */}
      <motion.div variants={item} className="space-y-4" id="jar-list-income">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Thu Nhập</h2>
            <p className="text-sm text-gray-500">Hũ thu nhập của bạn</p>
          </div>
        </div>
        <div className={`grid gap-4 ${getGridClass(Income.length)}`}>
          {Income.map((jar, index) => (
            <JarCard key={jar.id || `income-${index}`} jar={jar} />
          ))}
        </div>
      </motion.div>

      {/* Expense Jars Section */}
      <motion.div variants={item} className="space-y-4" id="jar-list-expense">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Chi Tiêu</h2>
            <p className="text-sm text-gray-500">Các hũ chi tiêu của bạn</p>
          </div>
        </div>
        {Expense.length === 0 ? (
          <div className="flex items-center justify-center">
            <p className="text-gray-500">Chưa có hũ chi tiêu</p>
          </div>
        ) : (
          <div className={`grid gap-4 ${getGridClass(Expense.length)}`}>
            {Expense.map((jar, index) => (
              <JarCard
                key={jar.id || `expense-${index}`}
                jar={jar}
                onSuccess={() => refetch()}
              />
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}

export default function JarPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-pink-500 border-t-transparent"></div>
            <p className="animate-pulse text-gray-500">
              Đang tải dữ liệu hũ...
            </p>
          </div>
        </div>
      }
    >
      <JarPageContent />
    </Suspense>
  )
}

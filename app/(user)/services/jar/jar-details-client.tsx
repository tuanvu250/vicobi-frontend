'use client'

import { useRouter } from 'next/navigation'
import { useGetJarById, useDeleteJar } from '@/hooks/useJars'
import { useJarTransactionSearch } from '@/hooks/useTransactions'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  ArrowLeft,
  Clock,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Edit,
  Trash,
  Bell,
  CircleHelp,
} from 'lucide-react'

import Link from 'next/link'
import Image from 'next/image'
import { JarSummary } from '@/components/jars/jar-summary'
import { ActionJarModal } from '@/components/modal/jar/action-jar-modal'
import { JarToolbar } from '@/components/jars/jar-toolbar'
import { JarTransactionTable } from '@/components/jars/jar-transaction-table'
import { hexToRgba } from '@/lib/utils/color-utils'
import { toast } from 'sonner'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ExtendJarModal } from '@/components/modal/jar/extend-jar-modal'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { useState } from 'react'
import { EditJarModal } from '@/components/modal/jar/edit-jar-modal'
import { BudgetThresholdsModal } from '@/components/modal/jar/budget-thresholds-modal'
import { useJarTour } from '@/hooks/useJarTour'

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

interface JarDetailsClientProps {
  jarId: string
}

export default function JarDetailsClient({ jarId }: JarDetailsClientProps) {
  const router = useRouter()
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const { startTour } = useJarTour()

  const { mutate: deleteJar, isPending: isDeleting } = useDeleteJar()
  const {
    data: jarData,
    isLoading: isJarLoading,
    error: jarError,
    refetch,
    isFetching: isJarFetching,
  } = useGetJarById(jarId)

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
    pagination,
    isLoading: isTransactionsLoading,
    isFetching: isTransactionsFetching,
    refetch: refetchTransactions,
  } = useJarTransactionSearch(jarId)

  const filteredTransactions = transactions

  if (isJarLoading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-pink-500 border-t-transparent"></div>
          <p className="animate-pulse text-gray-500">
            Đang tải thông tin hũ...
          </p>
        </div>
      </div>
    )
  }

  if (jarError || !jarData?.jar) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <Card className="w-full max-w-md border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-600">Đã xảy ra lỗi</CardTitle>
            <CardDescription>Không thể tải thông tin hũ.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">
              {jarError?.message || 'Không tìm thấy hũ'}
            </p>
            <Link href="/services/jar">
              <Button
                variant="outline"
                className="mt-4 w-full border-red-200 text-red-600 hover:bg-red-100"
              >
                <ArrowLeft className="mr-2 h-4 w-4" /> Quay lại
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  const jar = jarData.jar

  const checkExpired =
    jar.endDate &&
    jar.expiryNotifiedAt &&
    new Date() >= new Date(jar.endDate) &&
    new Date() <= new Date(jar.expiryNotifiedAt) &&
    !jar.isDefault

  const handleDeleteJar = () => {
    deleteJar(jarId, {
      onSuccess: () => {
        toast.success('Xóa hũ thành công')
        router.push('/services/jar')
      },
      onError: () => {
        toast.error('Xóa hũ thất bại')
      },
    })
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="mx-auto min-h-screen w-full space-y-8 p-4 md:p-8"
      style={{ backgroundColor: hexToRgba(jar.color || '#ec4899', 0.05) }}
    >
      {/* Header Section */}
      <motion.div
        variants={item}
        className="flex items-center justify-between py-2"
      >
        <div className="flex items-center gap-4">
          <Link href="/services/jar">
            <Button variant="ghost" size="icon" className="hover:bg-black/5">
              <ArrowLeft className="h-6 w-6 text-gray-700" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-3" id="jar-header">
              <div className="relative h-10 w-10 rounded-full bg-white/20 p-2">
                {jar.icon || !jar.isDefault ? (
                  <Image
                    src={
                      jar.icon ||
                      'https://cdn.emoji.yajihum.dev/travel-and-place/32.png'
                    }
                    alt={jar.name}
                    fill
                    className="object-contain p-1"
                    unoptimized
                  />
                ) : (
                  <div className="h-full w-full rounded-full bg-pink-500" />
                )}
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                {jar.name}
              </h1>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={startTour}
            className="h-10 w-10 p-0 shadow-none md:w-auto md:px-4"
            style={{
              backgroundColor: 'transparent',
              borderColor: jar.color || '#ec4899',
              color: jar.color || '#ec4899',
            }}
          >
            <span className="hidden md:inline">Hướng dẫn</span>
            <CircleHelp className="h-5 w-5 md:hidden" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="rounded-lg border-none text-white shadow-none hover:opacity-90"
            style={{ backgroundColor: jar.color || '#ec4899' }}
            onClick={() => {
              refetch()
              refetchTransactions()
            }}
            disabled={
              isJarLoading ||
              isTransactionsLoading ||
              isTransactionsFetching ||
              isJarFetching
            }
          >
            <RefreshCw
              className={`h-5 w-5 ${
                isJarLoading ||
                isTransactionsLoading ||
                isTransactionsFetching ||
                isJarFetching
                  ? 'animate-spin'
                  : ''
              }`}
            />
          </Button>
          {!jar.isDefault && (
            <div className="flex gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    className="rounded-lg border-none text-white shadow-none hover:opacity-90"
                    style={{ backgroundColor: jar.color || '#ec4899' }}
                  >
                    <MoreHorizontal className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="shadow-none">
                  <>
                    <DropdownMenuItem
                      onClick={() => setShowEditModal(true)}
                      disabled={checkExpired || false}
                    >
                      <Edit className="mr-2 h-4 w-4" />
                      Chỉnh sửa
                    </DropdownMenuItem>
                    {!jar.isDefault && (
                      <DropdownMenuItem
                        className="text-red-600 focus:text-red-600"
                        onClick={() => setShowDeleteDialog(true)}
                        disabled={isDeleting}
                      >
                        <Trash className="mr-2 h-4 w-4" />
                        Xóa
                      </DropdownMenuItem>
                    )}
                  </>
                </DropdownMenuContent>
              </DropdownMenu>

              <ConfirmDialog
                open={showDeleteDialog}
                onOpenChange={setShowDeleteDialog}
                title="Bạn có chắc chắn muốn xóa hũ này?"
                description="Hành động này không thể hoàn tác. Hũ và tất cả giao dịch liên quan sẽ bị xóa vĩnh viễn."
                onConfirm={handleDeleteJar}
                confirmText="Xóa"
                cancelText="Hủy"
                variant="destructive"
                isLoading={isDeleting}
              />

              <EditJarModal
                jar={jar}
                color={jar.color}
                open={showEditModal}
                onOpenChange={setShowEditModal}
              />
            </div>
          )}
        </div>
      </motion.div>

      {/* Summary Cards */}
      <div id="jar-summary">
        <JarSummary jar={jar} />
      </div>

      {/* Actions */}
      {!jar.isDefault && (
        <motion.div variants={item} className="space-y-2">
          <div className="flex justify-between text-sm font-medium text-gray-700">
            <span>Tiến độ</span>
            <span>{jar.progressPercent}%</span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-black/5">
            <div
              className="h-full transition-all duration-500 ease-in-out"
              style={{
                width: `${Math.min(jar.progressPercent, 100)}%`,
                backgroundColor: jar.color || '#ec4899',
              }}
            />
          </div>
        </motion.div>
      )}

      {/* Actions */}
      <motion.div
        variants={item}
        className="grid grid-cols-2 gap-2 md:flex"
        id="jar-actions"
      >
        <ActionJarModal
          mode="deposit"
          jarId={jarId}
          color={jar.color}
          isSuccess={() => {
            refetch()
            refetchTransactions()
          }}
        >
          <Button
            size="lg"
            className="w-full rounded-2xl text-white shadow-none hover:opacity-90"
            style={{ backgroundColor: jar.color || '#ec4899' }}
            disabled={checkExpired || false}
          >
            <Plus className="mr-2 h-5 w-5" /> Nạp Tiền
          </Button>
        </ActionJarModal>

        <ActionJarModal
          mode="withdraw"
          jarId={jarId}
          color={jar.color}
          isSuccess={() => {
            refetch()
            refetchTransactions()
          }}
        >
          <Button
            size="lg"
            className="w-full rounded-2xl text-white shadow-none hover:opacity-90"
            style={{ backgroundColor: jar.color || '#ec4899' }}
          >
            <Plus className="mr-2 h-5 w-5" /> Rút Tiền
          </Button>
        </ActionJarModal>

        <ActionJarModal
          mode="sync"
          jarId={jarId}
          color={jar.color}
          isSuccess={() => {
            refetch()
            refetchTransactions()
          }}
        >
          <Button
            size="lg"
            className="w-full rounded-2xl text-white shadow-none hover:opacity-90"
            style={{ backgroundColor: jar.color || '#ec4899' }}
            disabled={jar.isDefault || checkExpired || false}
          >
            <RefreshCw className="mr-2 h-5 w-5" /> Đồng Bộ
          </Button>
        </ActionJarModal>
        {!jar.isDefault && (
          <BudgetThresholdsModal jar={jar}>
            <Button
              size="lg"
              className="w-full rounded-2xl text-white shadow-none hover:opacity-90"
              style={{ backgroundColor: jar.color || '#ec4899' }}
            >
              <Bell className="mr-2 h-5 w-5" /> Ngưỡng Cảnh Báo
            </Button>
          </BudgetThresholdsModal>
        )}
        {checkExpired && (
          <ExtendJarModal jar={jar} color={jar.color}>
            <Button
              size="lg"
              className="w-full rounded-2xl text-white shadow-none hover:opacity-90"
              style={{ backgroundColor: jar.color || '#ec4899' }}
            >
              <Clock className="mr-2 h-5 w-5" /> Gia hạn Hũ
            </Button>
          </ExtendJarModal>
        )}
      </motion.div>

      {/* Toolbar */}
      <motion.div variants={item} id="jar-toolbar">
        <JarToolbar
          jar={jar}
          searchQuery={searchQuery}
          onSearch={setSearchQuery}
          color={jar.color}
          fromDate={fromDate}
          toDate={toDate}
          minAmount={minAmount}
          maxAmount={maxAmount}
          onFromDateChange={setFromDate}
          onToDateChange={setToDate}
          onMinAmountChange={setMinAmount}
          onMaxAmountChange={setMaxAmount}
          checkExpired={checkExpired || false}
          onTransactionCreated={() => {
            refetch()
            refetchTransactions()
          }}
        />
      </motion.div>

      {/* Transaction Table */}
      <motion.div variants={item} id="jar-transaction-table">
        <JarTransactionTable
          transactions={filteredTransactions}
          page={page}
          totalPages={pagination?.totalPages || 1}
          onPageChange={setPage}
          isLoading={isTransactionsLoading || isTransactionsFetching}
          color={jar.color}
        />
      </motion.div>
    </motion.div>
  )
}

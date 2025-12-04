'use client'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  EnumJarTransactionType,
  EnumWalletTransactionType,
  JarTransaction,
  WalletTransaction,
} from '@/lib/api/services/fetchTransaction'
import { vi } from 'date-fns/locale'
import { formatInTimeZone } from 'date-fns-tz'
import {
  ArrowDownLeft,
  ArrowUpRight,
  CircleQuestionMark,
  RefreshCw,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { format } from 'date-fns'
import { hexToRgba } from '@/lib/utils/color-utils'

interface JarTransactionTableProps {
  transactions: (JarTransaction | WalletTransaction)[]
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  isLoading: boolean
  color?: string
}

export const JarTransactionTable = ({
  transactions,
  page,
  totalPages,
  onPageChange,
  isLoading,
  color,
}: JarTransactionTableProps) => {
  const getJarTransactionIcon = (type: EnumJarTransactionType) => {
    switch (type) {
      case EnumJarTransactionType.Income:
      case EnumJarTransactionType.Deposit:
        return <ArrowDownLeft className="h-4 w-4 text-green-500" />
      case EnumJarTransactionType.Withdraw:
      case EnumJarTransactionType.Expense:
        return <ArrowUpRight className="h-4 w-4 text-red-500" />
      case EnumJarTransactionType.Reconcile:
        return <RefreshCw className="h-4 w-4 text-blue-500" />
      default:
        return <CircleQuestionMark className="h-4 w-4 text-gray-500" />
    }
  }

  const getWalletTransactionIcon = (type: EnumWalletTransactionType) => {
    switch (type) {
      case EnumWalletTransactionType.Deposit:
      case EnumWalletTransactionType.Added:
      case EnumWalletTransactionType.Refund:
      case EnumWalletTransactionType.ReturnFromJar:
        return <ArrowDownLeft className="h-4 w-4 text-green-500" />
      case EnumWalletTransactionType.Withdraw:
      case EnumWalletTransactionType.Deduct:
      case EnumWalletTransactionType.AllocateToJar:
        return <ArrowUpRight className="h-4 w-4 text-red-500" />
      case EnumWalletTransactionType.Reconcile:
      case EnumWalletTransactionType.ReconcileJar:
        return <RefreshCw className="h-4 w-4 text-blue-500" />
      default:
        return <RefreshCw className="h-4 w-4 text-gray-500" />
    }
  }

  const getJarTransactionColor = (type: EnumJarTransactionType) => {
    switch (type) {
      case EnumJarTransactionType.Income:
      case EnumJarTransactionType.Deposit:
        return 'text-green-600'
      case EnumJarTransactionType.Expense:
      case EnumJarTransactionType.Withdraw:
        return 'text-red-600'
      case EnumJarTransactionType.Reconcile:
        return 'text-blue-600'
      default:
        return 'text-gray-600'
    }
  }

  const getWalletTransactionColor = (type: EnumWalletTransactionType) => {
    switch (type) {
      case EnumWalletTransactionType.Deposit:
      case EnumWalletTransactionType.Added:
      case EnumWalletTransactionType.Refund:
      case EnumWalletTransactionType.ReturnFromJar:
        return 'text-green-600'
      case EnumWalletTransactionType.Withdraw:
      case EnumWalletTransactionType.Deduct:
      case EnumWalletTransactionType.AllocateToJar:
        return 'text-red-600'
      case EnumWalletTransactionType.Reconcile:
      case EnumWalletTransactionType.ReconcileJar:
        return 'text-blue-600'
      default:
        return 'text-gray-600'
    }
  }

  const formatJarAmount = (amount: number, type: EnumJarTransactionType) => {
    const isPositive =
      type === EnumJarTransactionType.Income ||
      type === EnumJarTransactionType.Deposit

    const isNeutral =
      type === EnumJarTransactionType.Reconcile ||
      type === EnumJarTransactionType.Unknown

    if (isNeutral) {
      return `₫${Math.abs(amount).toLocaleString()}`
    }

    const prefix = isPositive ? '+' : '-'
    return `${prefix}₫${Math.abs(amount).toLocaleString()}`
  }

  const formatWalletAmount = (
    amount: number,
    type: EnumWalletTransactionType,
  ) => {
    const isPositive =
      type === EnumWalletTransactionType.Deposit ||
      type === EnumWalletTransactionType.Added ||
      type === EnumWalletTransactionType.Refund ||
      type === EnumWalletTransactionType.ReturnFromJar

    const isNeutral =
      type === EnumWalletTransactionType.Reconcile ||
      type === EnumWalletTransactionType.ReconcileJar ||
      type === EnumWalletTransactionType.Unknown

    if (isNeutral) {
      return `₫${Math.abs(amount).toLocaleString()}`
    }

    const prefix = isPositive ? '+' : '-'
    return `${prefix}₫${Math.abs(amount).toLocaleString()}`
  }

  const PaginationControls = () => {
    if (totalPages <= 1) return null

    return (
      <div className="flex items-center justify-end space-x-2 py-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page - 1)}
          className="shadow-none"
          disabled={page <= 1 || isLoading}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div className="text-sm font-medium">
          Trang {page} / {totalPages}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page + 1)}
          className="shadow-none"
          disabled={page >= totalPages || isLoading}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="hidden rounded-md border bg-white md:block">
        <Table
          className="custom-table"
          style={
            {
              '--table-border-color': hexToRgba(color || '#ec4899', 1),
            } as React.CSSProperties
          }
        >
          <TableHeader>
            <TableRow>
              <TableHead>Ngày</TableHead>
              <TableHead>Mô tả</TableHead>
              <TableHead>Ghi chú</TableHead>
              <TableHead className="text-center">Số lượng</TableHead>
              <TableHead className="text-right">Số tiền</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <div className="flex flex-col gap-2">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-3 w-12" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-8 w-8 rounded-full" />
                      <div className="flex flex-col gap-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Skeleton className="mx-auto h-4 w-8" />
                  </TableCell>
                  <TableCell className="text-right">
                    <Skeleton className="ml-auto h-4 w-24" />
                  </TableCell>
                  <TableCell className="text-center">
                    <Skeleton className="mx-auto h-4 w-24" />
                  </TableCell>
                </TableRow>
              ))
            ) : transactions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  Chưa có giao dịch nào
                </TableCell>
              </TableRow>
            ) : (
              transactions.map((item) => {
                // The API returns transactionResponse as an array of transactions
                const transaction = item.transactionResponse

                const transactionType =
                  'walletTransactionType' in item
                    ? item.walletTransactionType
                    : item.jarTransactionType

                return (
                  <TableRow key={transaction.id || Math.random()}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">
                          {format(new Date(transaction.date), 'dd/MM/yyyy', {
                            locale: vi,
                          })}
                        </span>
                        <span className="text-xs text-gray-500">
                          {formatInTimeZone(
                            transaction.date,
                            'UTC', // hoặc 'Asia/Ho_Chi_Minh'
                            'HH:mm',
                            { locale: vi },
                          )}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className={`rounded-full bg-gray-100 p-2`}>
                          {'walletTransactionType' in item
                            ? getWalletTransactionIcon(
                                item.walletTransactionType,
                              )
                            : getJarTransactionIcon(item.jarTransactionType)}
                        </div>
                        <div className="flex flex-col">
                          <span className="font-medium">
                            {transaction.description}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {transaction.note ? transaction.note : '-'}
                    </TableCell>
                    <TableCell className="text-center font-medium">
                      {transaction.quantity || 1}
                    </TableCell>
                    <TableCell
                      className={`text-right font-bold ${
                        'walletTransactionType' in item
                          ? getWalletTransactionColor(
                              item.walletTransactionType,
                            )
                          : getJarTransactionColor(item.jarTransactionType)
                      }`}
                    >
                      {'walletTransactionType' in item
                        ? formatWalletAmount(
                            item.transactionResponse.amount,
                            item.walletTransactionType,
                          )
                        : formatJarAmount(
                            item.transactionResponse.amount,
                            item.jarTransactionType,
                          )}
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Card View */}
      <div className="grid grid-cols-1 gap-4 md:hidden">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="rounded-lg border bg-white p-4 shadow-sm"
            >
              <div className="mb-3 flex items-center justify-between">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-20" />
              </div>
              <div className="mb-3 flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              </div>
              <div className="flex items-center justify-between border-t pt-3">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-5 w-24" />
              </div>
            </div>
          ))
        ) : transactions.length === 0 ? (
          <div className="rounded-lg border bg-white p-8 text-center text-gray-500">
            Chưa có giao dịch nào
          </div>
        ) : (
          transactions.map((item) => {
            const transaction = item.transactionResponse
            const transactionType =
              'walletTransactionType' in item
                ? item.walletTransactionType
                : item.jarTransactionType
            return (
              <div
                key={transaction.id || Math.random()}
                className="rounded-lg bg-white p-4 shadow-none"
                style={{
                  border: `2px solid ${hexToRgba(color || '#ec4899', 1)}`,
                }}
              >
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-gray-900">
                      {format(new Date(transaction.date), 'dd/MM/yyyy', {
                        locale: vi,
                      })}
                    </span>
                    <span className="text-xs text-gray-500">
                      {formatInTimeZone(transaction.date, 'UTC', 'HH:mm', {
                        locale: vi,
                      })}
                    </span>
                  </div>
                  <div
                    className={`text-lg font-bold ${
                      'walletTransactionType' in item
                        ? getWalletTransactionColor(item.walletTransactionType)
                        : getJarTransactionColor(item.jarTransactionType)
                    }`}
                  >
                    {'walletTransactionType' in item
                      ? formatWalletAmount(
                          item.transactionResponse.amount,
                          item.walletTransactionType,
                        )
                      : formatJarAmount(
                          item.transactionResponse.amount,
                          item.jarTransactionType,
                        )}
                  </div>
                </div>

                <div className="mb-3 flex items-start gap-3">
                  <div className="rounded-full bg-gray-100 p-2">
                    {'walletTransactionType' in item
                      ? getWalletTransactionIcon(item.walletTransactionType)
                      : getJarTransactionIcon(item.jarTransactionType)}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">
                      {transaction.description}
                    </p>
                    {transaction.note && (
                      <p className="mt-1 text-sm text-gray-500">
                        {transaction.note}
                      </p>
                    )}
                  </div>
                </div>

                <div
                  className="flex items-center justify-between pt-3 text-sm"
                  style={{
                    borderTop: `2px solid ${hexToRgba(color || '#ec4899', 1)}`,
                  }}
                >
                  <span className="text-gray-500">Số lượng:</span>
                  <span className="font-medium">
                    {transaction.quantity || 1}
                  </span>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Pagination at bottom for desktop (and mobile if list is long) */}
      <PaginationControls />
    </div>
  )
}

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
import { ArrowDownLeft, ArrowUpRight, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { format } from 'date-fns'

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
  const getTransactionIcon = (
    type: EnumJarTransactionType | EnumWalletTransactionType,
  ) => {
    // Check for Wallet types
    if (
      type === EnumWalletTransactionType.Deposit ||
      type === EnumWalletTransactionType.Added ||
      type === EnumWalletTransactionType.Refund ||
      type === EnumWalletTransactionType.ReturnFromJar
    ) {
      return <ArrowDownLeft className="h-4 w-4 text-green-500" />
    }
    if (
      type === EnumWalletTransactionType.Withdraw ||
      type === EnumWalletTransactionType.Deduct ||
      type === EnumWalletTransactionType.AllocateToJar
    ) {
      return <ArrowUpRight className="h-4 w-4 text-red-500" />
    }
    if (
      type === EnumWalletTransactionType.Reconcile ||
      type === EnumWalletTransactionType.ReconcileJar
    ) {
      return <RefreshCw className="h-4 w-4 text-blue-500" />
    }

    // Check for Jar types
    switch (type) {
      case EnumJarTransactionType.Income:
      case EnumJarTransactionType.Deposit:
        return <ArrowDownLeft className="h-4 w-4 text-green-500" />
      case EnumJarTransactionType.Expense:
      case EnumJarTransactionType.Withdraw:
        return <ArrowUpRight className="h-4 w-4 text-red-500" />
      case EnumJarTransactionType.Reconcile:
        return <RefreshCw className="h-4 w-4 text-blue-500" />
      default:
        return <RefreshCw className="h-4 w-4 text-gray-500" />
    }
  }

  const getTransactionColor = (
    type: EnumJarTransactionType | EnumWalletTransactionType,
  ) => {
    // Check for Wallet types
    if (
      type === EnumWalletTransactionType.Deposit ||
      type === EnumWalletTransactionType.Added ||
      type === EnumWalletTransactionType.Refund ||
      type === EnumWalletTransactionType.ReturnFromJar
    ) {
      return 'text-green-600'
    }
    if (
      type === EnumWalletTransactionType.Withdraw ||
      type === EnumWalletTransactionType.Deduct ||
      type === EnumWalletTransactionType.AllocateToJar
    ) {
      return 'text-red-600'
    }
    if (
      type === EnumWalletTransactionType.Reconcile ||
      type === EnumWalletTransactionType.ReconcileJar
    ) {
      return 'text-blue-600'
    }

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

  const formatAmount = (
    amount: number,
    type: EnumJarTransactionType | EnumWalletTransactionType,
  ) => {
    const isPositive =
      type === EnumJarTransactionType.Income ||
      type === EnumJarTransactionType.Deposit ||
      type === EnumWalletTransactionType.Deposit ||
      type === EnumWalletTransactionType.Added ||
      type === EnumWalletTransactionType.Refund ||
      type === EnumWalletTransactionType.ReturnFromJar
    const prefix = isPositive ? '+' : '-'
    return `${prefix}₫${Math.abs(amount).toLocaleString()}`
  }

  return (
    <div className="space-y-4">
      <div className="rounded-md border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ngày</TableHead>
              <TableHead>Mô tả</TableHead>
              <TableHead className="text-center">Ghi chú</TableHead>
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
                <TableCell colSpan={4} className="h-24 text-center">
                  Chưa có giao dịch nào
                </TableCell>
              </TableRow>
            ) : (
              transactions.map((item) => {
                // The API returns transactionResponse as an array of transactions
                const transaction = item.transactionResponse

                // Determine transaction type
                const transactionType =
                  'jarTransactionType' in item
                    ? item.jarTransactionType
                    : item.walletTransactionType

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
                          {getTransactionIcon(transactionType)}
                        </div>
                        <div className="flex flex-col">
                          <span className="font-medium">
                            {transaction.description}
                          </span>
                          {transaction.note && (
                            <span className="text-xs text-gray-500">
                              {transaction.note}
                            </span>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      {transaction.note ? transaction.note : '-'}
                    </TableCell>
                    <TableCell className="text-center font-medium">
                      {transaction.quantity || 1}
                    </TableCell>
                    <TableCell
                      className={`text-right font-bold ${getTransactionColor(transactionType)}`}
                    >
                      {formatAmount(transaction.amount, transactionType)}
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-end space-x-2">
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
      )}
    </div>
  )
}

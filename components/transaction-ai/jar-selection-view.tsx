import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  TranscriptionResponse,
  TransactionItem,
} from '@/lib/api/services/fetchAIService'
import { useJars } from '@/hooks/useJars'
import { Loader2, ArrowLeft, Check } from 'lucide-react'
import Image from 'next/image'

export interface TransactionJarAssignment {
  transaction: TransactionItem
  jarId: string | null
  type: 'income' | 'expense'
}

interface JarSelectionViewProps {
  result: TranscriptionResponse
  onConfirm: (assignments: TransactionJarAssignment[]) => void
  onBack: () => void
  onCancel: () => void
  isSubmitting?: boolean
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount)
}

export function JarSelectionView({
  result,
  onConfirm,
  onBack,
  onCancel,
  isSubmitting = false,
}: JarSelectionViewProps) {
  const { data: jarsData, isLoading: isLoadingJars } = useJars()

  const [incomeJarId, setIncomeJarId] = useState<string>('')
  const [expenseJarId, setExpenseJarId] = useState<string>('')

  const incomeJars = jarsData?.jars?.Income || []
  const expenseJars = jarsData?.jars?.Expense || []

  // Initialize with default jars if available
  useEffect(() => {
    if (incomeJars.length > 0 && !incomeJarId) {
      const defaultIncome = incomeJars.find((j) => j.isDefault) || incomeJars[0]
      if (defaultIncome) setIncomeJarId(defaultIncome.id)
    }

    if (expenseJars.length > 0 && !expenseJarId) {
      const defaultExpense =
        expenseJars.find((j) => j.isDefault) || expenseJars[0]
      if (defaultExpense) setExpenseJarId(defaultExpense.id)
    }
  }, [incomeJars, expenseJars])

  const handleConfirm = () => {
    const finalAssignments: TransactionJarAssignment[] = []

    if (incomeJarId) {
      result.transactions.incomes.forEach((item) => {
        finalAssignments.push({
          transaction: item,
          jarId: incomeJarId,
          type: 'income',
        })
      })
    }

    if (expenseJarId) {
      result.transactions.expenses.forEach((item) => {
        finalAssignments.push({
          transaction: item,
          jarId: expenseJarId,
          type: 'expense',
        })
      })
    }

    onConfirm(finalAssignments)
  }

  const hasIncomes = result.transactions.incomes.length > 0
  const hasExpenses = result.transactions.expenses.length > 0

  const isValid =
    (!hasIncomes || incomeJarId !== '') && (!hasExpenses || expenseJarId !== '')

  if (isLoadingJars) {
    return (
      <div className="flex flex-col items-center justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mt-2 text-sm text-muted-foreground">
          Đang tải danh sách hũ...
        </p>
      </div>
    )
  }

  return (
    <div className="w-full space-y-6">
      <div className="space-y-6">
        <h3 className="text-lg font-semibold">Chọn hũ cho giao dịch</h3>

        {hasIncomes && (
          <div className="space-y-3 rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-green-600">Thu nhập</h4>
              <div className="w-[200px]">
                <Select value={incomeJarId} onValueChange={setIncomeJarId}>
                  <SelectTrigger className="shadow-none">
                    <SelectValue placeholder="Chọn hũ thu nhập" />
                  </SelectTrigger>
                  <SelectContent className="shadow-none">
                    {incomeJars.map((jar) => (
                      <SelectItem key={jar.id} value={jar.id}>
                        <div className="flex items-center gap-2">
                          <div
                            className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full"
                            style={{ backgroundColor: jar.color + '20' }}
                          >
                            {!jar.isDefault && (
                              <Image
                                src={jar.icon}
                                alt={jar.name}
                                width={24}
                                height={24}
                                className="h-full w-full object-cover"
                                unoptimized
                              />
                            )}
                          </div>
                          <span>{jar.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2 border-l-2 border-green-100 pl-4">
              {result.transactions.incomes.map((item, index) => (
                <div
                  key={`income-${index}`}
                  className="flex justify-between text-sm"
                >
                  <div className="flex items-center gap-2">
                    <span>{item.description}</span>
                    <Badge
                      variant="secondary"
                      className="h-5 px-1.5 text-xs font-normal text-muted-foreground"
                    >
                      x{item.quantity}
                    </Badge>
                  </div>
                  <span className="font-medium">
                    {formatCurrency(item.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {hasExpenses && (
          <div className="space-y-3 rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-red-600">Chi tiêu</h4>
              <div className="w-[200px]">
                <Select value={expenseJarId} onValueChange={setExpenseJarId}>
                  <SelectTrigger className="shadow-none">
                    <SelectValue placeholder="Chọn hũ chi tiêu" />
                  </SelectTrigger>
                  <SelectContent className="shadow-none">
                    {expenseJars.map((jar) => (
                      <SelectItem key={jar.id} value={jar.id}>
                        <div className="flex items-center gap-2">
                          <div
                            className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full"
                            style={{ backgroundColor: jar.color + '20' }}
                          >
                            {!jar.isDefault && (
                              <Image
                                src={jar.icon}
                                alt={jar.name}
                                width={24}
                                height={24}
                                className="h-full w-full object-cover"
                                unoptimized
                              />
                            )}
                          </div>
                          <span>{jar.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2 border-l-2 border-red-100 pl-4">
              {result.transactions.expenses.map((item, index) => (
                <div
                  key={`expense-${index}`}
                  className="flex justify-between text-sm"
                >
                  <div className="flex items-center gap-2">
                    <span>{item.description}</span>
                    <Badge
                      variant="secondary"
                      className="h-5 px-1.5 text-xs font-normal text-muted-foreground"
                    >
                      x{item.quantity}
                    </Badge>
                  </div>
                  <span className="font-medium">
                    {formatCurrency(item.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-between pt-4">
        <Button
          variant="outline"
          onClick={onBack}
          disabled={isSubmitting}
          className="shadow-none"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Quay lại
        </Button>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            onClick={onCancel}
            disabled={isSubmitting}
            className="shadow-none"
          >
            Hủy
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!isValid || isSubmitting}
            className="shadow-none"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Đang xử lý...
              </>
            ) : (
              <>
                <Check className="mr-2 h-4 w-4" />
                Xác nhận
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}

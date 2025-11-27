import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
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
  const [assignments, setAssignments] = useState<Record<string, string>>({})

  // Initialize assignments with empty strings or default jar if possible
  useEffect(() => {
    const initialAssignments: Record<string, string> = {}
    // We use index as key since items don't have unique IDs
    result.transactions.incomes.forEach((_, index) => {
      initialAssignments[`income-${index}`] = ''
    })
    result.transactions.expenses.forEach((_, index) => {
      initialAssignments[`expense-${index}`] = ''
    })
    setAssignments(initialAssignments)
  }, [result])

  const handleJarChange = (key: string, jarId: string) => {
    setAssignments((prev) => ({
      ...prev,
      [key]: jarId,
    }))
  }

  const handleConfirm = () => {
    const finalAssignments: TransactionJarAssignment[] = []

    result.transactions.incomes.forEach((item, index) => {
      const jarId = assignments[`income-${index}`]
      if (jarId) {
        finalAssignments.push({
          transaction: item,
          jarId: jarId,
          type: 'income',
        })
      }
    })

    result.transactions.expenses.forEach((item, index) => {
      const jarId = assignments[`expense-${index}`]
      if (jarId) {
        finalAssignments.push({
          transaction: item,
          jarId,
          type: 'expense',
        })
      }
    })

    onConfirm(finalAssignments)
  }

  const isValid = Object.values(assignments).every((jarId) => jarId !== '')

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

  const incomeJars = jarsData?.jars?.Income || []
  const expenseJars = jarsData?.jars?.Expense || []

  return (
    <div className="w-full space-y-6">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Chọn hũ cho giao dịch</h3>

        {result.transactions.incomes.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-medium text-green-600">Thu nhập</h4>
            {result.transactions.incomes.map((item, index) => (
              <div
                key={`income-${index}`}
                className="flex items-center gap-3 rounded-lg border p-3"
              >
                <div className="flex-1">
                  <p className="font-medium">{item.description}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatCurrency(item.amount)}
                  </p>
                </div>
                <div className="w-[200px]">
                  <Select
                    value={assignments[`income-${index}`]}
                    onValueChange={(value) =>
                      handleJarChange(`income-${index}`, value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn hũ" />
                    </SelectTrigger>
                    <SelectContent>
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
            ))}
          </div>
        )}

        {result.transactions.expenses.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-medium text-red-600">Chi tiêu</h4>
            {result.transactions.expenses.map((item, index) => (
              <div
                key={`expense-${index}`}
                className="flex items-center gap-3 rounded-lg border p-3"
              >
                <div className="flex-1">
                  <p className="font-medium">{item.description}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatCurrency(item.amount)}
                  </p>
                </div>
                <div className="w-[200px]">
                  <Select
                    value={assignments[`expense-${index}`]}
                    onValueChange={(value) =>
                      handleJarChange(`expense-${index}`, value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn hũ" />
                    </SelectTrigger>
                    <SelectContent>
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
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-between pt-4">
        <Button variant="outline" onClick={onBack} disabled={isSubmitting}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Quay lại
        </Button>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={onCancel} disabled={isSubmitting}>
            Hủy
          </Button>
          <Button onClick={handleConfirm} disabled={!isValid || isSubmitting}>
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

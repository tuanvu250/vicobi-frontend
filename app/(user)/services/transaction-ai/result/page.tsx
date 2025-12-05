'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { TranscriptionResponse } from '@/lib/api/services/fetchAIService'
import {
  TranscriptionEditForm,
  TranscriptionFormValues,
} from '@/components/transaction-ai/transcription-edit-form'
import { TranscriptionResultView } from '@/components/transaction-ai/transcription-result-view'
import {
  JarSelectionView,
  TransactionJarAssignment,
} from '@/components/transaction-ai/jar-selection-view'
import {
  useCreateJarTransactionAIIcomes,
  useCreateJarTransactionAIExpenses,
  useCreateJarTransactionAIBill,
} from '@/hooks/useTransactions'
import { toast } from 'sonner'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Sparkles,
  Pencil,
  ArrowRight,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'

type Step = 'edit' | 'jar-selection'

export default function TransactionResultPage() {
  const router = useRouter()
  const [result, setResult] = useState<TranscriptionResponse | null>(null)
  const [step, setStep] = useState<Step>('edit')
  const [isEditing, setIsEditing] = useState(false)

  const { mutateAsync: createIncome, isPending: isCreatingIncome } =
    useCreateJarTransactionAIIcomes()
  const { mutateAsync: createExpense, isPending: isCreatingExpense } =
    useCreateJarTransactionAIExpenses()
  const { mutateAsync: createBill, isPending: isCreatingBill } =
    useCreateJarTransactionAIBill()

  const isSubmitting = isCreatingIncome || isCreatingExpense || isCreatingBill

  useEffect(() => {
    const storedResult = sessionStorage.getItem('transaction_ai_result')
    if (!storedResult) {
      router.push('/services/transaction-ai')
      return
    }
    try {
      setResult(JSON.parse(storedResult))
    } catch (e) {
      console.error('Failed to parse transaction result', e)
      router.push('/services/transaction-ai')
    }
  }, [router])

  const handleSaveEdit = (values: TranscriptionFormValues) => {
    if (!result) return

    const totalIncomes = values.transactions.incomes.reduce(
      (sum, item) => sum + item.amount,
      0,
    )
    const totalExpenses = values.transactions.expenses.reduce(
      (sum, item) => sum + item.amount,
      0,
    )

    const updatedResult = {
      ...result,
      total_amount: {
        incomes: totalIncomes,
        expenses: totalExpenses,
      },
      transactions: values.transactions,
    }

    setResult(updatedResult)
    sessionStorage.setItem(
      'transaction_ai_result',
      JSON.stringify(updatedResult),
    )
    setIsEditing(false)
    toast.success('Đã cập nhật giao dịch')
  }

  const handleCreateTransactions = async (
    assignments: TransactionJarAssignment[],
  ) => {
    try {
      if (!result) return

      const incomeAssignments = assignments.filter((a) => a.type === 'income')
      const expenseAssignments = assignments.filter((a) => a.type === 'expense')

      // Group incomes by Jar
      const incomesByJar: Record<string, typeof incomeAssignments> = {}
      incomeAssignments.forEach((a) => {
        const key = a.jarId || 'default'
        if (!incomesByJar[key]) incomesByJar[key] = []
        incomesByJar[key].push(a)
      })

      // Group expenses by Jar
      const expensesByJar: Record<string, typeof expenseAssignments> = {}
      expenseAssignments.forEach((a) => {
        const key = a.jarId || 'default'
        if (!expensesByJar[key]) expensesByJar[key] = []
        expensesByJar[key].push(a)
      })

      const promises = []

      if (result.source === 'bill') {
        // Handle Bill Transaction (Only Expenses)
        for (const [key, items] of Object.entries(expensesByJar)) {
          const jarId = key === 'default' ? null : key
          const transactionItems = items.map((i) => i.transaction)
          const totalAmount = transactionItems.reduce(
            (sum, item) => sum + item.amount,
            0,
          )
          promises.push(
            createBill({
              jarId,
              items: transactionItems,
              totalAmount,
            }),
          )
        }
      } else {
        // Handle Voice Transaction (Income & Expenses)
        // Create incomes
        for (const [key, items] of Object.entries(incomesByJar)) {
          const jarId = key === 'default' ? null : key
          const transactionItems = items.map((i) => i.transaction)
          const totalAmount = transactionItems.reduce(
            (sum, item) => sum + item.amount,
            0,
          )
          promises.push(
            createIncome({
              jarId,
              items: transactionItems,
              totalAmount,
            }),
          )
        }

        // Create expenses
        for (const [key, items] of Object.entries(expensesByJar)) {
          const jarId = key === 'default' ? null : key
          const transactionItems = items.map((i) => i.transaction)
          const totalAmount = transactionItems.reduce(
            (sum, item) => sum + item.amount,
            0,
          )
          promises.push(
            createExpense({
              jarId,
              items: transactionItems,
              totalAmount,
            }),
          )
        }
      }

      await Promise.all(promises)

      toast.success('Tạo giao dịch thành công', {
        description: `Đã tạo ${assignments.length} giao dịch.`,
      })

      // Clear session and navigate back
      sessionStorage.removeItem('transaction_ai_result')
      router.push('/services/transaction-ai')
    } catch (error) {
      console.error(error as Error)
      toast.error('Lỗi', {
        description:
          (error as Error).message || 'Có lỗi xảy ra khi tạo giao dịch.',
      })
    }
  }

  if (!result) return null

  const steps = [
    { id: 'edit', label: 'Kiểm tra kết quả' },
    { id: 'jar-selection', label: 'Phân loại hũ' },
  ]

  return (
    <div className="min-h-screen bg-pink-50 p-4 md:p-8">
      <div className="mx-auto max-w-4xl space-y-8">
        {/* Header & Navigation */}
        <div className="sticky top-0 flex flex-col gap-6 bg-pink-50 py-2 md:flex-row md:items-center md:justify-between">
          <Button
            variant="ghost"
            onClick={() => {
              if (step === 'jar-selection') {
                setStep('edit')
              } else {
                router.push('/services/transaction-ai')
              }
            }}
            className="w-fit pl-0 text-muted-foreground shadow-none transition-all hover:bg-transparent hover:pl-2 hover:text-foreground"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            {step === 'jar-selection' ? 'Quay lại chỉnh sửa' : 'Quay lại'}
          </Button>

          {/* Progress Steps */}
          <div className="flex items-center gap-4">
            {steps.map((s, idx) => {
              const isActive = step === s.id
              const isCompleted = step === 'jar-selection' && s.id === 'edit'

              return (
                <div key={s.id} className="flex items-center gap-2">
                  <div
                    className={cn(
                      'flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium shadow-none transition-colors duration-300',
                      isActive
                        ? 'bg-primary text-primary-foreground'
                        : isCompleted
                          ? 'bg-green-100 text-green-700'
                          : 'bg-white/50 text-muted-foreground',
                    )}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : isActive ? (
                      <Circle className="h-4 w-4 fill-current" />
                    ) : (
                      <Circle className="h-4 w-4" />
                    )}
                    {s.label}
                  </div>
                  {idx < steps.length - 1 && (
                    <div className="h-[2px] w-8 bg-muted-foreground/20" />
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Main Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="overflow-hidden border-border bg-white/80 shadow-none ring-1 ring-black/5">
            <CardContent className="p-6 md:p-8">
              <div className="mb-8 text-center">
                <div className="mb-4 inline-flex items-center justify-center rounded-full bg-primary/10 p-3 text-primary shadow-none">
                  <Sparkles className="h-6 w-6" />
                </div>
                <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
                  {step === 'edit'
                    ? result.source === 'bill'
                      ? 'Kết quả quét hóa đơn'
                      : 'Kết quả xử lý giọng nói'
                    : 'Phân loại giao dịch'}
                </h1>
                <p className="mt-2 text-muted-foreground">
                  {step === 'edit'
                    ? result.source === 'bill'
                      ? 'AI đã phân tích hóa đơn của bạn. Vui lòng kiểm tra và chỉnh sửa nếu cần.'
                      : 'AI đã phân tích giọng nói của bạn. Vui lòng kiểm tra và chỉnh sửa nếu cần.'
                    : 'Chọn hũ phù hợp cho từng giao dịch để quản lý ngân sách hiệu quả.'}
                </p>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={step + (isEditing ? '-editing' : '-viewing')}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  {step === 'edit' ? (
                    isEditing ? (
                      <TranscriptionEditForm
                        initialData={result}
                        onSave={handleSaveEdit}
                        onCancel={() => setIsEditing(false)}
                      />
                    ) : (
                      <div className="space-y-8">
                        <TranscriptionResultView
                          result={result}
                          // eslint-disable-next-line @typescript-eslint/no-explicit-any
                          audioData={(result as any).audioData}
                        />
                        <div className="flex justify-center gap-4">
                          <Button
                            variant="outline"
                            size="lg"
                            onClick={() => setIsEditing(true)}
                            className="min-w-[140px] shadow-none"
                          >
                            <Pencil className="mr-2 h-4 w-4" />
                            Chỉnh sửa
                          </Button>
                          <Button
                            size="lg"
                            onClick={() => setStep('jar-selection')}
                            className="min-w-[140px] shadow-none"
                          >
                            Tiếp tục
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )
                  ) : (
                    <JarSelectionView
                      result={result}
                      onConfirm={handleCreateTransactions}
                      onBack={() => setStep('edit')}
                      onCancel={() => router.push('/services/transaction-ai')}
                      isSubmitting={isSubmitting}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}

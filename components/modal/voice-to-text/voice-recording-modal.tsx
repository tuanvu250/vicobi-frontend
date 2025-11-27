'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Loader2, Pencil, ArrowRight } from 'lucide-react'
import { toast } from 'sonner'

// @ts-expect-error - MicRecorder doesn't have TypeScript definitions
import MicRecorder from 'mic-recorder-to-mp3'
import {
  useCheckHealthAIService,
  useProcessAudioFile,
} from '@/hooks/useAIService'
import { TranscriptionResponse } from '@/lib/api/services/fetchAIService'
import {
  TranscriptionEditForm,
  TranscriptionFormValues,
} from './components/transcription-edit-form'
import { TranscriptionResultView } from './components/transcription-result-view'
import { VoiceRecordingView } from './components/voice-recording-view'
import {
  JarSelectionView,
  TransactionJarAssignment,
} from './components/jar-selection-view'
import {
  useCreateJarTransactionAIIcomes,
  useCreateJarTransactionAIExpenses,
} from '@/hooks/useTransactions'

interface VoiceRecordingModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

interface RecorderInstance {
  start: () => Promise<void>
  stop: () => {
    getMp3: () => Promise<[Buffer[], Blob]>
  }
}

type Step = 'record' | 'result' | 'jar-selection'

export function VoiceRecordingModal({
  open,
  onOpenChange,
}: VoiceRecordingModalProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [, setBlobURL] = useState<string | null>(null)
  const [isBlocked, setIsBlocked] = useState(false)
  const [isHealthy, setIsHealthy] = useState(false)
  const [transcriptionResult, setTranscriptionResult] =
    useState<TranscriptionResponse | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [step, setStep] = useState<Step>('record')
  const recorderRef = useRef<RecorderInstance | null>(null)

  const {
    data: healthCheck,
    isLoading: isCheckingHealth,
    error,
  } = useCheckHealthAIService()
  const { mutate: processAudioFile, isPending: isProcessing } =
    useProcessAudioFile()

  const { mutateAsync: createIncome, isPending: isCreatingIncome } =
    useCreateJarTransactionAIIcomes()
  const { mutateAsync: createExpense, isPending: isCreatingExpense } =
    useCreateJarTransactionAIExpenses()

  const isSubmitting = isCreatingIncome || isCreatingExpense

  const processAudio = async (file: File) => {
    if (!file) {
      toast.error('Lỗi', {
        description: 'Không có file ghi âm để xử lý.',
      })
      return
    }

    processAudioFile(file, {
      onSuccess: (data) => {
        toast.success('Xử lý thành công', {
          description: 'File ghi âm đã được xử lý thành công.',
        })
        setTranscriptionResult(data)
        setStep('result')
      },
      onError: () => {
        toast.error('Lỗi', {
          description: 'Không thể xử lý file ghi âm.',
        })
      },
    })
  }

  const checkHealth = useCallback(() => {
    if (error) {
      toast.error('Lỗi kết nối', {
        description: 'Không thể kết nối đến dịch vụ AI. Vui lòng thử lại sau.',
      })
      setIsHealthy(false)
      return
    }

    const healthy =
      healthCheck?.status === 'healthy' &&
      healthCheck.gemini_service === true &&
      healthCheck.voice_service === true &&
      healthCheck.mongodb === true
    setIsHealthy(healthy)
  }, [healthCheck, error])

  const stopRecording = useCallback(() => {
    if (!recorderRef.current) return

    recorderRef.current
      .stop()
      .getMp3()
      .then(([buffer, blob]: [unknown[], Blob]) => {
        const file = new File(buffer as BlobPart[], 'recording.mp3', {
          type: blob.type,
          lastModified: Date.now(),
        })

        const newBlobURL = URL.createObjectURL(file)
        setBlobURL(newBlobURL)
        setIsRecording(false)

        processAudio(file)
      })
      .catch((e: Error) => {
        console.error(e)
        toast.error('Lỗi', {
          description: 'Không thể dừng ghi âm.',
        })
        setIsRecording(false)
      })
  }, [])

  useEffect(() => {
    if (open) {
      // Check health first
      checkHealth()

      // Initialize recorder when modal opens
      if (!recorderRef.current) {
        recorderRef.current = new MicRecorder({
          bitRate: 128,
        }) as RecorderInstance

        // Check permissions
        navigator.mediaDevices
          .getUserMedia({ audio: true })
          .then(() => {
            setIsBlocked(false)
          })
          .catch(() => {
            setIsBlocked(true)
            toast.error('Quyền truy cập bị từ chối', {
              description: 'Vui lòng cho phép truy cập microphone để ghi âm.',
            })
          })
      }
    } else {
      // Cleanup when modal closes
      if (isRecording) {
        stopRecording()
      }
      recorderRef.current = null
      setBlobURL(null)
      setIsRecording(false)
      setIsHealthy(false)
      setTranscriptionResult(null)
      setIsEditing(false)
      setStep('record')
    }
  }, [open, checkHealth, isRecording, stopRecording])

  const startRecording = () => {
    if (isBlocked) {
      toast.error('Quyền truy cập bị từ chối', {
        description: 'Không thể ghi âm khi không có quyền truy cập microphone.',
      })
      return
    }

    if (!isHealthy) {
      toast.error('Dịch vụ không khả dụng', {
        description: 'Vui lòng thử lại sau khi dịch vụ hoạt động trở lại.',
      })
      return
    }

    if (!recorderRef.current) return

    recorderRef.current
      .start()
      .then(() => {
        setIsRecording(true)
      })
      .catch((e: Error) => {
        console.error(e)
        toast.error('Lỗi', {
          description: 'Không thể bắt đầu ghi âm.',
        })
      })
  }

  const handleSaveEdit = (values: TranscriptionFormValues) => {
    if (!transcriptionResult) return

    const totalIncomes = values.transactions.incomes.reduce(
      (sum, item) => sum + item.amount,
      0,
    )
    const totalExpenses = values.transactions.expenses.reduce(
      (sum, item) => sum + item.amount,
      0,
    )

    setTranscriptionResult({
      ...transcriptionResult,
      total_amount: {
        incomes: totalIncomes,
        expenses: totalExpenses,
      },
      transactions: values.transactions,
    })
    setIsEditing(false)
    toast.success('Đã lưu thay đổi')
  }

  const toggleEdit = () => {
    setIsEditing(!isEditing)
  }

  const handleCreateTransactions = async (
    assignments: TransactionJarAssignment[],
  ) => {
    try {
      // Group by Jar ID and Type to batch requests if needed,
      // but the API seems to take one payload at a time or list of items?
      // Looking at useTransactions.tsx:
      // createJarTransactionAIIcomes takes CreateJarTransactionAIPayload
      // which has jarId and items: TransactionItem[]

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

      await Promise.all(promises)

      toast.success('Tạo giao dịch thành công', {
        description: `Đã tạo ${assignments.length} giao dịch.`,
      })
      onOpenChange(false)
    } catch (error) {
      console.error(error)
      toast.error('Lỗi', {
        description: 'Có lỗi xảy ra khi tạo giao dịch.',
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[80vh] overflow-y-auto sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="text-center">
            {step === 'record' && 'Ghi âm giọng nói'}
            {step === 'result' && 'Kết quả xử lý'}
            {step === 'jar-selection' && 'Chọn hũ cho giao dịch'}
          </DialogTitle>
          {isCheckingHealth && (
            <p className="text-center text-sm text-gray-500">
              <Loader2 className="mr-2 inline h-4 w-4 animate-spin" />
              Đang kiểm tra dịch vụ...
            </p>
          )}
          {!isCheckingHealth && !isHealthy && (
            <p className="text-center text-sm text-red-500">
              Dịch vụ AI hiện không khả dụng. Vui lòng thử lại sau.
            </p>
          )}
        </DialogHeader>

        <div className="flex flex-col items-center justify-center gap-6 py-8">
          {step === 'record' &&
            (!isProcessing ? (
              <VoiceRecordingView
                isRecording={isRecording}
                isBlocked={isBlocked}
                onStartRecording={startRecording}
                onStopRecording={stopRecording}
              />
            ) : (
              <>
                <Loader2 className="mr-2 inline h-10 w-10 animate-spin" />
                <p className="text-sm text-gray-500">Đang xử lý...</p>
                <p className="text-sm text-gray-500">
                  Vui lòng chờ trong khi AI xử lý âm thanh của bạn.
                </p>
              </>
            ))}

          {step === 'result' &&
            transcriptionResult &&
            (isEditing ? (
              <TranscriptionEditForm
                initialData={transcriptionResult}
                onSave={handleSaveEdit}
                onCancel={() => setIsEditing(false)}
              />
            ) : (
              <TranscriptionResultView result={transcriptionResult} />
            ))}

          {step === 'jar-selection' && transcriptionResult && (
            <JarSelectionView
              result={transcriptionResult}
              onConfirm={handleCreateTransactions}
              onBack={() => setStep('result')}
              onCancel={() => onOpenChange(false)}
              isSubmitting={isSubmitting}
            />
          )}
        </div>

        {step === 'result' && !isEditing && (
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Đóng
            </Button>
            <Button variant="secondary" onClick={toggleEdit}>
              <Pencil className="mr-2 h-4 w-4" />
              Chỉnh sửa
            </Button>
            <Button onClick={() => setStep('jar-selection')}>
              Tiếp tục
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}

'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Spinner } from '@/components/ui/spinner'
import { toast } from 'sonner'

// @ts-expect-error - MicRecorder doesn't have TypeScript definitions
import MicRecorder from 'mic-recorder-to-mp3'
import {
  useCheckHealthAIService,
  useProcessAudioFile,
} from '@/hooks/useAIService'
import { VoiceRecordingView } from './components/voice-recording-view'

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

export function VoiceRecordingModal({
  open,
  onOpenChange,
}: VoiceRecordingModalProps) {
  const router = useRouter()
  const [isRecording, setIsRecording] = useState(false)
  const [, setBlobURL] = useState<string | null>(null)
  const [isBlocked, setIsBlocked] = useState(false)
  const [isHealthy, setIsHealthy] = useState(false)
  const [duration, setDuration] = useState(0)
  const recorderRef = useRef<RecorderInstance | null>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const {
    data: healthCheck,
    isLoading: isCheckingHealth,
    error,
  } = useCheckHealthAIService({ enabled: open })
  const { mutate: processAudioFile, isPending: isProcessing } =
    useProcessAudioFile()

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
        const reader = new FileReader()
        reader.readAsDataURL(file)
        reader.onloadend = () => {
          const base64Audio = reader.result as string
          sessionStorage.setItem(
            'transaction_ai_result',
            JSON.stringify({
              ...data,
              source: 'voice',
              audioData: base64Audio,
            }),
          )
          onOpenChange(false)
          router.push('/services/transaction-ai/result')
        }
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

    const healthy = healthCheck?.status === 'healthy'
    setIsHealthy(healthy)
  }, [healthCheck, error])

  const stopRecording = useCallback(() => {
    if (!recorderRef.current) return

    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }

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
      setDuration(0)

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
      if (isRecording && recorderRef.current) {
        // Just stop the recorder stream, do not process the file
        recorderRef.current.stop()
      }
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
      recorderRef.current = null
      setBlobURL(null)
      setIsRecording(false)
      setIsHealthy(false)
      setDuration(0)
    }
  }, [open, checkHealth, isRecording, stopRecording])

  useEffect(() => {
    if (isRecording && duration >= 20) {
      stopRecording()
      toast.info('Kết thúc ghi âm', {
        description: 'Đã đạt giới hạn 20 giây.',
      })
    }
  }, [duration, isRecording, stopRecording])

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
        setDuration(0)
        timerRef.current = setInterval(() => {
          setDuration((prev) => prev + 1)
        }, 1000)
      })
      .catch((e: Error) => {
        console.error(e)
        toast.error('Lỗi', {
          description: 'Không thể bắt đầu ghi âm.',
        })
      })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[80vh] max-w-[350px] overflow-y-auto rounded-lg sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="text-left text-xl font-bold">
            Ghi âm giao dịch
          </DialogTitle>
          <p className="text-left text-sm text-gray-400">
            Nói mô tả giao dịch của bạn. AI sẽ tự động phân tích và tạo ghi
            nhận.
          </p>
          <p className="text-left text-xs text-amber-500">
            * Thời gian ghi âm tối đa là 20 giây.
          </p>
          {isCheckingHealth && (
            <p className="flex items-center gap-2 text-left text-sm text-gray-500">
              <Spinner className="h-4 w-4" />
              Đang kiểm tra dịch vụ...
            </p>
          )}
          {!isCheckingHealth && !isHealthy && (
            <p className="text-left text-sm text-red-500">
              Dịch vụ AI hiện không khả dụng. Vui lòng thử lại sau.
            </p>
          )}
        </DialogHeader>

        <div className="flex flex-col items-center justify-center gap-6 py-4">
          {!isProcessing ? (
            <VoiceRecordingView
              isRecording={isRecording}
              isBlocked={isBlocked}
              duration={duration}
              onStartRecording={startRecording}
              onStopRecording={stopRecording}
              onClose={() => onOpenChange(false)}
              isHealthy={isHealthy}
            />
          ) : (
            <>
              <Spinner className="h-10 w-10" />
              <p className="text-sm text-gray-500">Đang xử lý...</p>
              <p className="text-sm text-gray-500">
                Vui lòng chờ trong khi AI xử lý âm thanh của bạn.
              </p>
            </>
          )}
        </div>

        {!isProcessing && (
          <p className="text-center text-xs text-gray-500">
            Ghi âm sẽ được xử lý bởi AI để tự động tạo ghi nhận giao dịch.
          </p>
        )}
      </DialogContent>
    </Dialog>
  )
}

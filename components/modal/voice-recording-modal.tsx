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
import { Mic, Square, Trash2, Download, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

// @ts-expect-error - MicRecorder doesn't have TypeScript definitions
import MicRecorder from 'mic-recorder-to-mp3'
import {
  useCheckHealthAIService,
  useProcessAudioFile,
} from '@/hooks/useAIService'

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
  const [isRecording, setIsRecording] = useState(false)
  const [blobURL, setBlobURL] = useState<string | null>(null)
  const [isBlocked, setIsBlocked] = useState(false)
  const [isHealthy, setIsHealthy] = useState(false)
  const [recordedFile, setRecordedFile] = useState<File | null>(null)
  const recorderRef = useRef<RecorderInstance | null>(null)

  const {
    data: healthCheck,
    isLoading: isCheckingHealth,
    error,
  } = useCheckHealthAIService()
  const { mutate: processAudioFile, isPending: isProcessing } =
    useProcessAudioFile()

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
        setRecordedFile(file)
        setIsRecording(false)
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
      setRecordedFile(null)
      setIsRecording(false)
      setIsHealthy(false)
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

  const deleteRecording = () => {
    setBlobURL(null)
    setRecordedFile(null)
  }

  const downloadRecording = () => {
    if (blobURL) {
      const a = document.createElement('a')
      a.href = blobURL
      a.download = `recording-${new Date().toISOString()}.mp3`
      a.click()
    }
  }

  const processAudio = async () => {
    if (!recordedFile) {
      toast.error('Lỗi', {
        description: 'Không có file ghi âm để xử lý.',
      })
      return
    }

    processAudioFile(recordedFile, {
      onSuccess: () => {
        toast.success('Xử lý thành công', {
          description: 'File ghi âm đã được xử lý thành công.',
        })
        onOpenChange(false)
      },
      onError: () => {
        toast.error('Lỗi', {
          description: 'Không thể xử lý file ghi âm.',
        })
      },
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-center">Ghi âm giọng nói</DialogTitle>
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
          {!blobURL ? (
            <>
              <div
                className={`relative flex h-32 w-32 items-center justify-center rounded-full transition-colors ${
                  isRecording ? 'bg-red-100' : 'bg-gray-100'
                }`}
              >
                {isRecording && (
                  <div className="absolute inset-0 animate-ping rounded-full bg-red-200 opacity-75"></div>
                )}
                <Button
                  variant={isRecording ? 'destructive' : 'default'}
                  size="icon"
                  className={`z-10 h-20 w-20 rounded-full ${
                    isRecording
                      ? 'bg-red-500 hover:bg-red-600'
                      : 'bg-blue-500 hover:bg-blue-600'
                  }`}
                  onClick={isRecording ? stopRecording : startRecording}
                  disabled={isBlocked}
                >
                  {isRecording ? (
                    <Square className="h-8 w-8 text-white" />
                  ) : (
                    <Mic className="h-8 w-8 text-white" />
                  )}
                </Button>
              </div>
              <p className="text-sm text-gray-500">
                {isRecording ? 'Đang ghi âm...' : 'Nhấn để bắt đầu ghi âm'}
              </p>
            </>
          ) : (
            <div className="flex w-full flex-col items-center gap-4">
              <audio src={blobURL} controls className="w-full" />
              <div className="flex gap-4">
                <Button variant="outline" onClick={deleteRecording}>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Xóa
                </Button>
                <Button variant="outline" onClick={downloadRecording}>
                  <Download className="mr-2 h-4 w-4" />
                  Tải xuống
                </Button>
                <Button onClick={processAudio} disabled={isProcessing}>
                  {isProcessing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Đang xử lý...
                    </>
                  ) : (
                    'Xử lý'
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Đóng
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

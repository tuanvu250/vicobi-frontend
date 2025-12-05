/* eslint-disable @next/next/no-img-element */
'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useDropzone } from 'react-dropzone'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Spinner } from '@/components/ui/spinner'
import { toast } from 'sonner'
import { useHealthCheckBill, useScanBill } from '@/hooks/useAIService'
import {
  Upload,
  FileText,
  X,
  CircleQuestionMarkIcon,
  Camera,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import ReactCrop, {
  Crop,
  PixelCrop,
  centerCrop,
  makeAspectCrop,
} from 'react-image-crop'
import 'react-image-crop/dist/ReactCrop.css'
import getCroppedImg from '@/lib/canvasUtils'
import { errorResponse } from '@/lib/api/services/fetchAIService'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

interface ScanBillModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

function centerAspectCrop(
  mediaWidth: number,
  mediaHeight: number,
  aspect: number,
) {
  return centerCrop(
    makeAspectCrop(
      {
        unit: '%',
        width: 90,
      },
      aspect,
      mediaWidth,
      mediaHeight,
    ),
    mediaWidth,
    mediaHeight,
  )
}

export function ScanBillModal({ open, onOpenChange }: ScanBillModalProps) {
  const router = useRouter()
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [isHealthy, setIsHealthy] = useState(false)
  const [crop, setCrop] = useState<Crop>()
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>()
  const [showInstruction, setShowInstruction] = useState(true)
  const [isCameraOpen, setIsCameraOpen] = useState(false)
  const imgRef = useRef<HTMLImageElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const {
    data: healthCheck,
    isLoading: isCheckingHealth,
    error,
  } = useHealthCheckBill({ enabled: open })

  const { mutate: scanBill, isPending: isScanning } = useScanBill()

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

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    setIsCameraOpen(false)
  }, [])

  useEffect(() => {
    if (open) {
      checkHealth()
    } else {
      setFile(null)
      setPreview(null)
      setCrop(undefined)
      setCompletedCrop(undefined)
      setShowInstruction(true)
      stopCamera()
    }
  }, [open, checkHealth, stopCamera])

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      })
      streamRef.current = stream
      setIsCameraOpen(true)
    } catch (err) {
      console.error('Error accessing camera:', err)
      toast.error('Lỗi camera', {
        description:
          'Không thể truy cập camera. Vui lòng kiểm tra quyền truy cập.',
      })
    }
  }

  useEffect(() => {
    if (isCameraOpen && streamRef.current && videoRef.current) {
      videoRef.current.srcObject = streamRef.current
    }
  }, [isCameraOpen])

  const captureImage = () => {
    if (!videoRef.current || !canvasRef.current) return

    const video = videoRef.current
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')

    if (context) {
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      context.drawImage(video, 0, 0, canvas.width, canvas.height)

      canvas.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], 'camera-capture.jpg', {
            type: 'image/jpeg',
          })
          setFile(file)
          setPreview(URL.createObjectURL(file))
          stopCamera()
        }
      }, 'image/jpeg')
    }
  }

  function onImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    const { width, height } = e.currentTarget
    // Initialize crop to cover most of the image, centered
    setCrop(centerAspectCrop(width, height, 16 / 9))
  }

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const selectedFile = acceptedFiles[0]
    if (selectedFile) {
      setFile(selectedFile)
      const objectUrl = URL.createObjectURL(selectedFile)
      setPreview(objectUrl)
    }
  }, [])

  const {
    getRootProps,
    getInputProps,
    isDragActive,
    open: openDropzone,
  } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.webp'],
    },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024, // 5MB
    disabled: !isHealthy || isScanning,
    noClick: preview ? true : false,
    noKeyboard: preview ? true : false,
    onDropRejected: (fileRejections) => {
      const error = fileRejections[0]?.errors[0]
      if (error?.code === 'file-too-large') {
        toast.error('File quá lớn', {
          description: 'Vui lòng chọn ảnh có dung lượng dưới 5MB.',
        })
      } else {
        toast.error('Lỗi', {
          description: 'Không thể tải ảnh lên. Vui lòng thử lại.',
        })
      }
    },
  })

  const handleProcess = async () => {
    if (!file || !preview || !completedCrop || !imgRef.current) return

    try {
      const image = imgRef.current
      const scaleX = image.naturalWidth / image.width
      const scaleY = image.naturalHeight / image.height

      const actualCrop = {
        x: completedCrop.x * scaleX,
        y: completedCrop.y * scaleY,
        width: completedCrop.width * scaleX,
        height: completedCrop.height * scaleY,
      }

      const croppedImage = await getCroppedImg(preview, actualCrop)

      if (!croppedImage) {
        toast.error('Lỗi', {
          description: 'Không thể cắt ảnh.',
        })
        return
      }

      scanBill(croppedImage, {
        onSuccess: (data) => {
          toast.success('Xử lý thành công', {
            description: 'Hóa đơn đã được xử lý thành công.',
          })

          // Transform BillResponse to TranscriptionResponse format for compatibility
          const result = {
            total_amount: {
              expenses: data.total_amount.expenses,
              incomes: 0,
            },
            transactions: {
              expenses: data.transactions.expenses,
              incomes: [],
            },
            processing_time: data.processing_time,
            tokens_used: data.tokens_used,
            source: 'bill',
          }

          sessionStorage.setItem(
            'transaction_ai_result',
            JSON.stringify(result),
          )
          onOpenChange(false)
          router.push('/services/transaction-ai/result')
        },
        onError: (error: errorResponse) => {
          toast.error('Lỗi', {
            description: error?.error?.detail || 'Không thể xử lý hóa đơn.',
          })
        },
      })
    } catch (e) {
      console.error(e)
      toast.error('Lỗi', {
        description: 'Đã xảy ra lỗi khi xử lý ảnh.',
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] max-w-[350px] flex-col overflow-hidden rounded-lg p-0 sm:max-w-[600px]">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="text-left text-xl font-bold">
            Quét hóa đơn
          </DialogTitle>
          {!preview && !isCameraOpen ? (
            <p className="text-left text-sm text-gray-400">
              Tải lên ảnh hóa đơn của bạn hoặc chụp trực tiếp. AI sẽ tự động
              trích xuất thông tin giao dịch.
            </p>
          ) : (
            showInstruction &&
            preview && (
              <Alert className="mt-2 border-blue-200 bg-blue-50 text-blue-800">
                <CircleQuestionMarkIcon className="h-4 w-4 text-blue-600" />
                <div className="flex items-start justify-between gap-2">
                  <AlertDescription className="text-left text-blue-800">
                    Vui lòng cắt ảnh vào các vùng hiển thị rõ mặt hàng và giá cả
                    để dễ dàng trích xuất thông tin
                  </AlertDescription>
                  <button
                    onClick={() => setShowInstruction(false)}
                    className="-mr-2 -mt-1 rounded-full p-1 hover:bg-blue-100"
                  >
                    <X className="h-4 w-4 text-blue-600" />
                  </button>
                </div>
              </Alert>
            )
          )}
          {isCheckingHealth && (
            <p className="flex items-center gap-2 text-left text-sm text-gray-500">
              <Spinner className="h-4 w-4" />
              Đang kiểm tra dịch vụ...
            </p>
          )}
          {!isCheckingHealth && !isHealthy && (
            <p className="text-left text-sm text-red-500">
              Dịch vụ AI hiện không khả dụng.
            </p>
          )}
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6 pt-2">
          <input {...getInputProps()} className="hidden" />

          {isCameraOpen ? (
            <div className="relative flex flex-col items-center gap-4">
              <div className="relative w-full overflow-hidden rounded-md bg-black">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="h-[60vh] w-full object-contain"
                />
              </div>
              <canvas ref={canvasRef} className="hidden" />
              <div className="flex w-full justify-center gap-4">
                <Button
                  variant="outline"
                  className="shadow-none"
                  onClick={stopCamera}
                >
                  Hủy
                </Button>
                <Button className="shadow-none" onClick={captureImage}>
                  <Camera className="mr-2 h-4 w-4" />
                  Chụp ảnh
                </Button>
              </div>
            </div>
          ) : preview ? (
            <div className="flex flex-col gap-4">
              <div className="relative flex w-full justify-center overflow-hidden rounded-md bg-black">
                <ReactCrop
                  crop={crop}
                  onChange={(_, percentCrop) => setCrop(percentCrop)}
                  onComplete={(c) => setCompletedCrop(c)}
                  className="max-h-[60vh]"
                >
                  <img
                    ref={imgRef}
                    alt="Crop me"
                    src={preview}
                    onLoad={onImageLoad}
                    className="max-h-[60vh] max-w-full object-contain"
                  />
                </ReactCrop>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div
                {...getRootProps()}
                className={cn(
                  'flex min-h-[200px] cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 transition-colors hover:bg-gray-100',
                  isDragActive && 'border-primary bg-primary/5',
                  (!isHealthy || isScanning) &&
                    'pointer-events-none opacity-50',
                )}
              >
                <div className="flex flex-col items-center gap-2 p-8 text-center">
                  <div className="rounded-full bg-gray-100 p-4">
                    <Upload className="h-6 w-6 text-gray-500" />
                  </div>
                  <p className="text-sm font-medium text-gray-700">
                    Kéo thả hoặc click để tải lên
                  </p>
                  <p className="text-xs text-gray-500">
                    Hỗ trợ PNG, JPG, JPEG, WEBP (Tối đa 5MB)
                  </p>
                </div>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">
                    Hoặc
                  </span>
                </div>
              </div>

              <Button
                variant="secondary"
                className="w-full shadow-none"
                onClick={startCamera}
                disabled={!isHealthy || isScanning}
              >
                <Camera className="mr-2 h-4 w-4" />
                Chụp ảnh từ camera
              </Button>
            </div>
          )}
        </div>

        {!isCameraOpen && (
          <div>
            {preview && (
              <div className="flex justify-end gap-2 px-6">
                <Button
                  variant="secondary"
                  className="w-full shadow-none"
                  onClick={openDropzone}
                >
                  Chọn ảnh khác
                </Button>
                <Button
                  variant="secondary"
                  className="w-full shadow-none"
                  onClick={startCamera}
                  disabled={!isHealthy || isScanning}
                >
                  Chụp ảnh khác
                </Button>
              </div>
            )}
            <div className="flex justify-end gap-2 p-6">
              <button
                onClick={() => onOpenChange(false)}
                className="rounded-md px-4 py-2 text-sm font-medium text-gray-500 hover:bg-gray-100"
              >
                Hủy
              </button>
              <button
                onClick={handleProcess}
                disabled={!isHealthy || !file || isScanning}
                className="flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
              >
                {isScanning ? (
                  <Spinner className="h-4 w-4" />
                ) : (
                  <FileText className="h-4 w-4" />
                )}
                {isScanning ? 'Đang xử lý...' : 'Xử lý hóa đơn'}
              </button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

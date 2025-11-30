import { Button } from '@/components/ui/button'
import { CircleStop, Mic } from 'lucide-react'

interface VoiceRecordingViewProps {
  isRecording: boolean
  isBlocked: boolean
  duration: number
  onStartRecording: () => void
  onStopRecording: () => void
  onClose: () => void
  isHealthy: boolean
}

export function VoiceRecordingView({
  isRecording,
  isBlocked,
  duration,
  onStartRecording,
  onStopRecording,
  onClose,
  isHealthy,
}: VoiceRecordingViewProps) {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="flex w-full flex-col items-center gap-8">
      <div className="flex flex-col items-center gap-4">
        <div
          className={`relative flex h-32 w-32 items-center justify-center rounded-full border-2 transition-colors ${
            isRecording
              ? 'border-red-500 bg-red-500/10'
              : 'border-pink-200 bg-pink-50'
          }`}
        >
          {isRecording && (
            <div className="absolute inset-0 animate-ping rounded-full bg-red-500 opacity-20"></div>
          )}
          <Mic
            className={`h-12 w-12 ${
              isRecording ? 'text-red-500' : 'text-pink-400'
            }`}
          />
        </div>

        <div className="flex flex-col items-center gap-1">
          <span className="text-3xl font-bold tabular-nums">
            {formatTime(duration)}
          </span>
          <span className="text-sm text-gray-400">
            {isRecording ? 'Đang ghi âm...' : 'Bắt đầu ghi âm'}
          </span>
        </div>
      </div>

      <div className="grid w-full grid-cols-2 gap-4">
        <Button
          variant={isRecording ? 'destructive' : 'default'}
          className="h-12 w-full gap-2 shadow-none"
          onClick={isRecording ? onStopRecording : onStartRecording}
          disabled={isBlocked || !isHealthy}
        >
          {isRecording ? (
            <CircleStop className="h-4 w-4" />
          ) : (
            <Mic className="h-4 w-4" />
          )}
          {isRecording ? 'Dừng lại' : 'Bắt đầu'}
        </Button>

        <Button
          variant="outline"
          className="h-12 w-full gap-2 shadow-none"
          onClick={onClose}
        >
          Đóng
        </Button>
      </div>
    </div>
  )
}

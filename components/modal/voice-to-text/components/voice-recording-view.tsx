import { Button } from '@/components/ui/button'
import { Mic, Square } from 'lucide-react'

interface VoiceRecordingViewProps {
  isRecording: boolean
  isBlocked: boolean
  onStartRecording: () => void
  onStopRecording: () => void
}

export function VoiceRecordingView({
  isRecording,
  isBlocked,
  onStartRecording,
  onStopRecording,
}: VoiceRecordingViewProps) {
  return (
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
          onClick={isRecording ? onStopRecording : onStartRecording}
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
  )
}

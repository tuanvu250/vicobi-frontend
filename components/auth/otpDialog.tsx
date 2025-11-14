'use client'

import type React from 'react'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp'
import { Card } from '@/components/ui/card'
import { useAuth } from '@/hooks/useAuth'
import { useRouter } from 'next/navigation'

interface OTPDialogProps {
  isOpen: boolean
  onClose: () => void
  email?: string
}

export function OTPDialog({
  isOpen,
  onClose,
  email = 'user@example.com',
}: OTPDialogProps) {
  const router = useRouter()
  const [otp, setOtp] = useState<string>('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { requestOtp, verifyOtp, isVerifyingOTP, clearError } = useAuth()

  const handleSubmit = (e: React.FormEvent) => {
    clearError()
    e.preventDefault()
    setError('')

    if (otp.length !== 6) {
      setError('Vui lòng nhập mã OTP hợp lệ.')
      return
    }
    verifyOtp({ email, code: otp }, {
      onSuccess: () => {
        setOtp('')
        onClose()
        router.push('/auth/login')
      },
      onError: (err) => {
        setOtp('')
      }
    }) 
    setOtp('')
  }

  const handleClose = () => {
    setOtp('')
    setError('')
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <Card className="w-full max-w-md border-border bg-card p-8 shadow-lg">
        {/* Header */}
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-foreground">
            Xác thực mã OTP
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Chúng tôi đã gửi OTP đến{' '}
            <span className="font-semibold text-foreground">{email}</span>
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* OTP Input */}
          <div className="flex justify-center">
            <InputOTP
              maxLength={6}
              value={otp}
              onChange={(value) => {
                setOtp(value)
                setError('')
              }}
            >
              <InputOTPGroup className="gap-3">
                {[0, 1, 2, 3, 4, 5].map((index) => (
                  <InputOTPSlot
                    key={index}
                    index={index}
                    className="h-12 w-12 rounded-md border-2 border-border bg-background text-center text-lg font-semibold text-foreground placeholder-muted-foreground transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                ))}
              </InputOTPGroup>
            </InputOTP>
          </div>

          {/* Error Message */}
          {error && (
            <div className="rounded-md bg-destructive/10 p-3 text-center text-sm text-destructive">
              {error}
            </div>
          )}

          {/* Info Text */}
          <p className="text-center text-xs text-muted-foreground">
            Không nhận được mã? Vui lòng kiểm tra thư mục spam hoặc thử gửi lại.
          </p>

          {/* Buttons */}
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting || isVerifyingOTP}
              className="flex-1 bg-transparent"
            >
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={otp.length !== 6 || isSubmitting || isVerifyingOTP}
              className="flex-1"
            >
              {isSubmitting || isVerifyingOTP
                ? 'Đang xác thực...'
                : 'Xác thực OTP'}
            </Button>
          </div>
        </form>

        {/* Resend Link */}
        <button
          type="button"
          onClick={() => {
            requestOtp(email)
            setError('')
          }}
          className="mt-4 w-full text-center text-sm font-medium text-primary transition-colors hover:text-primary/80"
        >
          Gửi lại mã OTP
        </button>
      </Card>
    </div>
  )
}

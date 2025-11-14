'use client'

import type React from 'react'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useRouter } from 'next/navigation'
import { createResetToken } from '@/lib/utils/encryption'

interface ForgotPasswordDialogProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (email: string) => void | Promise<void>
  isLoading?: boolean
}

export function ForgotPasswordDialog({
  isOpen,
  onClose,
  onSubmit,
  isLoading = false,
}: ForgotPasswordDialogProps) {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!email || !emailRegex.test(email)) {
      setError('Vui lòng nhập địa chỉ email hợp lệ.')
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit(email)
      setSuccess('Mã OTP đã được gửi đến email của bạn.')

      const resetToken = createResetToken(email)

      setTimeout(() => {
        handleClose()
        router.push(`/auth/reset-password?token=${resetToken}`)
      }, 2000)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Đã có lỗi xảy ra. Vui lòng thử lại.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    setEmail('')
    setError('')
    setSuccess('')
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <Card className="w-full max-w-md border-border bg-card p-8 shadow-lg">
        {/* Header */}
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-foreground">Quên mật khẩu</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Nhập email của bạn để nhận mã OTP đặt lại mật khẩu.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email Input */}
          <div className="space-y-2">
            <Label
              htmlFor="forgot-email"
              className="text-sm font-medium text-foreground"
            >
              Email
            </Label>
            <Input
              id="forgot-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setError('')
              }}
              disabled={isSubmitting || isLoading}
              className="h-10 border-border bg-background text-foreground placeholder-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary/50"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="rounded-md bg-destructive/10 p-3 text-center text-sm text-destructive">
              {error}
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="rounded-md bg-green-500/10 p-3 text-center text-sm text-green-600">
              {success}
            </div>
          )}

          {/* Info Text */}
          <p className="text-center text-xs text-muted-foreground">
            Nếu email của bạn tồn tại trong hệ thống, bạn sẽ nhận được mã OTP
            đặt lại mật khẩu.
          </p>

          {/* Buttons */}
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting || isLoading}
              className="flex-1 bg-transparent"
            >
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={!email || isSubmitting || isLoading || !!success}
              className="flex-1"
            >
              {isSubmitting || isLoading ? 'Đang gửi...' : 'Gửi mã OTP'}
            </Button>
          </div>
        </form>

        {/* Back to Login Link */}
        <button
          type="button"
          onClick={() => {
            handleClose()
            router.push('/auth/login')
          }}
          className="mt-4 w-full text-center text-sm font-medium text-primary transition-colors hover:text-primary/80"
        >
          Quay lại đăng nhập
        </button>
      </Card>
    </div>
  )
}

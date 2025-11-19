'use client'
import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/hooks/useAuth'
import { createResetToken } from '@/lib/utils/encryption'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const SendEmailGetOTP = () => {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const { forgotPassword, isRequestingOTP } = useAuth()

  const handleRequesOTP = async () => {
    setError('')
    setSuccess('')

    if (!email || !REGEX_EMAIL.test(email)) {
      setError('Vui lòng nhập email hợp lệ')
      return
    }

    forgotPassword(
      { email },
      {
        onSuccess: () => {
          const resetToken = createResetToken(email)
          if (!resetToken) {
            setError('Đã có lỗi xảy ra. Vui lòng thử lại.')
            return
          }
          setSuccess('Mã OTP đã được gửi đến email của bạn!')
          setTimeout(() => {
            router.push(`/auth/reset-password?token=${resetToken}`)
          }, 2000)
        },
        onError: () => {
          setError('Đã có lỗi xảy ra. Vui lòng thử lại.')
        },
      },
    )
  }

  return (
    <div className="flex min-w-[350px] flex-1 items-center justify-center">
      <div className="flex w-full flex-col gap-8">
        <div className="flex justify-center gap-2 md:justify-start">
          <Link
            href="/auth/login"
            className="flex items-center gap-2 hover:underline"
          >
            <ArrowLeft size={16} />
            Quay lại trang chủ
          </Link>
        </div>
        {/* Header */}
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground">Quên mật khẩu</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Nhập email của bạn để nhận mã OTP
          </p>
        </div>
        {/* Form */}
        <form
          className="space-y-6"
          onSubmit={(e) => {
            e.preventDefault()
            handleRequesOTP()
          }}
        >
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
              type="text"
              value={email}
              onChange={(e) => {
                const value = e.target.value
                setEmail(value)
                if (value && !REGEX_EMAIL.test(value)) {
                  setError('Email không hợp lệ')
                } else {
                  setError('')
                }
              }}
              disabled={isRequestingOTP}
              className="h-10"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="rounded-md bg-red-500/10 p-3 text-center text-sm text-red-500">
              {error}
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-3">
            <Button
              type="submit"
              disabled={isRequestingOTP || !!error || !email || !!success}
              className="flex-1"
            >
              {success ? (
                <span className="text-sm text-white">{success}</span>
              ) : isRequestingOTP ? (
                <span className="text-sm text-white">{success}</span>
              ) : (
                'Gửi mã OTP'
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
export default SendEmailGetOTP

'use client'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '../ui/input-otp'
import { Button } from '../ui/button'
import { Suspense, useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Skeleton } from '../ui/skeleton'
import { useRouter, useSearchParams } from 'next/navigation'
import { verifyResetToken } from '@/lib/utils/encryption'
import { useAuth } from '@/hooks/useAuth'

function OTPFormContent() {
  const [otp, setOtp] = useState<string>('')
  const [error, setError] = useState('')
  const [email, setEmail] = useState('')
  const router = useRouter()
  const searchParams = useSearchParams()

  const { requestOtp, verifyOtp, isVerifyingOTP, clearError } = useAuth()

  useEffect(() => {
    const token = searchParams.get('token')

    if (!token) {
      router.push('/auth/login')
      return
    }

    const result = verifyResetToken(token || '')

    if (!result) {
      router.push('/auth/login')
      return
    }

    setEmail(result.email)
  }, [searchParams, router])

  const handleSubmit = (e: React.FormEvent) => {
    clearError()
    e.preventDefault()
    setError('')
    if (otp.length !== 6) {
      setError('Vui lòng nhập mã OTP hợp lệ.')
      return
    }
    verifyOtp(
      { email, code: otp },
      {
        onSuccess: () => {
          setOtp('')
          router.push('/auth/login')
        },
        onError: () => {
          setOtp('')
        },
      },
    )
    setOtp('')
  }

  return (
    <div className="flex min-w-[450px] flex-col gap-8 p-6 md:p-10">
      <div className="flex justify-center gap-2 md:justify-start">
        <Link
          href="/auth/login"
          className="flex items-center gap-2 hover:underline"
        >
          <ArrowLeft size={16} />
          Quay lại đăng nhập
        </Link>
      </div>
      <div className="flex flex-1 items-center justify-center">
        <div className="w-full max-w-xs">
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
                      className="h-12 w-12 rounded-md border-2 border-border bg-zinc-50/50 text-center text-lg font-semibold text-foreground placeholder-muted-foreground transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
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
              Không nhận được mã? Vui lòng kiểm tra thư mục spam hoặc thử gửi
              lại.
            </p>

            {/* Buttons */}
            <div className="flex gap-3">
              <Button
                type="submit"
                disabled={otp.length !== 6 || isVerifyingOTP}
                className="flex-1"
              >
                {isVerifyingOTP ? 'Đang xác thực...' : 'Xác thực OTP'}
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
            className="mt-4 w-full text-center text-sm font-medium text-primary transition-colors hover:underline"
          >
            Gửi lại mã OTP
          </button>
        </div>
      </div>
    </div>
  )
}

function OTPFormSkeleton() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-center">
            <Skeleton className="mx-auto h-8 w-48" />
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
    </div>
  )
}

export default function OTPForm() {
  return (
    <Suspense fallback={<OTPFormSkeleton />}>
      <OTPFormContent />
    </Suspense>
  )
}

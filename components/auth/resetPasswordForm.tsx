'use client'
import { Button } from '../ui/button'
import { PasswordInput } from '../ui/password-input'
import Link from 'next/link'
import z from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useAuth } from '@/hooks/useAuth'
import { Suspense, useEffect, useState } from 'react'
import { Field, FieldDescription, FieldLabel } from '../ui/field'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '../ui/input-otp'
import { useRouter, useSearchParams } from 'next/navigation'
import { verifyResetToken } from '@/lib/utils/encryption'
import { ArrowLeft } from 'lucide-react'
import { REGEX_PASSWORD } from '@/utils/const/regex'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Skeleton } from '../ui/skeleton'
import { PasswordRequirement } from './passwordRequirement'

const ResetSchema = z
  .object({
    password: z
      .string()
      .min(8, { message: 'Mật khẩu phải có ít nhất 8 ký tự' })
      .refine((val) => /[A-Z]/.test(val), {
        message: 'Mật khẩu phải có ít nhất một chữ cái viết hoa',
      })
      .refine((val) => /[0-9]/.test(val), {
        message: 'Mật khẩu phải có ít nhất một chữ số',
      })
      .refine((val) => REGEX_PASSWORD.test(val), {
        message: 'Mật khẩu phải có ít nhất một ký tự đặc biệt',
      }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp',
    path: ['confirmPassword'],
  })

type ResetFormData = z.infer<typeof ResetSchema>

function ResetPasswordFormSkeleton() {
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

function ResetPasswordFormContent() {
  const { renewPassword, isResettingPassword } = useAuth()
  const [otp, setOtp] = useState<string>('')
  const [error, setError] = useState('')
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState('')

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ResetFormData>({
    resolver: zodResolver(ResetSchema),
    mode: 'onChange',
    reValidateMode: 'onChange',
  })

  useEffect(() => {
    const token = searchParams.get('token')

    if (!token) {
      router.push('/')
      return
    }

    const result = verifyResetToken(token || '')

    if (!result) {
      router.push('/')
      return
    }

    setEmail(result.email)
  }, [searchParams, router])

  const onSubmit = async (data: ResetFormData) => {
    if (otp.length !== 6) {
      setError('Vui lòng nhập mã OTP hợp lệ.')
      return
    }

    try {
      console.log('Resetting password for', email, 'with OTP', otp)
      await renewPassword({
        email,
        code: otp,
        newPassword: data.password,
      })
    } catch (err) {
      console.error('Error resetting password:', err)
    }
  }

  return (
    <div className="flex flex-col gap-4 p-6 md:p-10">
      <div className="flex justify-center gap-2 md:justify-start">
        <Link href="/" className="flex items-center gap-2 hover:underline">
          <ArrowLeft size={16} />
          Quay lại trang chủ
        </Link>
      </div>
      <div className="flex flex-1 items-center justify-center">
        <div className="w-full max-w-xs">
          <form
            className="flex flex-col gap-6"
            onSubmit={handleSubmit(onSubmit)}
          >
            <div className="flex flex-col items-center gap-2 text-center">
              <h1 className="text-2xl font-bold">Chào mừng trở lại</h1>
              <p className="text-balance text-sm text-muted-foreground">
                Xác thực OTP và đặt lại mật khẩu của bạn.
              </p>
            </div>
            <div className="grid gap-6">
              {/* OTP */}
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

              {/* Password */}
              <Field>
                <FieldLabel htmlFor="password">Mật khẩu mới</FieldLabel>
                <PasswordInput
                  id="password"
                  className="border-border"
                  disabled={isResettingPassword}
                  {...register('password')}
                />

                {/* Password requirements checklist */}
                <div className="mt-2 grid grid-cols-2 space-y-1 text-xs">
                  <PasswordRequirement
                    met={watch('password')?.length >= 8}
                    text="Ít nhất 8 ký tự"
                  />
                  <PasswordRequirement
                    met={/[A-Z]/.test(watch('password') || '')}
                    text="Có chữ cái viết hoa"
                  />
                  <PasswordRequirement
                    met={/[0-9]/.test(watch('password') || '')}
                    text="Có chữ số"
                  />
                  <PasswordRequirement
                    met={REGEX_PASSWORD.test(watch('password') || '')}
                    text="Có ký tự đặc biệt"
                  />
                </div>
              </Field>

              {/* Confirm Password */}
              <Field>
                <FieldLabel htmlFor="confirm-password">
                  Xác nhận mật khẩu
                </FieldLabel>
                <PasswordInput
                  id="confirm-password"
                  className="border-border"
                  disabled={isResettingPassword}
                  {...register('confirmPassword')}
                />
                {errors.confirmPassword && (
                  <FieldDescription className="text-destructive">
                    {errors.confirmPassword.message}
                  </FieldDescription>
                )}
              </Field>
              <Button
                type="submit"
                className="w-full"
                disabled={isResettingPassword}
              >
                {isResettingPassword ? 'Đang cập nhật...' : 'Xác nhận'}
              </Button>
            </div>
            <div className="text-center text-sm">
              <Link href="/auth/login" className="underline underline-offset-4">
                Quay lại đăng nhập
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default function ResetPasswordForm() {
  return (
    <Suspense fallback={<ResetPasswordFormSkeleton />}>
      <ResetPasswordFormContent />
    </Suspense>
  )
}

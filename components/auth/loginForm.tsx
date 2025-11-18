'use client'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import { Label } from '../ui/label'
import { PasswordInput } from '../ui/password-input'
import Link from 'next/link'
import z from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useAuth } from '@/hooks/useAuth'
import { useEffect, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { useUserProfile } from '@/hooks/useUsers'
import { useRouter } from 'next/navigation'
import { REGEX_EMAIL } from '@/utils/const/regex'
import { FieldDescription } from '../ui/field'
import { createResetToken } from '@/lib/utils/encryption'

const LoginSchema = z.object({
  email: z
    .string()
    .min(1, { message: 'Email là bắt buộc' })
    .regex(REGEX_EMAIL, { message: 'Email không hợp lệ' }),
  password: z.string().min(1, { message: 'Mật khẩu là bắt buộc' }),
})

type LoginFormData = z.infer<typeof LoginSchema>

export default function LoginPage() {
  const router = useRouter()
  const { data: UserProfileResponse, refetch } = useUserProfile()

  const { login, isLoggingIn, clearError, forgotPassword, isResendingOTP } =
    useAuth()
  const [isForgotPass, setIsForgotPass] = useState(false)
  const [email, setEmail] = useState<string>('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(LoginSchema),
  })

  useEffect(() => {
    if (UserProfileResponse?.isSuccess) {
      router.push('/dashboard')
    }
  }, [UserProfileResponse, router])

  const onSubmit = async (data: LoginFormData) => {
    clearError()
    login({ email: data.email, password: data.password })
    refetch()
  }

  const handleRequesOTP = async () => {
    clearError()
    setError('')
    setSuccess('')
    forgotPassword(
      { email },
      {
        onSuccess: () => {
          setSuccess('Mã OTP đã được gửi đến email của bạn.')
          const resetToken = createResetToken(email)
          setTimeout(() => {
            setIsForgotPass(false)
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
    <div className="flex min-w-[450px] flex-col gap-8 p-6 md:p-10">
      <div className="flex justify-center gap-2 md:justify-start">
        <Link href="/" className="flex items-center gap-2 hover:underline">
          <ArrowLeft size={16} />
          Quay lại trang chủ
        </Link>
      </div>
      {!isForgotPass ? (
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <form
              className="flex flex-col gap-8"
              onSubmit={handleSubmit(onSubmit)}
            >
              {/* Title */}
              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="text-2xl font-bold">Chào mừng trở lại</h1>
              </div>
              {/* Email */}
              <div className="grid gap-6">
                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="text" {...register('email')} />
                  {errors.email && (
                    <FieldDescription className="text-sm text-red-500">
                      {errors.email.message}
                    </FieldDescription>
                  )}
                </div>
                <div className="grid gap-2">
                  <div className="flex items-center">
                    <Label htmlFor="password">Mật khẩu</Label>
                    <a
                      onClick={() => setIsForgotPass(true)}
                      className="ml-auto text-sm underline-offset-4 hover:underline"
                    >
                      Quên mật khẩu?
                    </a>
                  </div>
                  <PasswordInput id="password" {...register('password')} />
                  {errors.password && (
                    <p className="text-sm text-red-500">
                      {errors.password.message}
                    </p>
                  )}
                </div>
                <Button type="submit" className="w-full" disabled={isLoggingIn}>
                  {isLoggingIn ? 'Đang đăng nhập...' : 'Đăng nhập'}
                </Button>
              </div>
              {/* Button */}
              <div className="text-center text-sm">
                Không có tài khoản?{' '}
                <Link
                  href="/auth/register"
                  className="underline underline-offset-4"
                >
                  Đăng ký
                </Link>
              </div>
            </form>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <div className="mb-8 text-center">
              <h2 className="text-2xl font-bold text-foreground">
                Quên mật khẩu
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Nhập email của bạn để nhận mã OTP đặt lại mật khẩu.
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
                    if (value === '' || REGEX_EMAIL.test(value)) {
                      setEmail(value)
                      setError('')
                    } else {
                      setError('Email không hợp lệ')
                      setEmail(value)
                    }
                  }}
                  disabled={isResendingOTP}
                  className="h-10"
                />
              </div>

              {/* Error Message */}
              {error && (
                <div className="rounded-md bg-red-500/10 p-3 text-center text-sm text-red-500">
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
              <p className="text-center text-xs">
                Nếu email của bạn tồn tại trong hệ thống, bạn sẽ nhận được mã
                OTP đặt lại mật khẩu.
              </p>

              {/* Buttons */}
              <div className="flex gap-3">
                <Button
                  type="submit"
                  disabled={isResendingOTP || !!error}
                  className="flex-1"
                >
                  {isResendingOTP ? 'Đang gửi...' : 'Gửi mã OTP'}
                </Button>
              </div>
            </form>

            {/* Back to Login Link */}
            <button
              type="button"
              onClick={() => {
                setIsForgotPass(false)
                setError('')
                setSuccess('')
              }}
              className="mt-4 w-full text-center text-sm font-medium transition-colors hover:underline"
            >
              Quay lại đăng nhập
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

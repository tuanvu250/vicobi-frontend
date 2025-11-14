'use client'
import Image from 'next/image'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import { Label } from '../ui/label'
import { PasswordInput } from '../ui/password-input'
import Link from 'next/link'
import z from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useAuth } from '@/hooks/useAuth'
import { Alert } from '../ui/alert'
import { ForgotPasswordDialog } from './forgotPasswordDialog'
import { useState } from 'react'
import { OTPDialog } from './otpDialog'

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const LoginSchema = z.object({
  email: z
    .string()
    .min(1, { message: 'Email là bắt buộc' })
    .regex(REGEX_EMAIL, { message: 'Email không hợp lệ' }),
  password: z.string().min(1, { message: 'Mật khẩu là bắt buộc' }),
})

type LoginFormData = z.infer<typeof LoginSchema>

export default function LoginPage() {
  const {
    login,
    isLoggingIn,
    loginError,
    clearError,
    forgotPassword,
    isResendingOTP
  } = useAuth()
  const [isForgotPass, setIsForgotPass] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(LoginSchema),
  })

  const onSubmit = async (data: LoginFormData) => {
    clearError()
    login({ email: data.email, password: data.password })
  }

  const handleRequesOTP = async (email: string) => {
    try {
      forgotPassword({ email })
    } catch (error) {
      console.error('Error requesting OTP:', error)
    }  
  }

  return (
    <div className="flex flex-col gap-4 p-6 md:p-10">
      <div className="flex justify-center gap-2 md:justify-start">
        <a href="/" className="flex items-center gap-2 font-medium">
          <div className="flex size-6 items-center justify-center rounded-md text-primary-foreground">
            <Image src="/logo.png" alt="Logo" width={24} height={24} />
          </div>
          Vicobi.
        </a>
      </div>
      <div className="flex flex-1 items-center justify-center">
        <div className="w-full max-w-xs">
          <form
            className="flex flex-col gap-6"
            onSubmit={handleSubmit(onSubmit)}
          >
            {loginError && <Alert variant="destructive">{loginError}</Alert>}
            <div className="flex flex-col items-center gap-2 text-center">
              <h1 className="text-2xl font-bold">Chào mừng trở lại</h1>
              <p className="text-balance text-sm text-muted-foreground">
                Nhập email của bạn bên dưới để đăng nhập
              </p>
            </div>
            <div className="grid gap-6">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="text"
                  className="border-border"
                  {...register('email')}
                />
                {errors.email && (
                  <p className="text-sm text-red-500">{errors.email.message}</p>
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
                <PasswordInput
                  id="password"
                  className="border-border"
                  {...register('password')}
                />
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
      <ForgotPasswordDialog
        isOpen={isForgotPass}
        onClose={() => setIsForgotPass(false)}
        onSubmit={handleRequesOTP}
        isLoading={isResendingOTP}
      />
    </div>
  )
}

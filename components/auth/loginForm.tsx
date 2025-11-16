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
import { Alert } from '../ui/alert'
import { ForgotPasswordDialog } from './forgotPasswordDialog'
import { useEffect, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { useUserProfile } from '@/hooks/useUsers'
import { useRouter } from 'next/navigation'
import { REGEX_EMAIL } from '@/utils/const/regex'
import { FieldDescription } from '../ui/field'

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

  const {
    login,
    isLoggingIn,
    loginError,
    clearError,
    forgotPassword,
    isResendingOTP,
  } = useAuth()
  const [isForgotPass, setIsForgotPass] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(LoginSchema),
  })

  useEffect(() => {
    if (UserProfileResponse?.isSuccess) {
      router.push('/')
    }
  }, [UserProfileResponse, router])

  const onSubmit = async (data: LoginFormData) => {
    clearError()
    login({ email: data.email, password: data.password })
    refetch()
  }

  const handleRequesOTP = async (email: string) => {
    try {
      forgotPassword({ email })
    } catch (error) {
      console.error('Error requesting OTP:', error)
    }
  }

  return (
    <div className="flex min-w-[450px] flex-col gap-8 p-6 md:p-10">
      <div className="flex justify-center gap-2 md:justify-start">
        <Link href="/" className="flex items-center gap-2 hover:underline">
          <ArrowLeft size={16} />
          Quay lại trang chủ
        </Link>
      </div>
      <div className="flex flex-1 items-center justify-center">
        <div className="w-full max-w-xs">
          <form
            className="flex flex-col gap-8"
            onSubmit={handleSubmit(onSubmit)}
          >
            {loginError && <Alert variant="destructive">{loginError}</Alert>}
            {/* Title */}
            <div className="flex flex-col items-center gap-2 text-center">
              <h1 className="text-2xl font-bold">Chào mừng trở lại</h1>
              <p className="text-balance text-sm text-muted-foreground">
                Nhập email của bạn bên dưới để đăng nhập
              </p>
            </div>
            {/* Email */}
            <div className="grid gap-6">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="text"
                  {...register('email')}
                />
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
      <ForgotPasswordDialog
        isOpen={isForgotPass}
        onClose={() => setIsForgotPass(false)}
        onSubmit={handleRequesOTP}
        isLoading={isResendingOTP}
      />
    </div>
  )
}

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
import { toast } from 'sonner'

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
  const [isLoggined, setIsLoggined] = useState(false)
  const {
    data: UserProfileResponse,
    isLoading: isUserLoading,
    isFetching: isUserFetching,
    refetch,
    isError: isUserError,
    error: userError,
  } = useUserProfile()

  const { login, isLoggingIn, clearError } = useAuth()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(LoginSchema),
  })

  useEffect(() => {
    if (UserProfileResponse?.isSuccess) {
      toast.success('Đăng nhập thành công!')
      router.push('/services/wallet')
    }
  }, [UserProfileResponse, router])

  useEffect(() => {
    if (isUserError && isLoggined) {
      const error = userError as unknown
      const isUserNotFoundError =
        error &&
        typeof error === 'object' &&
        'error' in error &&
        error.error &&
        typeof error.error === 'object' &&
        'message' in error.error &&
        error.error.message === 'Người dùng không tồn tại.'

      if (!isUserNotFoundError) {
        toast.error('Đăng nhập thất bại vui lòng kiểm tra máy chủ')
      }
    }
  }, [isUserError, isLoggined, userError])

  const onSubmit = async (data: LoginFormData) => {
    clearError()
    login(
      { email: data.email, password: data.password },
      {
        onSuccess: () => {
          setIsLoggined(true)
          refetch()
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
                    onClick={() => router.push('/auth/forgot-password')}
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
              <Button
                type="submit"
                className="w-full"
                disabled={
                  isLoggingIn ||
                  (isLoggined && (isUserLoading || isUserFetching))
                }
              >
                {isLoggingIn ||
                (isLoggined && (isUserLoading || isUserFetching))
                  ? 'Đang đăng nhập...'
                  : 'Đăng nhập'}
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
    </div>
  )
}

'use client'
import Image from 'next/image'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '../ui/field'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import { PasswordInput } from '../ui/password-input'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { OTPDialog } from './otpDialog'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'

export const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const REGEX_PASSWORD = /[~!@#$%^&*()_\-=+\\[{}\]\\|:;/?.,]/

// Define the Zod schema for form validation
const RegisterSchema = z
  .object({
    email: z
      .string()
      .min(1, { message: 'Email là bắt buộc' })
      .regex(REGEX_EMAIL, { message: 'Email không hợp lệ' }),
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

type RegisterFormData = z.infer<typeof RegisterSchema>

export default function RegisterPage() {
  const {
    register: signUp,
    isRegistering,
    registerSuccess,
    registerError,
    resetRegisterState,
    clearError,
  } = useAuth()

  // State OTP
  const [isOTPDialogOpen, setIsOTPDialogOpen] = useState(false)
  const [emailForOTP, setEmailForOTP] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch, // Thêm watch để theo dõi giá trị
  } = useForm<RegisterFormData>({
    resolver: zodResolver(RegisterSchema),
    mode: 'onChange', // ← Validate khi onChange
    reValidateMode: 'onChange', // ← Re-validate khi onChange
  })

  const onSubmit = (data: RegisterFormData) => {
    clearError()
    signUp({ email: data.email, password: data.password })
    setEmailForOTP(data.email)
  }

  useEffect(() => {
    if (registerSuccess) {
      setIsOTPDialogOpen(true)
    }
  }, [registerSuccess])

  useEffect(() => {
    return () => {
      resetRegisterState()
    }
  }, [resetRegisterState])

  const handleCloseOTPDialog = () => {
    setIsOTPDialogOpen(false)
    resetRegisterState()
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
            <FieldGroup>
              <div className="flex flex-col items-center gap-1 text-center">
                <h1 className="text-2xl font-bold">Tạo tài khoản</h1>
                <p className="text-balance text-sm text-muted-foreground">
                  Nhập thông tin của bạn để tạo tài khoản mới.
                </p>
              </div>

              {/* Hiển thị lỗi từ API */}
              {registerError && (
                <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                  {registerError}
                </div>
              )}

              {/* Email */}
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="text"
                  className="border-border"
                  disabled={isRegistering}
                  {...register('email')}
                />
                {errors.email && (
                  <FieldDescription className="text-destructive">
                    {errors.email.message}
                  </FieldDescription>
                )}
              </Field>

              {/* Password */}
              <Field>
                <FieldLabel htmlFor="password">Mật khẩu</FieldLabel>
                <PasswordInput
                  id="password"
                  className="border-border"
                  disabled={isRegistering}
                  {...register('password')}
                />
                
                {/* Password requirements checklist */}
                <div className="mt-2 space-y-1 text-xs">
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
                  disabled={isRegistering}
                  {...register('confirmPassword')}
                />
                {errors.confirmPassword && (
                  <FieldDescription className="text-destructive">
                    {errors.confirmPassword.message}
                  </FieldDescription>
                )}
              </Field>

              <Field>
                <Button type="submit" disabled={isRegistering}>
                  {isRegistering ? 'Đang đăng ký...' : 'Đăng ký'}
                </Button>
              </Field>
            </FieldGroup>

            <div className="text-center text-sm">
              Đã có tài khoản?{' '}
              <Link href="/auth/login" className="underline underline-offset-4">
                Đăng nhập
              </Link>
            </div>
          </form>
        </div>
      </div>

      <OTPDialog
        isOpen={isOTPDialogOpen}
        onClose={handleCloseOTPDialog}
        email={emailForOTP}
      />
    </div>
  )
}

// Component hiển thị yêu cầu mật khẩu
export function PasswordRequirement({ met, text }: { met: boolean; text: string }) {
  return (
    <div className="flex items-center gap-2">
      <div
        className={`flex size-4 items-center justify-center rounded-full ${
          met ? 'bg-green-500' : 'bg-muted'
        }`}
      >
        {met && (
          <svg
            className="size-3 text-white"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path d="M5 13l4 4L19 7" />
          </svg>
        )}
      </div>
      <span className={met ? 'text-green-600' : 'text-muted-foreground'}>
        {text}
      </span>
    </div>
  )
}

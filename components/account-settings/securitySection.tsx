import { REGEX_PASSWORD } from '@/utils/const/regex'
import { PasswordRequirement } from '../auth/registerForm'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../ui/card'

import { Label } from '../ui/label'
import { PasswordInput } from '../ui/password-input'
import z from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAuth } from '@/hooks/useAuth'
import { useDeleteUserProfile } from '@/hooks/useUsers'

const ResetSchema = z
  .object({
    currentPassword: z.string().min(1, { message: 'Mật khẩu cũ là bắt buộc' }),
    newPassword: z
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
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp',
    path: ['confirmPassword'],
  })

type ResetFormData = z.infer<typeof ResetSchema>

export function SecuritySection() {
  const { changePassword, isChangingPassword } = useAuth()
  const {mutate: deleteProfile} = useDeleteUserProfile()

  const { register, handleSubmit, watch } = useForm<ResetFormData>({
    resolver: zodResolver(ResetSchema),
    mode: 'onChange',
    reValidateMode: 'onChange',
  })

  const onSubmit = (data: ResetFormData) => {
    changePassword({
      oldPassword: data.currentPassword,
      newPassword: data.newPassword,
    })
  }

  const handleDeleteProfile = () => {
    deleteProfile()
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-balance text-2xl font-semibold">
          Cài đặt tài khoản
        </h1>
      </div>

      <Card>
        <CardContent className="space-y-4 p-6">
          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-1">
              <h2 className="text-lg font-medium">Đổi mật khẩu</h2>
              <p className="text-sm text-muted-foreground">
                Đặt mật khẩu mạnh để bảo vệ tài khoản của bạn.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="currentPassword">Mật khẩu cũ</Label>
              <PasswordInput
                id="currentPassword"
                {...register('currentPassword')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="newPassword">Mật khẩu mới</Label>
              <PasswordInput id="newPassword" {...register('newPassword')} />
              {/* Password requirements checklist */}
              <div className="mt-2 space-y-1 text-xs">
                <PasswordRequirement
                  met={watch('newPassword')?.length >= 8}
                  text="Ít nhất 8 ký tự"
                />
                <PasswordRequirement
                  met={/[A-Z]/.test(watch('newPassword') || '')}
                  text="Có chữ cái viết hoa"
                />
                <PasswordRequirement
                  met={/[0-9]/.test(watch('newPassword') || '')}
                  text="Có chữ số"
                />
                <PasswordRequirement
                  met={REGEX_PASSWORD.test(watch('newPassword') || '')}
                  text="Có ký tự đặc biệt"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Xác nhận mật khẩu mới</Label>
              <PasswordInput
                id="confirmPassword"
                {...register('confirmPassword')}
              />
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={isChangingPassword}>
                {isChangingPassword ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Khóa tài khoản</CardTitle>
          <CardDescription>
            Khóa tài khoản sẽ mất quyền truy cập ngay lập tức
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            variant="destructive"
            className="ml-auto"
            onClick={handleDeleteProfile}
          >
            Khóa tài khoản
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

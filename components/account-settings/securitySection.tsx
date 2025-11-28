'use client'
import { REGEX_PASSWORD } from '@/utils/const/regex'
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
import { PasswordRequirement } from '../auth/passwordRequirement'
import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Switch } from '../ui/switch'
import { useNotification, useUpdateNotification } from '@/hooks/useNotification'
import { Bell } from 'lucide-react'
import { formatDate } from '@/utils/date/formatDate'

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
  const { mutate: deleteProfile } = useDeleteUserProfile()
  const [isPasswordSectionOpen, setIsPasswordSectionOpen] = useState(false)
  const [isDeleteSectionOpen, setIsDeleteSectionOpen] = useState(false)
  const [isNotificationSectionOpen, setIsNotificationSectionOpen] =
    useState(false)

  const { data: notificationData } = useNotification()
  const { mutate: updateNotification } = useUpdateNotification()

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
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6 p-8"
    >
      <div>
        <h1 className="text-balance text-2xl font-semibold">
          Cài đặt tài khoản
        </h1>
      </div>

      <Card>
        <CardHeader
          className="cursor-pointer transition-colors hover:bg-muted/50"
          onClick={() => setIsPasswordSectionOpen(!isPasswordSectionOpen)}
        >
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Đổi mật khẩu</CardTitle>
              <CardDescription className="mt-1.5">
                Đặt mật khẩu mạnh để bảo vệ tài khoản của bạn.
              </CardDescription>
            </div>
            <motion.div
              animate={{ rotate: isPasswordSectionOpen ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronDown className="h-5 w-5 text-muted-foreground" />
            </motion.div>
          </div>
        </CardHeader>
        <AnimatePresence>
          {isPasswordSectionOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <CardContent className="space-y-4 p-6 pt-0">
                <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
                  <div className="space-y-2">
                    <Label htmlFor="currentPassword">Mật khẩu cũ</Label>
                    <PasswordInput
                      id="currentPassword"
                      {...register('currentPassword')}
                    />
                    {errors.currentPassword && (
                      <p className="text-red-500">
                        {errors.currentPassword.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="newPassword">Mật khẩu mới</Label>
                    <PasswordInput
                      id="newPassword"
                      {...register('newPassword')}
                    />
                    {/* Password requirements checklist */}
                    <div className="mt-2 grid grid-cols-2 space-y-1 text-xs">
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
                    {errors.newPassword && (
                      <p className="text-red-500">
                        {errors.newPassword.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">
                      Xác nhận mật khẩu mới
                    </Label>
                    <PasswordInput
                      id="confirmPassword"
                      {...register('confirmPassword')}
                    />
                    {errors.confirmPassword && (
                      <p className="text-red-500">
                        {errors.confirmPassword.message}
                      </p>
                    )}
                  </div>

                  <div className="flex justify-end">
                    <Button type="submit" disabled={isChangingPassword}>
                      {isChangingPassword
                        ? 'Đang cập nhật...'
                        : 'Cập nhật mật khẩu'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      <Card>
        <CardHeader
          className="cursor-pointer transition-colors hover:bg-muted/50"
          onClick={() => setIsDeleteSectionOpen(!isDeleteSectionOpen)}
        >
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Khóa tài khoản</CardTitle>
              <CardDescription className="mt-1.5">
                Khóa tài khoản sẽ mất quyền truy cập ngay lập tức
              </CardDescription>
            </div>
            <motion.div
              animate={{ rotate: isDeleteSectionOpen ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronDown className="h-5 w-5 text-muted-foreground" />
            </motion.div>
          </div>
        </CardHeader>
        <AnimatePresence>
          {isDeleteSectionOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <CardContent className="space-y-4 pt-0">
                <Button
                  variant="destructive"
                  className="ml-auto"
                  onClick={handleDeleteProfile}
                >
                  Khóa tài khoản
                </Button>
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      <Card>
        <CardHeader
          className="cursor-pointer transition-colors hover:bg-muted/50"
          onClick={() =>
            setIsNotificationSectionOpen(!isNotificationSectionOpen)
          }
        >
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Cài đặt thông báo</CardTitle>
              <CardDescription className="mt-1.5">
                Quản lý cách bạn nhận thông báo từ chúng tôi.
              </CardDescription>
            </div>
            <motion.div
              animate={{ rotate: isNotificationSectionOpen ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronDown className="h-5 w-5 text-muted-foreground" />
            </motion.div>
          </div>
        </CardHeader>
        <AnimatePresence>
          {isNotificationSectionOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <CardContent className="space-y-4 p-6 pt-0">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-1">
                      <Label
                        htmlFor="email-notifications"
                        className="font-medium"
                      >
                        Thông báo qua Email
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        Nhận thông báo về các hoạt động quan trọng qua email.
                      </p>
                    </div>
                    <Switch
                      id="email-notifications"
                      checked={
                        notificationData?.data?.emailNotificationsEnabled ??
                        false
                      }
                      onCheckedChange={(checked) =>
                        updateNotification({
                          emailNotificationsEnabled: checked,
                        })
                      }
                    />
                  </div>

                  <div className="space-y-2 rounded-lg border bg-muted/50 p-4 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">Email:</span>
                      <span className="font-medium">
                        {notificationData?.data.user.email}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">
                        Lần cuối cập nhật:
                      </span>
                      <span>
                        {formatDate(notificationData?.data.lastUpdatedAt || '')}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">Ngôn ngữ:</span>
                      <span>Việt Nam</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </motion.div>
  )
}

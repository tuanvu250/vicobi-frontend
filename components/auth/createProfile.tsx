'use client'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import Link from 'next/link'
import { ArrowLeft, Camera, Loader2 } from 'lucide-react'
import { Label } from '../ui/label'
import { DatePicker } from '../ui/date-picker'
import z from 'zod'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAuth } from '@/hooks/useAuth'
import { useCreateUserProfile, useUpdateAvatar } from '@/hooks/useUsers'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { REGEX_PHONE_VN } from '@/utils/const/regex'
import { Avatar } from '@radix-ui/react-avatar'
import { AvatarImage } from '../ui/avatar'
import { useState } from 'react'

const CreateProfileSchema = z.object({
  fullName: z.string().min(1, { message: 'Họ và tên là bắt buộc' }),
  phoneNumber: z
    .string()
    .min(1, { message: 'Số điện thoại là bắt buộc' })
    .regex(REGEX_PHONE_VN, { message: 'Số điện thoại không hợp lệ' }),
  birthDate: z.date({ message: 'Ngày sinh là bắt buộc' }),
})

type CreateProfileData = z.infer<typeof CreateProfileSchema>

export default function CreateProfile() {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CreateProfileData>({
    resolver: zodResolver(CreateProfileSchema),
  })

  const router = useRouter()

  const { mutate: CreateProfile, isPending: isLoading } = useCreateUserProfile()

  const { logout } = useAuth()

  const { mutate: updateAvatar, isPending: isChangingAvatar } =
    useUpdateAvatar()

  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)

  const onSubmit = async (data: CreateProfileData) => {
    // Handle profile creation logic here
    const formattedData = {
      ...data,
      language: 'vi',
      avatarUrl: avatarUrl,
      timezone: 'Asia/Ho_Chi_Minh',
    }
    await CreateProfile(formattedData)

    toast.success('Hồ sơ của bạn đã được tạo thành công!')

    router.push('/')
  }

  const handleAvatarChange = (file: File) => {
    updateAvatar(file, {
      onSuccess: (data) => {
        setAvatarUrl(data.data)
        console.log('Avatar URL:', data.data)
      },
    })
  }

  return (
    <div className="flex min-w-[450px] flex-col gap-8 p-6 md:p-10">
      <div className="flex justify-center gap-2 md:justify-start">
        <Link
          href="/"
          className="flex items-center gap-2 hover:underline"
          onClick={() => logout()}
        >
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
              <h1 className="text-2xl font-bold">Tạo hồ sơ của bạn</h1>
              <p className="text-balance text-sm text-muted-foreground">
                Vui lòng cung cấp thông tin cần thiết để hoàn tất hồ sơ của bạn.
              </p>
            </div>

            {/* Avatar */}
            <div className="flex justify-center">
              <div className="relative flex justify-center">
                <Avatar className="inline-flex h-24 w-24 overflow-hidden rounded-full bg-muted">
                  <AvatarImage
                    src={avatarUrl || ''}
                    alt="User Avatar"
                    className="h-full w-full object-cover"
                    width={96}
                    height={96}
                  />
                </Avatar>
                {/* Avatar Upload Button */}
                <Button
                  size="icon"
                  variant="secondary"
                  className="absolute bottom-0 right-0 h-10 w-10 rounded-full"
                  onClick={(e) => {
                    e.preventDefault()
                    const input = document.createElement('input')
                    input.type = 'file'
                    input.accept = 'image/*'
                    input.onchange = (e) => {
                      const file = (e.target as HTMLInputElement).files?.[0]
                      if (file) {
                        handleAvatarChange(file)
                      }
                    }
                    input.click()
                  }}
                  disabled={isChangingAvatar}
                  aria-label="Change avatar"
                >
                  {isChangingAvatar ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Camera className="h-5 w-5" />
                  )}
                </Button>
              </div>
            </div>

            <div className="grid gap-6">
              <div className="grid gap-2">
                <Label>Họ và tên</Label>
                <Input id="fullName" type="text" {...register('fullName')} />
                {errors.fullName && (
                  <div className="text-sm text-red-600">
                    {errors.fullName.message}
                  </div>
                )}
              </div>
              <div className="grid gap-2">
                <Label>Số điện thoại</Label>
                <Input
                  id="phoneNumber"
                  type="phone"
                  {...register('phoneNumber')}
                />
                {errors.phoneNumber && (
                  <div className="text-sm text-red-600">
                    {errors.phoneNumber.message}
                  </div>
                )}
              </div>
              <div className="grid gap-2">
                <Label>Ngày sinh</Label>
                <Controller
                  control={control}
                  name="birthDate"
                  render={({ field }) => (
                    <DatePicker
                      date={field.value}
                      setDate={field.onChange}
                      maxDate={new Date()}
                    />
                  )}
                />
                {errors.birthDate && (
                  <div className="text-sm text-red-600">
                    {errors.birthDate.message}
                  </div>
                )}
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? 'Đang tạo hồ sơ...' : 'Tạo hồ sơ'}
              </Button>
            </div>
            <div className="text-center text-sm">
              <Link
                href="/auth/login"
                className="underline underline-offset-4"
                onClick={() => logout()}
              >
                Quay lại đăng nhập
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

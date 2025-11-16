import {
  useUpdateAvatar,
  useUpdateUserProfile,
  useUserProfile,
} from '@/hooks/useUsers'
import { toast } from 'sonner'
import { Card, CardContent } from '../ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'
import { Button } from '../ui/button'
import { Camera, Loader2, Mail } from 'lucide-react'
import { Label } from '../ui/label'
import { Input } from '../ui/input'
import { DatePicker } from '../ui/date-picker'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select'
import z from 'zod'
import { REGEX_PHONE_VN } from '@/utils/const/regex'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'

interface ProfileSectionProps {
  setActiveTab: (tab: string) => void
}

const ProfileSchema = z.object({
  fullName: z.string().min(1, { message: 'Họ và tên là bắt buộc' }),
  phoneNumber: z
    .string()
    .min(1, { message: 'Số điện thoại là bắt buộc' })
    .regex(REGEX_PHONE_VN, { message: 'Số điện thoại không hợp lệ' }),
  birthDate: z.date({ message: 'Ngày sinh là bắt buộc' }),
})

type ProfileData = z.infer<typeof ProfileSchema>

export function ProfileSection({ setActiveTab }: ProfileSectionProps) {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<ProfileData>({
    resolver: zodResolver(ProfileSchema),
    defaultValues: {
      fullName: '',
      phoneNumber: '',
      birthDate: new Date(),
    },
  })

  const { data: profileResponse, refetch } = useUserProfile()

  const { mutate: updateAvatar, isPending: isChangingAvatar } =
    useUpdateAvatar()

  const { mutate: updateUserProfile, isPending: isUpdatingProfile } =
    useUpdateUserProfile()

  const handleAvatarChange = (file: File) => {
    updateAvatar(file, {
      onSuccess: (data) => {
        updateUserProfile(
          {
            fullName: profileResponse?.profile.fullName,
            avatarUrl: data.data,
            phoneNumber: profileResponse?.profile.phoneNumber || '',
            birthDate: profileResponse?.profile.birthDate,
            language: profileResponse?.profile.language,
            timezone: profileResponse?.profile.timezone,
          },
          {
            onSuccess: () => {
              toast.success('Avatar của bạn đã được cập nhật thành công!')
            },
          },
        )
      },
    })
    refetch()
  }

  useEffect(() => {
    if (profileResponse?.profile) {
      reset({
        fullName: profileResponse.profile.fullName || '',
        phoneNumber: profileResponse.profile.phoneNumber || '',
        birthDate: profileResponse.profile.birthDate
          ? new Date(profileResponse.profile.birthDate)
          : new Date(),
      })
    }
  }, [profileResponse, reset])

  const onSubmit = (data: ProfileData) => {
    updateUserProfile(
      {
        fullName: data.fullName,
        phoneNumber: data.phoneNumber,
        birthDate: data.birthDate,
        avatarUrl: profileResponse?.profile.avatarUrl || '',
        language: profileResponse?.profile.language,
        timezone: profileResponse?.profile.timezone,
      },
      {
        onSuccess: () => {
          toast.success('Hồ sơ của bạn đã được cập nhật thành công!')
        },
      },
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-balance text-2xl font-semibold">
          Thông tin cá nhân
        </h1>
      </div>

      <Card>
        <CardContent className="p-6">
          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            <div className="flex items-center gap-2">
              {/* Avatar Container */}
              <div className="relative flex-shrink-0">
                {/* Avatar */}
                <Avatar className="size-32 rounded-full border-2 border-background shadow-lg">
                  <AvatarImage
                    src={profileResponse?.profile.avatarUrl || ''}
                    alt={profileResponse?.profile.fullName || 'User'}
                    className="object-cover"
                  />
                  <AvatarFallback className="bg-primary/10 text-2xl text-muted-foreground">
                    {profileResponse?.profile.fullName
                      ? profileResponse.profile.fullName.charAt(0).toUpperCase()
                      : 'U'}
                  </AvatarFallback>
                </Avatar>

                {/* Avatar Upload Button */}
                <Button
                  size="icon"
                  variant="secondary"
                  className="absolute bottom-0 right-0 h-10 w-10 rounded-full"
                  onClick={() => {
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
                  disabled={isChangingAvatar || isUpdatingProfile}
                  aria-label="Change avatar"
                >
                  {isChangingAvatar || isUpdatingProfile ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Camera className="h-5 w-5" />
                  )}
                </Button>
              </div>

              <div className="ml-4 flex w-full flex-col justify-between md:flex-row md:items-center">
                <div>
                  <h2 className="text-lg font-medium">
                    {profileResponse?.profile.fullName || 'User'}
                  </h2>
                  <div>
                    <Mail className="mr-1 inline-block h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      {profileResponse?.profile.email || 'No email provided'}
                    </span>
                  </div>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mr-20 mt-2"
                  onClick={() => {
                    setActiveTab('security')
                  }}
                >
                  Đổi mật khẩu
                </Button>
              </div>
            </div>

            {/* Personal info form */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="fullName">Họ tên</Label>
                <Input
                  id="fullName"
                  {...register('fullName')}
                  defaultValue={profileResponse?.profile.fullName || ''}
                />
                {errors.fullName && (
                  <p className="0 text-sm text-red-50">
                    {errors.fullName.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="birthDate">Ngày sinh</Label>
                <Label htmlFor="birthDate">Ngày sinh</Label>
                <Controller
                  control={control}
                  name="birthDate"
                  render={({ field }) => (
                    <DatePicker
                      date={
                        field.value
                          ? new Date(field.value)
                          : profileResponse?.profile.birthDate
                            ? new Date(profileResponse.profile.birthDate)
                            : undefined
                      }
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
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Số điện thoại</Label>
              <div className="flex gap-2">
                <Select defaultValue="vi">
                  <SelectTrigger className="w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="vi">vi +84</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  className="flex-1"
                  defaultValue={profileResponse?.profile.phoneNumber || ''}
                  id="phoneNumber"
                  {...register('phoneNumber')}
                />
                {errors.phoneNumber && (
                  <p className="text-sm text-red-500">
                    {errors.phoneNumber.message}
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                type="submit"
                className="mt-4"
                disabled={isUpdatingProfile}
              >
                {isUpdatingProfile ? 'Đang cập nhật...' : 'Cập nhật hồ sơ'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

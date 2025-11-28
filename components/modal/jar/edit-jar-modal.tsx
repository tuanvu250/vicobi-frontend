'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import Image from 'next/image'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  EnumJarDuration,
  EnumJarPurpose,
  Jar,
} from '@/lib/api/services/fetchJars'
import { useUpdateJar } from '@/hooks/useJars'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { DatePicker } from '@/components/ui/date-picker'
import { Switch } from '@/components/ui/switch'
import { addMonths, addYears, addWeeks } from 'date-fns'
import { Picker, EmojiType } from 'ms-3d-emoji-picker'

// --- Constants ---

const JAR_COLORS = [
  { name: 'Blue', value: '#3B82F6' },
  { name: 'Green', value: '#22C55E' },
  { name: 'Purple', value: '#A855F7' },
  { name: 'Orange', value: '#F97316' },
  { name: 'Pink', value: '#EC4899' },
  { name: 'Red', value: '#EF4444' },
  { name: 'Yellow', value: '#EAB308' },
  { name: 'Teal', value: '#14B8A6' },
  { name: 'Indigo', value: '#6366F1' },
  { name: 'Cyan', value: '#06B6D4' },
]

// --- Schema ---

const editJarSchema = z.object({
  name: z.string().min(1, 'Vui lòng nhập tên hũ'),
  icon: z.string(),
  color: z.string(),
  duration: z.nativeEnum(EnumJarDuration),
  startDate: z.date(),
  endDate: z.date().optional(),
  autoReturnUnused: z.boolean(),
})

type EditJarFormValues = z.infer<typeof editJarSchema>

// --- Component ---

interface EditJarModalProps {
  children?: React.ReactNode
  jar: Jar
  color?: string
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export function EditJarModal({
  children,
  jar,
  color,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
}: EditJarModalProps) {
  const [internalOpen, setInternalOpen] = useState(false)
  const open = controlledOpen ?? internalOpen
  const setOpen = controlledOnOpenChange ?? setInternalOpen

  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false)

  const { mutate: updateJar, isPending } = useUpdateJar(jar.id)

  const isTemplate = jar.purpose !== EnumJarPurpose.Custom

  const form = useForm<EditJarFormValues>({
    resolver: zodResolver(editJarSchema),
    defaultValues: {
      name: jar.name,
      icon: jar.icon,
      color: jar.color,
      duration: jar.duration,
      startDate: jar.startDate ? new Date(jar.startDate) : new Date(),
      endDate: jar.endDate ? new Date(jar.endDate) : undefined,
      autoReturnUnused: jar.autoReturnUnused,
    },
  })

  const { watch, setValue } = form
  const duration = watch('duration')
  const startDate = watch('startDate')

  // Sync form with jar prop when it changes
  useEffect(() => {
    if (open) {
      form.reset({
        name: jar.name,
        icon: jar.icon,
        color: jar.color,
        duration: jar.duration,
        startDate: jar.startDate ? new Date(jar.startDate) : new Date(),
        endDate: jar.endDate ? new Date(jar.endDate) : undefined,
        autoReturnUnused: jar.autoReturnUnused,
      })
    }
  }, [jar, open, form])

  // Auto-calculate endDate
  useEffect(() => {
    if (!startDate) return
    if (duration === EnumJarDuration.Custom) return

    let newEndDate: Date | undefined
    switch (duration) {
      case EnumJarDuration.OneWeek:
        newEndDate = addWeeks(startDate, 1)
        break
      case EnumJarDuration.OneMonth:
        newEndDate = addMonths(startDate, 1)
        break
      case EnumJarDuration.SixMonths:
        newEndDate = addMonths(startDate, 6)
        break
      case EnumJarDuration.OneYear:
        newEndDate = addYears(startDate, 1)
        break
    }
    if (newEndDate) {
      setValue('endDate', newEndDate)
    }
  }, [duration, startDate, setValue])

  const onSubmit = (values: EditJarFormValues) => {
    updateJar(
      {
        ...values,
        startDate: values.startDate.toISOString().split('T')[0],
        endDate: values.endDate
          ? values.endDate.toISOString().split('T')[0]
          : null,
        status: jar.status,
        targetAmount: jar.targetAmount,
        allocatedAmount: jar.allocatedAmount,
        duration: values.duration,
        autoReturnUnused: values.autoReturnUnused,
      },
      {
        onSuccess: () => {
          toast.success('Cập nhật hũ thành công')
          setOpen(false)
        },
        onError: () => {
          toast.error('Cập nhật hũ thất bại')
        },
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {children && <DialogTrigger asChild>{children}</DialogTrigger>}
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Chỉnh Sửa Hũ</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Emoji Picker */}
            <FormField
              control={form.control}
              name="icon"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Biểu Tượng</FormLabel>
                  <FormControl className="flex w-full items-center justify-center">
                    <div className="flex items-center gap-3">
                      <Button
                        type="button"
                        variant="outline"
                        className="h-16 w-16 rounded-full p-2 shadow-none"
                        onClick={() =>
                          !isTemplate &&
                          setIsEmojiPickerOpen(!isEmojiPickerOpen)
                        }
                        disabled={isTemplate}
                      >
                        {field.value ? (
                          <Image
                            src={field.value}
                            alt="Selected emoji"
                            className="h-full w-full object-contain"
                            width={64}
                            height={64}
                            unoptimized
                          />
                        ) : (
                          <span className="text-2xl">😊</span>
                        )}
                      </Button>
                      {!isTemplate && (
                        <div className="relative">
                          <Picker
                            isOpen={isEmojiPickerOpen}
                            handleEmojiSelect={(emoji: EmojiType) => {
                              field.onChange(emoji.url)
                              setIsEmojiPickerOpen(false)
                            }}
                          />
                        </div>
                      )}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Name */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tên Hũ</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Nhập tên hũ"
                      {...field}
                      disabled={isTemplate}
                      className="shadow-none"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 gap-4">
              <FormField
                control={form.control}
                name="duration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Thời Hạn</FormLabel>
                    <Select
                      onValueChange={(val) =>
                        field.onChange(Number(val) as EnumJarDuration)
                      }
                      defaultValue={String(field.value)}
                      value={String(field.value)}
                    >
                      <FormControl>
                        <SelectTrigger className="shadow-none">
                          <SelectValue placeholder="Chọn thời hạn" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value={String(EnumJarDuration.OneWeek)}>
                          1 Tuần
                        </SelectItem>
                        <SelectItem value={String(EnumJarDuration.OneMonth)}>
                          1 Tháng
                        </SelectItem>
                        <SelectItem value={String(EnumJarDuration.SixMonths)}>
                          6 Tháng
                        </SelectItem>
                        <SelectItem value={String(EnumJarDuration.OneYear)}>
                          1 Năm
                        </SelectItem>
                        <SelectItem value={String(EnumJarDuration.Custom)}>
                          Tùy Chỉnh
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Start Date */}
            {form.watch('duration') === EnumJarDuration.Custom && (
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="startDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ngày Bắt Đầu</FormLabel>
                      <FormControl>
                        <DatePicker
                          date={field.value}
                          setDate={field.onChange}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="endDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ngày Kết Thúc</FormLabel>
                      <FormControl>
                        <div
                          className={cn(
                            duration !== EnumJarDuration.Custom &&
                              'pointer-events-none opacity-60',
                          )}
                        >
                          <DatePicker
                            date={field.value}
                            setDate={field.onChange}
                            minDate={startDate}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            <div className="grid grid-cols-1 gap-4">
              {/* Color Picker */}
              <FormField
                control={form.control}
                name="color"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Màu Sắc</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      value={field.value}
                      disabled={isTemplate}
                    >
                      <FormControl>
                        <SelectTrigger className="h-[50px] shadow-none">
                          <SelectValue placeholder="Chọn màu sắc" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {JAR_COLORS.map((color) => (
                          <SelectItem key={color.value} value={color.value}>
                            <div className="flex items-center gap-2">
                              <div
                                className="h-4 w-4 rounded-full"
                                style={{ backgroundColor: color.value }}
                              />
                              <span>{color.name}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="autoReturnUnused"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">
                        Tự Động Hoàn Tiền
                      </FormLabel>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        className="shadow-none"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter>
              <Button
                type="submit"
                className="w-full text-white shadow-none hover:opacity-90"
                style={{ backgroundColor: color || '#ec4899' }}
                disabled={isPending}
              >
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Lưu Thay Đổi
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

function Loader2({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  )
}

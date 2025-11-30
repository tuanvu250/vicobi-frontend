'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Loader2 } from 'lucide-react'
import { addMonths, addYears, addWeeks } from 'date-fns'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useExtendJar } from '@/hooks/useJars'
import { toast } from 'sonner'
import { CurrencyInput } from '@/components/ui/currency-input'
import { EnumJarDuration, Jar } from '@/lib/api/services/fetchJars'
import { DatePicker } from '@/components/ui/date-picker'
import { cn } from '@/lib/utils'

const extendJarSchema = z.object({
  duration: z.nativeEnum(EnumJarDuration),
  additionalAmount: z.number().min(0, 'Số tiền phải lớn hơn hoặc bằng 0'),
  description: z.string().min(1, 'Vui lòng nhập mô tả'),
  note: z.string().optional(),
  endDate: z.date(),
})

type ExtendJarFormValues = z.infer<typeof extendJarSchema>

interface ExtendJarModalProps {
  children?: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  jar: Jar
  color?: string
  onSuccess?: () => void
}

export function ExtendJarModal({
  children,
  open,
  onOpenChange,
  jar,
  color,
  onSuccess,
}: ExtendJarModalProps) {
  const [internalOpen, setInternalOpen] = useState(false)

  const isControlled = open !== undefined
  const isOpen = isControlled ? open : internalOpen
  const setIsOpen = isControlled ? onOpenChange : setInternalOpen

  const { mutate: extendJar, isPending } = useExtendJar()

  const form = useForm<ExtendJarFormValues>({
    resolver: zodResolver(extendJarSchema),
    defaultValues: {
      duration: EnumJarDuration.OneMonth,
      additionalAmount: 0,
      description: '',
      note: '',
      endDate: new Date(),
    },
  })

  const { watch, setValue } = form
  const duration = watch('duration')
  const endDate = watch('endDate')

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      form.reset({
        duration: EnumJarDuration.OneMonth,
        additionalAmount: 0,
        description: '',
        note: '',
        endDate: new Date(),
      })
    }
  }, [isOpen, form])

  // Auto-calculate endDate based on duration
  useEffect(() => {
    if (duration === EnumJarDuration.Custom) return

    // Calculate start date for extension: use jar.endDate if it exists, otherwise use today
    // If jar.endDate is in the past, maybe we should start from today?
    // The requirement usually is to extend FROM the current end date.
    // However, if the jar is already expired, extending from the past end date might not make sense if we want to add time from NOW.
    // But "Extend" usually means adding time to the existing term.
    // Let's assume we extend from the current end date if it exists, or today if it doesn't.
    // Wait, if I extend an expired jar, do I want the new end date to be Today + Duration, or OldEndDate + Duration?
    // If OldEndDate was 1 month ago, adding 1 week would still be in the past.
    // So if OldEndDate < Today, we should probably start from Today.
    // Let's use: max(jar.endDate, new Date()) as the base.

    const baseDate =
      jar.endDate && new Date(jar.endDate) > new Date()
        ? new Date(jar.endDate)
        : new Date()

    let newEndDate: Date | undefined
    switch (duration) {
      case EnumJarDuration.OneWeek:
        newEndDate = addWeeks(baseDate, 1)
        break
      case EnumJarDuration.OneMonth:
        newEndDate = addMonths(baseDate, 1)
        break
      case EnumJarDuration.SixMonths:
        newEndDate = addMonths(baseDate, 6)
        break
      case EnumJarDuration.OneYear:
        newEndDate = addYears(baseDate, 1)
        break
    }
    if (newEndDate) {
      setValue('endDate', newEndDate)
    }
  }, [duration, jar.endDate, setValue])

  const onSubmit = (values: ExtendJarFormValues) => {
    extendJar(
      {
        jarId: jar.id,
        payload: {
          duration: values.duration,
          additionalAmount: values.additionalAmount,
          description: values.description,
          note: values.note || null,
          endDate: values.endDate.toISOString().split('T')[0],
        },
      },
      {
        onSuccess: () => {
          toast.success('Gia hạn hũ thành công')
          setIsOpen?.(false)
          onSuccess?.()
          form.reset()
        },
        onError: (error) => {
          toast.error(error?.message || 'Gia hạn hũ thất bại')
        },
      },
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      {children && <DialogTrigger asChild>{children}</DialogTrigger>}
      <DialogContent className="max-w-[350px] rounded-lg sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-center text-xl">Gia hạn hũ</DialogTitle>
          <DialogDescription className="text-center">
            Chọn thời hạn mới và nạp thêm tiền nếu cần.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="duration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Thời hạn mới</FormLabel>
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

              {duration === EnumJarDuration.Custom && (
                <FormField
                  control={form.control}
                  name="endDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ngày Kết Thúc</FormLabel>
                      <FormControl>
                        <DatePicker
                          date={field.value}
                          setDate={field.onChange}
                          minDate={new Date()}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="additionalAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nạp thêm tiền (Tùy chọn)</FormLabel>
                    <FormControl>
                      <CurrencyInput
                        value={field.value}
                        onValueChange={field.onChange}
                        className="shadow-none"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mô tả</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Nhập mô tả"
                        {...field}
                        className="shadow-none"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="note"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ghi chú (Tùy chọn)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Nhập ghi chú"
                        {...field}
                        className="shadow-none"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter className="gap-2 sm:gap-0">
                <DialogClose asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full shadow-none"
                  >
                    Hủy
                  </Button>
                </DialogClose>
                <Button
                  type="submit"
                  disabled={isPending}
                  className="w-full text-white shadow-none hover:opacity-90"
                  style={{ backgroundColor: color || '#ec4899' }}
                >
                  {isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Gia hạn
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  )
}

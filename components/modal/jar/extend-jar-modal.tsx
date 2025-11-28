'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Loader2 } from 'lucide-react'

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
import { EnumJarDuration } from '@/lib/api/services/fetchJars'

const extendJarSchema = z.object({
  duration: z.string().min(1, 'Vui lòng chọn thời hạn'),
  additionalAmount: z.number().min(0, 'Số tiền phải lớn hơn hoặc bằng 0'),
  description: z.string().min(1, 'Vui lòng nhập mô tả'),
  note: z.string().optional(),
})

type ExtendJarFormValues = z.infer<typeof extendJarSchema>

interface ExtendJarModalProps {
  children?: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  jarId: string
  color?: string
  onSuccess?: () => void
}

export function ExtendJarModal({
  children,
  open,
  onOpenChange,
  jarId,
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
      duration: '',
      additionalAmount: 0,
      description: '',
      note: '',
    },
  })

  const onSubmit = (values: ExtendJarFormValues) => {
    extendJar(
      {
        jarId,
        payload: {
          duration: Number(values.duration) as EnumJarDuration,
          additionalAmount: values.additionalAmount,
          description: values.description,
          note: values.note || null,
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
      <DialogContent className="sm:max-w-[425px]">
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
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="shadow-none">
                          <SelectValue placeholder="Chọn thời hạn" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value={EnumJarDuration.OneWeek.toString()}>
                          1 Tuần
                        </SelectItem>
                        <SelectItem value={EnumJarDuration.OneMonth.toString()}>
                          1 Tháng
                        </SelectItem>
                        <SelectItem
                          value={EnumJarDuration.SixMonths.toString()}
                        >
                          6 Tháng
                        </SelectItem>
                        <SelectItem value={EnumJarDuration.OneYear.toString()}>
                          1 Năm
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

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

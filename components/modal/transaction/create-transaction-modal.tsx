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
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { CurrencyInput } from '@/components/ui/currency-input'
import { EnumJarTransactionType } from '@/lib/api/services/fetchTransaction'
import { EnumJarType, Jar } from '@/lib/api/services/fetchJars'
import { useCreateJarTransaction } from '@/hooks/useTransactions'

const createTransactionSchema = (allocatedAmount: number) =>
  z.object({
    amount: z
      .number()
      .min(1, 'Số tiền phải lớn hơn 0')
      .max(allocatedAmount, `Số tiền không được vượt quá số dư hiện tại`),
    quantity: z.number().min(1, 'Số lượng phải lớn hơn 0'),
    description: z.string().min(1, 'Vui lòng nhập mô tả'),
    note: z.string().optional(),
  })

type TransactionFormValues = z.infer<ReturnType<typeof createTransactionSchema>>

interface CreateTransactionModalProps {
  jar: Jar
  children?: React.ReactNode
  color?: string
  onSuccess?: () => void
}

export function CreateTransactionModal({
  jar,
  children,
  color,
  onSuccess,
}: CreateTransactionModalProps) {
  const [open, setOpen] = useState(false)

  const { mutate: createTransaction, isPending } = useCreateJarTransaction()

  const form = useForm<TransactionFormValues>({
    resolver: zodResolver(createTransactionSchema(jar.currentBalance)),
    defaultValues: {
      amount: 0,
      quantity: 1,
      description: '',
      note: '',
    },
  })

  const onSubmit = (values: TransactionFormValues) => {
    // Map JarType to TransactionType
    // JarType.Income (0) -> TransactionType.Income (1)
    // JarType.Expense (1) -> TransactionType.Expense (0)
    const transactionType =
      jar.jarType === EnumJarType.Income
        ? EnumJarTransactionType.Income
        : EnumJarTransactionType.Expense

    createTransaction(
      {
        jarId: jar.id,
        jarTransactionType: transactionType,
        transactionRequest: {
          amount: values.amount,
          quantity: values.quantity,
          description: values.description,
          note: values.note || null,
        },
      },
      {
        onSuccess: () => {
          toast.success('Tạo giao dịch thành công')
          setOpen(false)
          form.reset()
          onSuccess?.()
        },
        onError: () => {
          toast.error('Tạo giao dịch thất bại')
        },
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-[350px] rounded-lg border-none sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-center text-xl">
            Tạo giao dịch mới
          </DialogTitle>
          <DialogDescription className="text-center">
            Nhập thông tin giao dịch cho hũ này
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem className="col-span-2">
                      <FormLabel>Số tiền</FormLabel>
                      <FormControl>
                        <CurrencyInput
                          value={field.value}
                          onValueChange={field.onChange}
                          className="shadow-none"
                          autoFocus
                        />
                      </FormControl>
                      <FormMessage className="text-center" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="quantity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Số lượng</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={1}
                          {...field}
                          onChange={(e) =>
                            field.onChange(parseInt(e.target.value))
                          }
                          className="shadow-none"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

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
                    <FormLabel>Ghi chú (tùy chọn)</FormLabel>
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
                  className="w-full text-white shadow-none"
                  style={{ backgroundColor: color || '#ec4899' }}
                >
                  {isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Tạo giao dịch
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  )
}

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
import { useDepositJar, useSyncJar, useWithdrawJar } from '@/hooks/useJars'
import { toast } from 'sonner'
import { CurrencyInput } from '@/components/ui/currency-input'

const actionSchema = z.object({
  amount: z.number().min(1, 'Số tiền phải lớn hơn 0'),
  description: z.string().min(1, 'Vui lòng nhập mô tả'),
  note: z.string().optional(),
})

const syncSchema = z.object({
  actualTotalBalance: z.number().min(0, 'Số dư phải lớn hơn hoặc bằng 0'),
  description: z.string().min(1, 'Vui lòng nhập mô tả'),
  note: z.string().optional(),
})

type ActionFormValues = z.infer<typeof actionSchema>
type SyncFormValues = z.infer<typeof syncSchema>

type ModalMode = 'deposit' | 'withdraw' | 'sync'

interface ActionJarModalProps {
  children?: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  mode: ModalMode
  jarId: string
  color?: string
  isSuccess?: () => void
}

export function ActionJarModal({
  children,
  open,
  onOpenChange,
  mode,
  jarId,
  color,
  isSuccess,
}: ActionJarModalProps) {
  const [internalOpen, setInternalOpen] = useState(false)

  const isControlled = open !== undefined
  const isOpen = isControlled ? open : internalOpen
  const setIsOpen = isControlled ? onOpenChange : setInternalOpen

  const { mutate: depositJar, isPending: isLoadingDeposit } = useDepositJar()
  const { mutate: withdrawJar, isPending: isLoadingWithdraw } = useWithdrawJar()
  const { mutate: syncJar, isPending: isLoadingSync } = useSyncJar()

  const depositForm = useForm<ActionFormValues>({
    resolver: zodResolver(actionSchema),
    defaultValues: {
      amount: 0,
      description: '',
      note: '',
    },
  })

  const withdrawForm = useForm<ActionFormValues>({
    resolver: zodResolver(actionSchema),
    defaultValues: {
      amount: 0,
      description: '',
      note: '',
    },
  })

  const syncForm = useForm<SyncFormValues>({
    resolver: zodResolver(syncSchema),
    defaultValues: {
      actualTotalBalance: 0,
      description: '',
      note: '',
    },
  })

  const onClose = () => {
    setIsOpen?.(false)
    depositForm.reset()
    withdrawForm.reset()
    syncForm.reset()
  }

  const onDeposit = (values: ActionFormValues) => {
    depositJar(
      {
        jarId,
        payload: {
          amount: values.amount,
          description: values.description,
          note: values.note || null,
        },
      },
      {
        onSuccess: () => {
          toast.success('Nạp tiền thành công')
          onClose()
          isSuccess?.()
        },
        onError: (error) => {
          toast.error(error?.message || 'Nạp tiền thất bại')
        },
      },
    )
  }

  const onWithdraw = (values: ActionFormValues) => {
    withdrawJar(
      {
        jarId,
        payload: {
          amount: values.amount,
          description: values.description,
          note: values.note || null,
        },
      },
      {
        onSuccess: () => {
          toast.success('Rút tiền thành công')
          onClose()
          isSuccess?.()
        },
        onError: (error) => {
          toast.error(error?.message || 'Rút tiền thất bại')
        },
      },
    )
  }

  const onSync = (values: SyncFormValues) => {
    syncJar(
      {
        jarId,
        payload: {
          actualBalance: values.actualTotalBalance,
          description: values.description,
          note: values.note || null,
        },
      },
      {
        onSuccess: () => {
          toast.success('Đồng bộ số dư thành công')
          onClose()
          isSuccess?.()
        },
        onError: (error) => {
          toast.error(error?.message || 'Đồng bộ số dư thất bại')
        },
      },
    )
  }

  const getTitle = () => {
    switch (mode) {
      case 'deposit':
        return 'Nạp tiền vào hũ'
      case 'withdraw':
        return 'Rút tiền từ hũ'
      case 'sync':
        return 'Đồng bộ số dư hũ'
    }
  }

  const getDescription = () => {
    switch (mode) {
      case 'deposit':
        return 'Nhập số tiền bạn muốn nạp vào hũ.'
      case 'withdraw':
        return 'Nhập số tiền bạn muốn rút từ hũ.'
      case 'sync':
        return 'Nhập số dư thực tế để đồng bộ với hệ thống.'
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      {children && <DialogTrigger asChild>{children}</DialogTrigger>}
      <DialogContent className="custom-table-border max-w-[350px] rounded-lg sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-center text-xl">
            {getTitle()}
          </DialogTitle>
          <DialogDescription className="text-center">
            {getDescription()}
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {mode === 'deposit' && (
            <Form {...depositForm}>
              <form
                onSubmit={depositForm.handleSubmit(onDeposit)}
                className="space-y-6"
              >
                <FormField
                  control={depositForm.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Số tiền</FormLabel>
                      <FormControl>
                        <CurrencyInput
                          value={field.value}
                          onValueChange={field.onChange}
                          autoFocus
                          className="shadow-none"
                        />
                      </FormControl>
                      <FormMessage className="text-center" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={depositForm.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mô tả</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Nhập mô tả"
                          className="shadow-none"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={depositForm.control}
                  name="note"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ghi chú (tùy chọn)</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Nhập ghi chú"
                          className="shadow-none"
                          {...field}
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
                    disabled={
                      isLoadingDeposit || isLoadingWithdraw || isLoadingSync
                    }
                    className="w-full text-white shadow-none hover:opacity-90"
                    style={{ backgroundColor: color || '#ec4899' }}
                  >
                    {isLoadingDeposit ||
                      isLoadingWithdraw ||
                      (isLoadingSync && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ))}
                    Nạp tiền
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          )}

          {mode === 'withdraw' && (
            <Form {...withdrawForm}>
              <form
                onSubmit={withdrawForm.handleSubmit(onWithdraw)}
                className="space-y-6"
              >
                <FormField
                  control={withdrawForm.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Số tiền</FormLabel>
                      <FormControl>
                        <CurrencyInput
                          value={field.value}
                          onValueChange={field.onChange}
                          autoFocus
                          className="shadow-none"
                        />
                      </FormControl>
                      <FormMessage className="text-center" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={withdrawForm.control}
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
                  control={withdrawForm.control}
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
                    disabled={
                      isLoadingDeposit || isLoadingWithdraw || isLoadingSync
                    }
                    className="w-full text-white shadow-none hover:opacity-90"
                    style={{ backgroundColor: color || '#ec4899' }}
                  >
                    {isLoadingDeposit ||
                      isLoadingWithdraw ||
                      (isLoadingSync && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ))}
                    Rút tiền
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          )}

          {mode === 'sync' && (
            <Form {...syncForm}>
              <form
                onSubmit={syncForm.handleSubmit(onSync)}
                className="space-y-6"
              >
                <FormField
                  control={syncForm.control}
                  name="actualTotalBalance"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Số tiền</FormLabel>
                      <FormControl>
                        <CurrencyInput
                          value={field.value}
                          onValueChange={field.onChange}
                          autoFocus
                          className="shadow-none"
                        />
                      </FormControl>
                      <FormMessage className="text-center" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={syncForm.control}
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
                  control={syncForm.control}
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
                    disabled={
                      isLoadingDeposit || isLoadingWithdraw || isLoadingSync
                    }
                    className="w-full text-white shadow-none hover:opacity-90"
                    style={{ backgroundColor: color || '#ec4899' }}
                  >
                    {isLoadingDeposit ||
                      isLoadingWithdraw ||
                      (isLoadingSync && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ))}
                    Đồng bộ
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

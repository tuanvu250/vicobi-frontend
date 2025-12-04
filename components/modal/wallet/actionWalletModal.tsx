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
import {
  useDepositWallet,
  useWithdrawWallet,
  useSyncWallet,
} from '@/hooks/useWallet'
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

interface ActionWalletModalProps {
  children?: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  mode: ModalMode
  onSuccess?: () => void
}

export function ActionWalletModal({
  children,
  open,
  onOpenChange,
  mode,
  onSuccess,
}: ActionWalletModalProps) {
  const [internalOpen, setInternalOpen] = useState(false)

  const isControlled = open !== undefined
  const isOpen = isControlled ? open : internalOpen
  const setIsOpen = isControlled ? onOpenChange : setInternalOpen

  const { mutate: depositMutation, isPending: depositLoading } =
    useDepositWallet()
  const { mutate: withdrawMutation, isPending: withdrawLoading } =
    useWithdrawWallet()
  const { mutate: syncMutation, isPending: syncLoading } = useSyncWallet()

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

  const onDeposit = (values: ActionFormValues) => {
    depositMutation(
      {
        amount: values.amount,
        description: values.description,
        note: values.note || null,
      },
      {
        onSuccess: () => {
          toast.success('Nạp tiền thành công')
          setIsOpen?.(false)
          depositForm.reset()
          onSuccess?.()
        },
        onError: () => {
          toast.error('Nạp tiền thất bại')
        },
      },
    )
  }

  const onWithdraw = (values: ActionFormValues) => {
    withdrawMutation(
      {
        amount: values.amount,
        description: values.description,
        note: values.note || null,
      },
      {
        onSuccess: () => {
          toast.success('Rút tiền thành công')
          setIsOpen?.(false)
          withdrawForm.reset()
        },
        onError: () => {
          toast.error('Rút tiền thất bại')
        },
      },
    )
  }

  const onSync = (values: SyncFormValues) => {
    syncMutation(
      {
        actualBalance: values.actualTotalBalance,
        description: values.description,
        note: values.note || null,
      },
      {
        onSuccess: () => {
          toast.success('Đồng bộ ví thành công')
          setIsOpen?.(false)
          syncForm.reset()
        },
        onError: () => {
          toast.error('Đồng bộ ví thất bại')
        },
      },
    )
  }

  const getTitle = () => {
    switch (mode) {
      case 'deposit':
        return 'Nạp tiền vào ví'
      case 'withdraw':
        return 'Rút tiền từ ví'
      case 'sync':
        return 'Đồng bộ số dư ví'
    }
  }

  const getDescription = () => {
    switch (mode) {
      case 'deposit':
        return 'Nhập số tiền bạn muốn nạp vào ví.'
      case 'withdraw':
        return 'Nhập số tiền bạn muốn rút từ ví.'
      case 'sync':
        return 'Nhập số dư thực tế để đồng bộ với hệ thống.'
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      {children && <DialogTrigger asChild>{children}</DialogTrigger>}
      <DialogContent className="max-w-[350px] rounded-lg sm:max-w-[425px]">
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
                          id="deposit-amount"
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
                          id="deposit-description"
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
                  control={depositForm.control}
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
                      id="deposit-cancel"
                      type="button"
                      variant="outline"
                      className="w-full shadow-none"
                    >
                      Hủy
                    </Button>
                  </DialogClose>
                  <Button
                    id="deposit-submit"
                    type="submit"
                    disabled={depositLoading}
                    className="w-full shadow-none"
                  >
                    {depositLoading && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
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
                    disabled={withdrawLoading}
                    className="w-full shadow-none"
                  >
                    {withdrawLoading && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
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
                      id="deposit-cancel"
                      type="button"
                      variant="outline"
                      className="w-full shadow-none"
                    >
                      Hủy
                    </Button>
                  </DialogClose>
                  <Button
                    type="submit"
                    disabled={syncLoading}
                    className="w-full shadow-none"
                  >
                    {syncLoading && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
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

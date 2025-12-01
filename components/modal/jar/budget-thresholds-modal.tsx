'use client'

import { useState } from 'react'
import { Plus, Trash2, AlertTriangle, Bell, Edit } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Label } from '@/components/ui/label'
import { Jar, budgetThreshold } from '@/lib/api/services/fetchJars'
import {
  useUpdateJar,
  useUpdateJarThreshold,
  useDeleteJarThreshold,
} from '@/hooks/useJars'
import { toast } from 'sonner'
import { CurrencyInput } from '@/components/ui/currency-input'
import { formatCurrency } from '@/utils/numbers/formatCurrency'

interface BudgetThresholdsModalProps {
  jar: Jar
  children?: React.ReactNode
}

export function BudgetThresholdsModal({
  jar,
  children,
}: BudgetThresholdsModalProps) {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false)
  const [amount, setAmount] = useState(0)

  const { mutate: updateJar, isPending: isCreating } = useUpdateJar(jar.id)
  const { mutate: deleteThreshold, isPending: isDeleting } =
    useDeleteJarThreshold()

  const handleAddThreshold = () => {
    if (amount <= 0) {
      toast.error('Vui lòng nhập số tiền hợp lệ')
      return
    }

    if (jar.jarType === 1) {
      const limit = Math.min(jar.currentBalance, jar.allocatedAmount)
      if (amount > limit) {
        toast.error(
          'Ngưỡng cảnh báo không thể lớn hơn số dư hiện tại hoặc số tiền đã phân bổ',
        )
        return
      }
    } else {
      if (amount > jar.targetAmount) {
        toast.error('Ngưỡng không được lớn hơn mục tiêu')
        return
      }
    }

    const newThresholds = [...(jar.budgetThresholds || []), { amount }]

    updateJar(
      {
        budgetThresholds: newThresholds,
      },
      {
        onSuccess: () => {
          toast.success('Thêm ngưỡng cảnh báo thành công')
          setIsPopoverOpen(false)
          setAmount(0)
        },
        onError: () => {
          toast.error('Thêm ngưỡng cảnh báo thất bại')
        },
      },
    )
  }

  const handleDeleteThreshold = (threshold: budgetThreshold) => {
    if (!threshold.id) return

    deleteThreshold(
      {
        jarId: jar.id,
        thresholdId: threshold.id,
      },
      {
        onSuccess: () => {
          toast.success('Xóa ngưỡng cảnh báo thành công')
        },
        onError: () => {
          toast.error('Xóa ngưỡng cảnh báo thất bại')
        },
      },
    )
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        {children || (
          <Button variant="outline" size="icon">
            <Bell className="h-4 w-4" />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="custom-table-border max-w-[350px] rounded-lg sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Ngưỡng Cảnh Báo</DialogTitle>
          <DialogDescription>
            Nhận thông báo khi số dư đạt đến ngưỡng
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium">Danh sách ngưỡng</h4>
            <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="hidden h-8 border-dashed shadow-none"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Thêm ngưỡng
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80" align="end">
                <div className="grid gap-4">
                  <div className="space-y-2">
                    <h4 className="font-medium leading-none">
                      Thêm ngưỡng mới
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      Nhập số tiền bạn muốn đặt làm ngưỡng cảnh báo.
                    </p>
                  </div>
                  <div className="grid gap-2">
                    <div className="grid grid-cols-3 items-center gap-4">
                      <Label htmlFor="amount">Số tiền</Label>
                      <div className="col-span-2">
                        <CurrencyInput
                          value={amount}
                          onValueChange={setAmount}
                          placeholder="Nhập số tiền"
                          className="h-8 shadow-none"
                        />
                      </div>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    onClick={handleAddThreshold}
                    disabled={isCreating}
                    className="text-white shadow-none"
                    style={{ backgroundColor: jar.color || '#ec4899' }}
                  >
                    {isCreating ? 'Đang thêm...' : 'Thêm ngưỡng'}
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            {jar.budgetThresholds && jar.budgetThresholds.length > 0 ? (
              jar.budgetThresholds.map((threshold, index) => (
                <ThresholdItem
                  key={threshold.id || index}
                  threshold={threshold}
                  jar={jar}
                  onDelete={() => handleDeleteThreshold(threshold)}
                  isDeleting={isDeleting}
                />
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-6 text-center text-sm text-muted-foreground">
                <AlertTriangle className="mb-2 h-8 w-8 opacity-20" />
                <p>Chưa có ngưỡng cảnh báo nào</p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function ThresholdItem({
  threshold,
  jar,
  onDelete,
  isDeleting,
}: {
  threshold: budgetThreshold
  jar: Jar
  onDelete: () => void
  isDeleting: boolean
}) {
  const [open, setOpen] = useState(false)
  const [amount, setAmount] = useState(threshold.amount || 0)
  const { mutate: updateThreshold, isPending: isUpdating } =
    useUpdateJarThreshold()

  const handleUpdate = () => {
    if (amount <= 0) {
      toast.error('Vui lòng nhập số tiền hợp lệ')
      return
    }
    if (jar.jarType === 1) {
      const limit = Math.min(jar.currentBalance, jar.allocatedAmount)
      if (amount > limit) {
        toast.error(
          'Ngưỡng cảnh báo không thể lớn hơn số dư hiện tại hoặc số tiền đã phân bổ',
        )
        return
      }
    } else {
      if (amount > jar.targetAmount) {
        toast.error('Ngưỡng không được lớn hơn mục tiêu')
        return
      }
    }

    if (!threshold.id) return

    updateThreshold(
      {
        jarId: jar.id,
        thresholdId: threshold.id,
        payload: { amount },
      },
      {
        onSuccess: () => {
          toast.success('Cập nhật ngưỡng thành công')
          setOpen(false)
        },
        onError: () => {
          toast.error('Cập nhật thất bại')
        },
      },
    )
  }

  return (
    <div className="custom-table-border flex items-center justify-between rounded-lg p-3">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-yellow-100 text-yellow-600">
          <AlertTriangle className="h-4 w-4" />
        </div>
        <div className="font-medium">
          {formatCurrency(threshold.amount || 0)}
        </div>
      </div>
      <div className="flex items-center gap-1">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-blue-500 hover:bg-blue-50 hover:text-blue-600"
            >
              <Edit className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80" align="end">
            <div className="grid gap-4">
              <div className="space-y-2">
                <h4 className="font-medium leading-none">Cập nhật ngưỡng</h4>
              </div>
              <div className="grid gap-2">
                <div className="grid grid-cols-3 items-center gap-4">
                  <Label>Số tiền</Label>
                  <div className="col-span-2">
                    <CurrencyInput
                      value={amount}
                      onValueChange={setAmount}
                      className="h-8 shadow-none"
                    />
                  </div>
                </div>
              </div>
              <Button
                size="sm"
                onClick={handleUpdate}
                disabled={isUpdating}
                className="text-white shadow-none"
                style={{ backgroundColor: jar.color || '#ec4899' }}
              >
                {isUpdating ? 'Đang cập nhật...' : 'Cập nhật'}
              </Button>
            </div>
          </PopoverContent>
        </Popover>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-red-500 hover:bg-red-50 hover:text-red-600"
          onClick={onDelete}
          disabled={isDeleting}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}

'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, Search } from 'lucide-react'
import { CreateTransactionModal } from '../modal/transaction/create-transaction-modal'
import { EnumJarType, Jar } from '@/lib/api/services/fetchJars'
import { DatePicker } from '@/components/ui/date-picker'
import { CurrencyInput } from '@/components/ui/currency-input'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { DualRangeSlider } from '@/components/ui/dual-range-slider'
import { useState, useEffect } from 'react'
import { useJarStatsMinMax } from '@/hooks/useJars'

interface JarToolbarProps {
  jar: Jar
  searchQuery: string
  onSearch: (query: string) => void
  color?: string
  fromDate: Date | undefined
  toDate: Date | undefined
  minAmount: number | undefined
  maxAmount: number | undefined
  onFromDateChange: (date: Date | undefined) => void
  onToDateChange: (date: Date | undefined) => void
  onMinAmountChange: (amount: number) => void
  onMaxAmountChange: (amount: number) => void
  checkExpired: boolean
  onTransactionCreated?: () => void
}

export const JarToolbar = ({
  jar,
  searchQuery,
  onSearch,
  color,
  fromDate,
  toDate,
  minAmount,
  maxAmount,
  onFromDateChange,
  onToDateChange,
  onMinAmountChange,
  onMaxAmountChange,
  checkExpired,
  onTransactionCreated,
}: JarToolbarProps) => {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-1 flex-col gap-4 md:flex-row md:items-center">
          <div className="relative w-full md:max-w-[500px]">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
            <Input
              value={searchQuery}
              placeholder="Tìm kiếm giao dịch..."
              className="pl-9 shadow-none"
              onChange={(e) => onSearch(e.target.value)}
            />
          </div>
          <div className="flex flex-1 gap-2">
            <DatePicker
              date={fromDate}
              setDate={onFromDateChange}
              maxDate={toDate}
            />
            <DatePicker
              date={toDate}
              setDate={onToDateChange}
              minDate={fromDate}
            />
          </div>
        </div>
        <div className="flex gap-2">
          <PriceRangeFilter
            jarId={jar.id}
            color={color}
            minAmount={minAmount}
            maxAmount={maxAmount}
            onMinAmountChange={onMinAmountChange}
            onMaxAmountChange={onMaxAmountChange}
          />
          {!jar.isDefault && (
            <CreateTransactionModal
              jar={jar}
              color={color}
              onSuccess={onTransactionCreated}
            >
              <Button
                id="jar-toolbar-create-transaction-btn"
                className="w-full text-white shadow-none hover:opacity-90 md:w-auto"
                style={{ backgroundColor: color || '#ec4899' }}
                disabled={checkExpired}
              >
                <Plus className="mr-2 h-4 w-4" /> Tạo Giao Dịch
              </Button>
            </CreateTransactionModal>
          )}
        </div>
      </div>
    </div>
  )
}

interface PriceRangeFilterProps {
  jarId: string
  color?: string
  minAmount: number | undefined
  maxAmount: number | undefined
  onMinAmountChange: (amount: number) => void
  onMaxAmountChange: (amount: number) => void
}

const PriceRangeFilter = ({
  jarId,
  color,
  minAmount,
  maxAmount,
  onMinAmountChange,
  onMaxAmountChange,
}: PriceRangeFilterProps) => {
  const { data: statsData } = useJarStatsMinMax(jarId)
  const [open, setOpen] = useState(false)
  const [localMin, setLocalMin] = useState(
    minAmount || statsData?.data?.minPrice || 0,
  )
  const [localMax, setLocalMax] = useState(
    maxAmount || statsData?.data?.maxPrice || 0,
  )

  useEffect(() => {
    if (open) {
      setLocalMin(minAmount || statsData?.data?.minPrice || 0)
      setLocalMax(maxAmount || statsData?.data?.maxPrice || 0)
    }
  }, [open, minAmount, maxAmount, statsData])

  const handleApply = () => {
    onMinAmountChange(localMin)
    onMaxAmountChange(localMax)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="justify-start text-left font-normal text-white shadow-none hover:opacity-90 md:w-full"
          style={{
            backgroundColor: color || '#ec4899',
            borderColor: color || '#ec4899',
          }}
        >
          {minAmount !== undefined && maxAmount !== undefined ? (
            <>
              {new Intl.NumberFormat('vi-VN', {
                style: 'currency',
                currency: 'VND',
                maximumFractionDigits: 0,
              }).format(minAmount)}{' '}
              -{' '}
              {new Intl.NumberFormat('vi-VN', {
                style: 'currency',
                currency: 'VND',
                maximumFractionDigits: 0,
              }).format(maxAmount)}
            </>
          ) : (
            <span>Khoảng giá</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[400px] p-4" align="start">
        <div className="space-y-4">
          <h4 className="font-medium leading-none text-gray-700">
            Hãy chọn mức giá phù hợp với bạn
          </h4>
          <div className="flex items-center gap-2">
            <CurrencyInput
              value={localMin}
              onValueChange={(val) => {
                const newVal = Math.min(val, localMax)
                setLocalMin(newVal)
              }}
              className="h-9 shadow-none"
            />
            <span>-</span>
            <CurrencyInput
              value={localMax}
              onValueChange={(val) => {
                const newVal = Math.max(val, localMin)
                setLocalMax(newVal)
              }}
              className="h-9 shadow-none"
            />
          </div>
          <div className="pb-2 pt-4">
            <DualRangeSlider
              color={color}
              min={statsData?.data?.minPrice || 0}
              max={statsData?.data?.maxPrice || 10000000}
              step={1000}
              value={[localMin, localMax]}
              onValueChange={([min, max]) => {
                setLocalMin(min)
                setLocalMax(max)
              }}
            />
          </div>
          <div className="flex items-center justify-between pt-2">
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              className="w-[120px] shadow-none"
            >
              Đóng
            </Button>
            <Button
              onClick={handleApply}
              className="w-[160px] text-white shadow-none hover:opacity-90"
              style={{ backgroundColor: color || '#ec4899' }}
            >
              Xem kết quả
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

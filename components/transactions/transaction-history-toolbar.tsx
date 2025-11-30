'use client'

import { Input } from '@/components/ui/input'
import { Search } from 'lucide-react'
import { DatePicker } from '@/components/ui/date-picker'
import {
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  startOfDay,
  endOfDay,
} from 'date-fns'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { CurrencyInput } from '@/components/ui/currency-input'
import { DualRangeSlider } from '@/components/ui/dual-range-slider'

interface TransactionHistoryToolbarProps {
  searchQuery: string
  onSearch: (query: string) => void
  fromDate: Date | undefined
  toDate: Date | undefined
  onFromDateChange: (date: Date | undefined) => void
  onToDateChange: (date: Date | undefined) => void
  minAmount: number | undefined
  maxAmount: number | undefined
  onMinAmountChange: (amount: number) => void
  onMaxAmountChange: (amount: number) => void
  statsMin: number
  statsMax: number
  source: 'wallet' | 'jars'
  onSourceChange: (source: 'wallet' | 'jars') => void
}

export const TransactionHistoryToolbar = ({
  searchQuery,
  onSearch,
  fromDate,
  toDate,
  onFromDateChange,
  onToDateChange,
  minAmount,
  maxAmount,
  onMinAmountChange,
  onMaxAmountChange,
  statsMin,
  statsMax,
  source,
  onSourceChange,
}: TransactionHistoryToolbarProps) => {
  const [period, setPeriod] = useState<string>('monthly')

  const handlePeriodChange = (value: string) => {
    setPeriod(value)
    const now = new Date()
    switch (value) {
      case 'daily':
        onFromDateChange(startOfDay(now))
        onToDateChange(endOfDay(now))
        break
      case 'weekly':
        onFromDateChange(startOfWeek(now, { weekStartsOn: 1 }))
        onToDateChange(endOfWeek(now, { weekStartsOn: 1 }))
        break
      case 'monthly':
        onFromDateChange(startOfMonth(now))
        onToDateChange(endOfMonth(now))
        break
      case 'yearly':
        onFromDateChange(startOfYear(now))
        onToDateChange(endOfYear(now))
        break
      default:
        break
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-1 flex-col gap-4 md:flex-row md:items-center">
          <div className="relative w-full md:max-w-[300px]">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
            <Input
              value={searchQuery}
              placeholder="Tìm kiếm giao dịch..."
              className="pl-9 shadow-none"
              onChange={(e) => onSearch(e.target.value)}
            />
          </div>
          <div className="flex flex-1 flex-col gap-2 md:flex-row">
            <div className="flex gap-2">
              <Select
                value={source}
                onValueChange={(value) =>
                  onSourceChange(value as 'wallet' | 'jars')
                }
              >
                <SelectTrigger className="w-full shadow-none">
                  <SelectValue placeholder="Nguồn tiền" />
                </SelectTrigger>
                <SelectContent className="shadow-none">
                  <SelectItem value="wallet">Giao dịch ví</SelectItem>
                  <SelectItem value="jars">Giao dịch hũ</SelectItem>
                </SelectContent>
              </Select>
              <Select value={period} onValueChange={handlePeriodChange}>
                <SelectTrigger className="w-full shadow-none">
                  <SelectValue placeholder="Chọn thời gian" />
                </SelectTrigger>
                <SelectContent className="shadow-none">
                  <SelectItem value="daily">Hôm nay</SelectItem>
                  <SelectItem value="weekly">Trong Tuần</SelectItem>
                  <SelectItem value="monthly">Trong Tháng</SelectItem>
                  <SelectItem value="yearly">Trong Năm</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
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
            <div className="flex-1">
              <PriceRangeFilter
                minAmount={minAmount}
                maxAmount={maxAmount}
                onMinAmountChange={onMinAmountChange}
                onMaxAmountChange={onMaxAmountChange}
                statsMin={statsMin}
                statsMax={statsMax}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

interface PriceRangeFilterProps {
  minAmount: number | undefined
  maxAmount: number | undefined
  onMinAmountChange: (amount: number) => void
  onMaxAmountChange: (amount: number) => void
  statsMin: number
  statsMax: number
}

const PriceRangeFilter = ({
  minAmount,
  maxAmount,
  onMinAmountChange,
  onMaxAmountChange,
  statsMin,
  statsMax,
}: PriceRangeFilterProps) => {
  const [open, setOpen] = useState(false)
  const [localMin, setLocalMin] = useState(minAmount || statsMin || 0)
  const [localMax, setLocalMax] = useState(maxAmount || statsMax || 0)

  useEffect(() => {
    if (open) {
      setLocalMin(minAmount || statsMin || 0)
      setLocalMax(maxAmount || statsMax || 0)
    }
  }, [open, minAmount, maxAmount, statsMin, statsMax])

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
          className="justify-start bg-pink-50 text-left font-normal shadow-none md:w-full"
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
              min={statsMin || 0}
              max={statsMax || 10000000}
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
              className="w-[160px] shadow-none hover:opacity-90"
            >
              Xem kết quả
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

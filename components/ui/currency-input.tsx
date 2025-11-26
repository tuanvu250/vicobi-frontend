import * as React from 'react'
import { useState, useEffect, useRef } from 'react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

export interface CurrencyInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  value: number
  onValueChange: (value: number) => void
}

const CurrencyInput = React.forwardRef<HTMLInputElement, CurrencyInputProps>(
  ({ value, onValueChange, className, ...props }, ref) => {
    const [displayValue, setDisplayValue] = useState(
      value === 0 ? '' : new Intl.NumberFormat('vi-VN').format(value),
    )
    const [isFocused, setIsFocused] = useState(false)
    const prevValueRef = useRef(value)

    useEffect(() => {
      // Chỉ sync từ props khi:
      // 1. Không đang focus (không đang gõ)
      // 2. Giá trị thực sự thay đổi từ bên ngoài (không phải từ handleChange)
      if (!isFocused && prevValueRef.current !== value) {
        if (value === 0) {
          setDisplayValue('')
        } else {
          setDisplayValue(new Intl.NumberFormat('vi-VN').format(value))
        }
      }
      prevValueRef.current = value
    }, [value, isFocused])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const inputValue = e.target.value.replace(/[^0-9]/g, '')

      // Update display ngay lập tức với giá trị user đang gõ
      setDisplayValue(inputValue)

      if (inputValue === '') {
        onValueChange(0)
      } else {
        const numberValue = parseInt(inputValue, 10)

        if (!isNaN(numberValue) && numberValue <= Number.MAX_SAFE_INTEGER) {
          onValueChange(numberValue)
        }
      }
    }

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(true)
      // Khi focus, chuyển về dạng số thuần
      if (value !== 0) {
        setDisplayValue(value.toString())
      }
      props.onFocus?.(e)
    }

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(false)
      // Khi blur, format lại với dấu phẩy
      if (value !== 0) {
        setDisplayValue(new Intl.NumberFormat('vi-VN').format(value))
      } else {
        setDisplayValue('')
      }
      props.onBlur?.(e)
    }

    return (
      <div className="relative">
        <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-medium text-muted-foreground underline">
          đ
        </div>
        <Input
          type="text"
          value={displayValue}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          className={cn('pl-7 text-lg font-bold tracking-wider', className)}
          placeholder="0"
          ref={(node) => {
            if (typeof ref === 'function') {
              ref(node)
            } else if (ref) {
              ref.current = node
            }
          }}
          {...props}
        />
      </div>
    )
  },
)
CurrencyInput.displayName = 'CurrencyInput'

export { CurrencyInput }

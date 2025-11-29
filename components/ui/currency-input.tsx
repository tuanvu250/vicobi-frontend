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
    const [suggestions, setSuggestions] = useState<number[]>([])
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

    const calculateSuggestions = (val: number) => {
      if (val === 0) {
        setSuggestions([])
        return
      }
      const newSuggestions = [val * 1000, val * 10000, val * 100000]
      setSuggestions(newSuggestions)
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const inputValue = e.target.value.replace(/[^0-9]/g, '')

      // Update display ngay lập tức với giá trị user đang gõ
      setDisplayValue(inputValue)

      if (inputValue === '') {
        onValueChange(0)
        setSuggestions([])
      } else {
        const numberValue = parseInt(inputValue, 10)

        if (!isNaN(numberValue) && numberValue <= Number.MAX_SAFE_INTEGER) {
          onValueChange(numberValue)
          calculateSuggestions(numberValue)
        }
      }
    }

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(true)
      // Khi focus, chuyển về dạng số thuần
      if (value !== 0) {
        setDisplayValue(value.toString())
        calculateSuggestions(value)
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

    const handleSuggestionClick = (suggestion: number) => {
      onValueChange(suggestion)
      setDisplayValue(suggestion.toString())
      setSuggestions([])
      // Keep focus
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
        {isFocused && suggestions.length > 0 && (
          <div className="absolute z-50 mt-1 w-full rounded-md border bg-popover p-1 text-popover-foreground shadow-none">
            {suggestions.map((suggestion) => (
              <div
                key={suggestion}
                className="cursor-pointer rounded-sm px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleSuggestionClick(suggestion)}
              >
                {new Intl.NumberFormat('vi-VN').format(suggestion)}
              </div>
            ))}
          </div>
        )}
      </div>
    )
  },
)
CurrencyInput.displayName = 'CurrencyInput'

export { CurrencyInput }

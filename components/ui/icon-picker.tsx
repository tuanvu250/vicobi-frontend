'use client'

import * as React from 'react'
import { Search, SmilePlus } from 'lucide-react'
import { Modern } from 'react-fluentui-emoji'
import { Virtuoso } from 'react-virtuoso'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'

// ==========================================
// Types
// ==========================================

interface IconData {
  name: string
  friendly_name: string
  Component: React.ComponentType<{ className?: string; size?: number }>
}

interface IconPickerProps {
  value: string
  onChange: (value: string) => void
}

// ==========================================
// Hook: useDebounce
// ==========================================

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = React.useState<T>(value)

  React.useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(handler)
    }
  }, [value, delay])

  return debouncedValue
}

// ==========================================
// Hook: useIconPicker
// ==========================================

function useIconPicker(searchQuery: string, isOpen: boolean) {
  const [isLoading, setIsLoading] = React.useState(true)

  // Lazy loading: only process icons when dialog is open
  const allIcons = React.useMemo<IconData[]>(() => {
    if (!isOpen) return []

    setIsLoading(true)
    const icons = Object.entries(Modern).map(([key, Component]) => {
      const name = key.replace('IconM', '') // Remove 'IconM' prefix
      const friendly_name = name
        .replace(/([A-Z])/g, ' $1') // Add space before capital letters
        .trim()
        .toLowerCase()

      return {
        name,
        friendly_name,
        Component: Component as React.ComponentType<{ className?: string }>,
      }
    })

    // Simulate async processing to show loading state
    setTimeout(() => setIsLoading(false), 300)

    return icons
  }, [isOpen])

  const filteredIcons = React.useMemo(() => {
    if (!searchQuery) return allIcons

    const lowerQuery = searchQuery.toLowerCase()
    return allIcons.filter(
      (icon) =>
        icon.name.toLowerCase().includes(lowerQuery) ||
        icon.friendly_name.includes(lowerQuery),
    )
  }, [allIcons, searchQuery])

  return { allIcons, filteredIcons, isLoading }
}

// ==========================================
// Component: IconItem (Memoized)
// ==========================================

interface IconItemProps {
  icon: IconData
  isSelected: boolean
  onSelect: (iconName: string) => void
}

const IconItem = React.memo(({ icon, isSelected, onSelect }: IconItemProps) => {
  const Icon = icon.Component

  return (
    <div
      className={cn(
        'flex h-12 w-12 cursor-pointer items-center justify-center rounded-md transition-all hover:border-primary hover:bg-accent',
        isSelected && 'bg-primary/20 ring-2 ring-primary/30',
      )}
      onClick={() => onSelect(icon.name)}
      title={icon.friendly_name}
    >
      <Icon className="h-6 w-6" size={24} />
    </div>
  )
})

IconItem.displayName = 'IconItem'

// ==========================================
// Component: IconRenderer
// ==========================================

interface IconRendererProps {
  name: string
  className?: string
}

function IconRenderer({ name, className }: IconRendererProps) {
  const IconComponent = Modern[`IconM${name}` as keyof typeof Modern] as
    | React.ComponentType<{ className?: string; size?: number }>
    | undefined

  if (!IconComponent) {
    return <SmilePlus className={cn('opacity-20', className)} size={24} />
  }

  return <IconComponent className={className} size={24} />
}

// ==========================================
// Main Component: IconPicker
// ==========================================

export function IconPicker({ value, onChange }: IconPickerProps) {
  const [open, setOpen] = React.useState(false)
  const [searchQuery, setSearchQuery] = React.useState('')
  const debouncedSearchQuery = useDebounce(searchQuery, 300)
  const { filteredIcons, isLoading } = useIconPicker(debouncedSearchQuery, open)

  const handleIconSelect = React.useCallback(
    (iconName: string) => {
      onChange(iconName)
      setOpen(false)
      setSearchQuery('')
    },
    [onChange],
  )

  // Calculate number of items per row (4 items per row for optimal performance)
  const itemsPerRow = 8

  // Group icons into rows for virtualization
  const iconRows = React.useMemo(() => {
    const rows: IconData[][] = []
    for (let i = 0; i < filteredIcons.length; i += itemsPerRow) {
      rows.push(filteredIcons.slice(i, i + itemsPerRow))
    }
    return rows
  }, [filteredIcons])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            'h-12 w-12 rounded-full p-0 shadow-none transition-all hover:scale-105 hover:border-primary',
            !value &&
              'border-2 border-dashed text-muted-foreground hover:border-primary hover:text-primary',
          )}
        >
          {value ? (
            <IconRenderer name={value} className="h-8 w-8" />
          ) : (
            <SmilePlus className="h-6 w-6" size={24} />
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Chọn Biểu Tượng</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex items-center rounded-md border bg-muted/30 px-3 py-2">
            <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
            <Input
              placeholder="Tìm kiếm biểu tượng..."
              className="flex h-8 w-full rounded-md border-none bg-transparent text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
            />
          </div>
          <div className="h-[240px] w-full rounded-md border">
            {isLoading ? (
              <div className="flex h-full items-center justify-center">
                <Spinner className="h-8 w-8" />
              </div>
            ) : filteredIcons.length > 0 ? (
              <Virtuoso
                style={{ height: '240px' }}
                totalCount={iconRows.length}
                itemContent={(index) => {
                  const row = iconRows[index]
                  return (
                    <div className="flex gap-2 px-4 py-1">
                      {row.map((icon) => (
                        <IconItem
                          key={icon.name}
                          icon={icon}
                          isSelected={value === icon.name}
                          onSelect={handleIconSelect}
                        />
                      ))}
                    </div>
                  )
                }}
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-center text-sm text-muted-foreground">
                <SmilePlus className="mb-2 h-8 w-8 opacity-20" size={24} />
                <p>Không tìm thấy biểu tượng nào</p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

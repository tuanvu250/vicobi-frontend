'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ActionJarModal } from '@/components/modal/action-jar-modal'
import { Mic, Newspaper, Plus, Search } from 'lucide-react'
import { ExtendJarModal } from '../modal/extend-jar-modal'
import { CreateTransactionModal } from '../modal/create-transaction-modal'
import { EnumJarType } from '@/lib/api/services/fetchJars'

interface JarToolbarProps {
  jarId: string
  onSearch: (query: string) => void
  color?: string
  jarType: EnumJarType
}

export const JarToolbar = ({
  jarId,
  onSearch,
  color,
  jarType,
}: JarToolbarProps) => {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-[300px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
          <Input
            placeholder="Tìm kiếm giao dịch..."
            className="pl-9 shadow-none"
            onChange={(e) => onSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <CreateTransactionModal jarId={jarId} color={color} jarType={jarType}>
            <Button
              className="text-white shadow-none hover:opacity-90"
              style={{ backgroundColor: color || '#ec4899' }}
            >
              <Plus className="mr-2 h-4 w-4" /> Tạo Giao Dịch
            </Button>
          </CreateTransactionModal>

          <Button
            variant="outline"
            title="Tính năng đang phát triển"
            className="h-10 w-10 p-0 shadow-none hover:border hover:border-border"
          >
            <Mic className="h-5 w-5" />
          </Button>

          <Button
            variant="outline"
            title="Tính năng đang phát triển"
            className="h-10 w-10 p-0 shadow-none hover:border hover:border-border"
          >
            <Newspaper className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  )
}

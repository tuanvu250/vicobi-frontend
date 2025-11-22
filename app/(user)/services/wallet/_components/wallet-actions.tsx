'use client'

import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Plus, RefreshCw } from 'lucide-react'

export const WalletActions = () => {
  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  }

  return (
    <motion.div variants={item} className="grid gap-4 md:grid-cols-3">
      <Button
        size="lg"
        className="w-full bg-pink-500 text-white shadow-md shadow-pink-200 hover:bg-pink-600"
      >
        <Plus className="mr-2 h-5 w-5" /> Nạp Tiền Vào Ví
      </Button>
      <Button
        size="lg"
        className="w-full bg-pink-500 text-white shadow-md shadow-pink-200 hover:bg-pink-600"
      >
        <Plus className="mr-2 h-5 w-5" /> Rút Tiền
      </Button>
      <Button
        size="lg"
        className="w-full bg-pink-500 text-white shadow-md shadow-pink-200 hover:bg-pink-600"
      >
        <RefreshCw className="mr-2 h-5 w-5" /> Đồng Bộ
      </Button>
    </motion.div>
  )
}

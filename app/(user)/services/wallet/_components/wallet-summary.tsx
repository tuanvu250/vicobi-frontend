'use client'

import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'

interface WalletSummaryProps {
  totalBalance: number
  allocatedBalance: number
  availableBalance: number
  currency: string
}

export const WalletSummary = ({
  totalBalance,
  allocatedBalance,
  availableBalance,
  currency,
}: WalletSummaryProps) => {
  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  }

  return (
    <motion.div variants={item} className="grid gap-4 md:grid-cols-3">
      {/* Total Money - Pink */}
      <Card className="border-none bg-pink-500 text-white shadow-lg shadow-pink-200">
        <CardContent className="flex flex-col justify-center p-6">
          <p className="text-sm font-medium text-pink-100">Tổng Tiền</p>
          <h3 className="mt-2 text-3xl font-bold">
            {totalBalance.toLocaleString()} {currency}
          </h3>
          <p className="mt-1 text-xs text-pink-100">Tổng cộng trong ví</p>
        </CardContent>
      </Card>

      {/* Allocated Money - Purple */}
      <Card className="border-none bg-purple-500 text-white shadow-lg shadow-purple-200">
        <CardContent className="flex flex-col justify-center p-6">
          <p className="text-sm font-medium text-purple-100">Tiền Đã Phân Bổ</p>
          <h3 className="mt-2 text-3xl font-bold">
            {allocatedBalance.toLocaleString()} {currency}
          </h3>
          <p className="mt-1 text-xs text-purple-100">Trong các hũ tiền</p>
        </CardContent>
      </Card>

      {/* Actual/Available Money - Cyan */}
      <Card className="border-none bg-cyan-500 text-white shadow-lg shadow-cyan-200">
        <CardContent className="flex flex-col justify-center p-6">
          <p className="text-sm font-medium text-cyan-100">
            Tiền Hiện Tại Thực Tế
          </p>
          <h3 className="mt-2 text-3xl font-bold">
            {availableBalance.toLocaleString()} {currency}
          </h3>
          <p className="mt-1 text-xs text-cyan-100">Sẵn sàng để sử dụng</p>
        </CardContent>
      </Card>
    </motion.div>
  )
}

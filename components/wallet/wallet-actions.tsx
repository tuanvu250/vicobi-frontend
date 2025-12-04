'use client'

import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Plus, RefreshCw } from 'lucide-react'

import { ActionWalletModal } from '@/components/modal/wallet/actionWalletModal'

interface WalletActionsProps {
  onDepositSuccess?: () => void
}

export const WalletActions = ({ onDepositSuccess }: WalletActionsProps) => {
  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  }

  return (
    <motion.div
      id="wallet-actions"
      variants={item}
      className="grid grid-cols-3 gap-2 md:gap-4"
    >
      <ActionWalletModal mode="deposit" onSuccess={onDepositSuccess}>
        <Button
          id="wallet-action-deposit"
          size="lg"
          className="w-full rounded-2xl bg-pink-500 text-white shadow-none hover:bg-pink-600"
        >
          <Plus className="mr-2 h-5 w-5" /> Nạp Tiền
        </Button>
      </ActionWalletModal>

      <ActionWalletModal mode="withdraw">
        <Button
          id="wallet-action-withdraw"
          size="lg"
          className="w-full rounded-2xl bg-pink-500 text-white shadow-none hover:bg-pink-600"
        >
          <Plus className="mr-2 h-5 w-5" /> Rút Tiền
        </Button>
      </ActionWalletModal>

      <ActionWalletModal mode="sync">
        <Button
          id="wallet-action-sync"
          size="lg"
          className="w-full rounded-2xl bg-pink-500 text-white shadow-none hover:bg-pink-600"
        >
          <RefreshCw className="mr-2 h-5 w-5" /> Đồng Bộ
        </Button>
      </ActionWalletModal>
    </motion.div>
  )
}

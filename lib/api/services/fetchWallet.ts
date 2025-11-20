import apiService from '../core'

export interface MoneyJar {
  id: string
  name: string
  jarType: number
  icon: string | null
  color: string | null
  currentBalance: number
  targetAmount: number
  progressPercent: number
  endDate: string
  daysRemaining: number
  isOverBudget: boolean
  status: number
}

export interface WalletData {
  id: string
  userId: string
  name: string
  currency: string
  totalBalance: number
  allocatedBalance: number
  availableBalance: number
  status: number
  statusName: string
  createdAt: string
  updatedAt: string | null
  moneyJars: MoneyJar[]
}

export interface MyWalletResponse {
  isSuccess: boolean
  message: string
  data: WalletData
  metadata: Record<string, unknown> | null
}

export const WalletService = {
  getMyWallet: async (): Promise<MyWalletResponse> => {
    const ressponse =
      await apiService.get<MyWalletResponse>('/api/v1/wallets/me')
    return ressponse.data
  },
}

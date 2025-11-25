import apiService from '../core'
import { Jar } from './fetchJars'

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
  moneyJars: Jar[]
}

export interface ActionWalletPayload {
  amount: number
  description: string
  note: string | null
}

export interface SyncWalletPayload {
  actualTotalBalance: number
  description: string
  note: string | null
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

  // Nạp tiền vào ví tổng (tăng TotalBalance và AvailableBalance)
  depositWallet: async (
    payload: ActionWalletPayload,
  ): Promise<MyWalletResponse> => {
    const ressponse = await apiService.put<
      MyWalletResponse,
      ActionWalletPayload
    >('/api/v1/wallets/me/deposit', payload)
    return ressponse.data
  },

  // Rút tiền từ ví tổng (giảm TotalBalance và AvailableBalance)
  withdrawWallet: async (
    payload: ActionWalletPayload,
  ): Promise<MyWalletResponse> => {
    const ressponse = await apiService.put<
      MyWalletResponse,
      ActionWalletPayload
    >('/api/v1/wallets/me/withdraw', payload)
    return ressponse.data
  },

  // Điều chỉnh số dư trong ví để khớp với số dư thực tế
  syncWallet: async (payload: SyncWalletPayload): Promise<MyWalletResponse> => {
    const ressponse = await apiService.put<MyWalletResponse, SyncWalletPayload>(
      '/api/v1/wallets/me/reconcile',
      payload,
    )
    return ressponse.data
  },
}

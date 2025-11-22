import { MyWalletResponse, WalletService } from '@/lib/api/services/fetchWallet'
import { useAuthStore } from '@/lib/store/authStore'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export const useMyWallet = () => {
  const { isLoading, isError, data, error, refetch, isFetching } = useQuery({
    queryKey: ['my-wallet'],
    queryFn: () => WalletService.getMyWallet(),
    enabled: useAuthStore((state) => state.isAuthenticated),
    select: (data: MyWalletResponse) => ({
      walletData: data.data,
      moneyJars: data.data.moneyJars,
      isSuccess: data.isSuccess,
    }),
  })

  return {
    isLoading,
    isError,
    data,
    error,
    refetch,
    isFetching,
  }
}

export const useDepositWallet = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => WalletService.depositWallet(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-wallet'] })
    },
    onError: (error) => {
      console.error('Error depositing wallet:', error)
    },
  })
}

export const useWithdrawWallet = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => WalletService.withdrawWallet(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-wallet'] })
    },
    onError: (error) => {
      console.error('Error withdrawing wallet:', error)
    },
  })
}

export const useSyncWallet = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => WalletService.syncWallet(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-wallet'] })
    },
    onError: (error) => {
      console.error('Error syncing wallet:', error)
    },
  })
}

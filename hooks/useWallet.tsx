import { MyWalletResponse, WalletService } from '@/lib/api/services/fetchWallet'
import { useAuthStore } from '@/lib/store/authStore'
import { useQuery } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'

export const useMyWallet = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  //   const router = useRouter()

  return useQuery({
    queryKey: ['my-wallet'],
    queryFn: () => WalletService.getMyWallet(),
    enabled: isAuthenticated,
    select: (data: MyWalletResponse) => ({
      walletData: data.data,
      moneyJars: data.data.moneyJars,
      isSuccess: data.isSuccess,
    }),
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  })
}

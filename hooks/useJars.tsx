import {
  ActionJarPayload,
  ActionJarResponse,
  CreateJarPayload,
  ExtendJarDurationPayload,
  JarService,
  JarsResponse,
  SyncJarPayload,
  UpdateJarPayload,
} from '@/lib/api/services/fetchJars'
import {
  CreateJarTransactionPayload,
  JarTransactionsResponse,
  ParamsTransactionJars,
  TransactionService,
} from '@/lib/api/services/fetchTransaction'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export const useJars = () => {
  const { isLoading, isError, data, error, refetch, isFetching } = useQuery({
    queryKey: ['jars'],
    queryFn: () => JarService.getAllJars(),
    select: (data: JarsResponse) => ({
      jars: data.data,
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

export const useGetJarById = (jarId: string) => {
  const { isLoading, isError, data, error, refetch, isFetching } = useQuery({
    queryKey: ['jar', jarId],
    enabled: !!jarId,
    queryFn: () => JarService.getJarById(jarId),
    select: (data: ActionJarResponse) => ({
      jar: data.data,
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

export const useCreateNewJar = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (jarData: Partial<CreateJarPayload>) =>
      JarService.createNewJar(jarData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jars'] })
    },
    onError: (error) => {
      console.error('Error creating new jar:', error)
    },
  })
}

export const useUpdateJar = (jarId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (jarData: Partial<UpdateJarPayload>) =>
      JarService.updateJar(jarId, jarData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jars'] })
    },
    onError: (error) => {
      console.error('Error updating jar:', error)
    },
  })
}

export const useDeleteJar = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (jarId: string) => JarService.deleteJar(jarId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jars'] })
    },
    onError: (error) => {
      console.error('Error deleting jar:', error)
    },
  })
}

export const useDepositJar = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      jarId,
      payload,
    }: {
      jarId: string
      payload: ActionJarPayload
    }) => JarService.depositMoneyToJar(jarId, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['jar', variables.jarId] })
      queryClient.invalidateQueries({
        queryKey: ['jar-transactions', variables.jarId],
      })
      queryClient.invalidateQueries({ queryKey: ['jars'] })
    },
    onError: (error) => {
      console.error('Error depositing jar:', error)
    },
  })
}

export const useWithdrawJar = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      jarId,
      payload,
    }: {
      jarId: string
      payload: ActionJarPayload
    }) => JarService.withdrawMoneyFromJar(jarId, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['jar', variables.jarId] })
      queryClient.invalidateQueries({
        queryKey: ['jar-transactions', variables.jarId],
      })
      queryClient.invalidateQueries({ queryKey: ['jars'] })
    },
    onError: (error) => {
      console.error('Error withdrawing jar:', error)
    },
  })
}

export const useSyncJar = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      jarId,
      payload,
    }: {
      jarId: string
      payload: SyncJarPayload
    }) => JarService.syncJar(jarId, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['jar', variables.jarId] })
      queryClient.invalidateQueries({
        queryKey: ['jar-transactions', variables.jarId],
      })
      queryClient.invalidateQueries({ queryKey: ['jars'] })
    },
    onError: (error) => {
      console.error('Error syncing jar:', error)
    },
  })
}

export const useExtendJar = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      jarId,
      payload,
    }: {
      jarId: string
      payload: ExtendJarDurationPayload
    }) => JarService.extendJarDuration(jarId, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['jar', variables.jarId] })
      queryClient.invalidateQueries({ queryKey: ['jars'] })
    },
    onError: (error) => {
      console.error('Error extending jar:', error)
    },
  })
}

export const useCreateJarTransaction = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateJarTransactionPayload) =>
      TransactionService.createJarTransaction(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['jar', variables.jarId] })
      queryClient.invalidateQueries({
        queryKey: ['jar-transactions', variables.jarId],
      })
      queryClient.invalidateQueries({ queryKey: ['jars'] })
    },
    onError: (error) => {
      console.error('Error creating jar transaction:', error)
    },
  })
}

export const useGetJarTransactions = (
  jarId: string,
  params: ParamsTransactionJars,
) => {
  const { isLoading, isError, data, error, refetch, isFetching } = useQuery({
    queryKey: ['jar-transactions', jarId, params],
    enabled: !!jarId,
    queryFn: () => TransactionService.getJarTransactions(jarId, params),
    select: (data: JarTransactionsResponse) => {
      return {
        transactions: data.data.items,
        pagination: data.data,
      }
    },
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

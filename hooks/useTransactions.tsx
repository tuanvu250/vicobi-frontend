import { useState, useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  CreateJarTransactionAIPayload,
  CreateJarTransactionPayload,
  ParamsTransactionJars,
  TransactionService,
} from '@/lib/api/services/fetchTransaction'
import { toast } from 'sonner'

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay)

    return () => {
      clearTimeout(timer)
    }
  }, [value, delay])

  return debouncedValue
}

export const useJarTransactionSearch = (jarId: string) => {
  const [page, setPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [fromDate, setFromDate] = useState<Date | undefined>(undefined)
  const [toDate, setToDate] = useState<Date | undefined>(undefined)
  const [minAmount, setMinAmount] = useState<number | undefined>(undefined)
  const [maxAmount, setMaxAmount] = useState<number | undefined>(undefined)

  // Debounce search query to avoid too many API calls
  const debouncedSearchQuery = useDebounce(searchQuery, 500)
  const debouncedMinAmount = useDebounce(minAmount, 500)
  const debouncedMaxAmount = useDebounce(maxAmount, 500)

  const params: ParamsTransactionJars = {
    pageNumber: page,
    pageSize: 5,
    query: debouncedSearchQuery,
    fromDate,
    toDate,
    minAmount: debouncedMinAmount,
    maxAmount: debouncedMaxAmount,
  }

  const {
    data: transactionsData,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: ['jar-transactions', jarId, params],
    enabled: !!jarId,
    queryFn: () => TransactionService.searchJarTransactions(jarId, params),
    select: (data) => ({
      transactions: data.data.items,
      pagination: data.data,
    }),
  })

  return {
    // State
    page,
    searchQuery,
    fromDate,
    toDate,
    minAmount,
    maxAmount,

    // Setters
    setPage,
    setSearchQuery,
    setFromDate,
    setToDate,
    setMinAmount,
    setMaxAmount,

    // Data
    transactions: transactionsData?.transactions || [],
    pagination: transactionsData?.pagination,
    isLoading,
    isFetching,
    error,
    refetch,
  }
}

export const useAllJarsTransactionSearch = () => {
  const [page, setPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [fromDate, setFromDate] = useState<Date | undefined>(undefined)
  const [toDate, setToDate] = useState<Date | undefined>(undefined)
  const [minAmount, setMinAmount] = useState<number | undefined>(undefined)
  const [maxAmount, setMaxAmount] = useState<number | undefined>(undefined)

  // Debounce search query to avoid too many API calls
  const debouncedSearchQuery = useDebounce(searchQuery, 500)
  const debouncedMinAmount = useDebounce(minAmount, 500)
  const debouncedMaxAmount = useDebounce(maxAmount, 500)

  const params: ParamsTransactionJars = {
    pageNumber: page,
    pageSize: 7,
    query: debouncedSearchQuery,
    fromDate,
    toDate,
    minAmount: debouncedMinAmount,
    maxAmount: debouncedMaxAmount,
  }

  const {
    data: transactionsData,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: ['all-jars-transactions', params],
    queryFn: () => TransactionService.searchAllJarsTransactions(params),
    select: (data) => ({
      transactions: data.data.items,
      pagination: data.data,
    }),
  })

  return {
    // State
    page,
    searchQuery,
    fromDate,
    toDate,
    minAmount,
    maxAmount,

    // Setters
    setPage,
    setSearchQuery,
    setFromDate,
    setToDate,
    setMinAmount,
    setMaxAmount,

    // Data
    transactions: transactionsData?.transactions || [],
    pagination: transactionsData?.pagination,
    isLoading,
    isFetching,
    error,
    refetch,
  }
}

export const useWalletTransactionSearch = () => {
  const [page, setPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [fromDate, setFromDate] = useState<Date | undefined>(undefined)
  const [toDate, setToDate] = useState<Date | undefined>(undefined)
  const [minAmount, setMinAmount] = useState<number | undefined>(undefined)
  const [maxAmount, setMaxAmount] = useState<number | undefined>(undefined)

  // Debounce search query to avoid too many API calls
  const debouncedSearchQuery = useDebounce(searchQuery, 500)
  const debouncedMinAmount = useDebounce(minAmount, 500)
  const debouncedMaxAmount = useDebounce(maxAmount, 500)

  const params: ParamsTransactionJars = {
    pageNumber: page,
    pageSize: 7,
    query: debouncedSearchQuery,
    fromDate,
    toDate,
    minAmount: debouncedMinAmount,
    maxAmount: debouncedMaxAmount,
  }

  const {
    data: transactionsData,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: ['wallet-transactions', params],
    queryFn: () => TransactionService.searchWalletTransactions(params),
    select: (data) => ({
      transactions: data.data.items,
      pagination: data.data,
    }),
  })

  return {
    // State
    page,
    searchQuery,
    fromDate,
    toDate,
    minAmount,
    maxAmount,

    // Setters
    setPage,
    setSearchQuery,
    setFromDate,
    setToDate,
    setMinAmount,
    setMaxAmount,

    // Data
    transactions: transactionsData?.transactions || [],
    pagination: transactionsData?.pagination,
    isLoading,
    isFetching,
    error,
    refetch,
  }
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

export function useCreateJarTransactionAIIcomes() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateJarTransactionAIPayload) =>
      TransactionService.createJarTransactionAIIcomes(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['jar', variables.jarId] })
      queryClient.invalidateQueries({
        queryKey: ['jar-transactions', variables.jarId],
      })
      queryClient.invalidateQueries({ queryKey: ['jars'] })
    },
    onError: (error) => {
      console.error('Error creating jar transaction AI incomes:', error)
    },
  })
}

export function useCreateJarTransactionAIExpenses() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateJarTransactionAIPayload) =>
      TransactionService.createJarTransactionAIExpenses(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['jar', variables.jarId] })
      queryClient.invalidateQueries({
        queryKey: ['jar-transactions', variables.jarId],
      })
      queryClient.invalidateQueries({ queryKey: ['jars'] })
    },
    onError: (error) => {
      console.error('Error creating jar transaction AI expenses:', error)
    },
  })
}

export function useCreateJarTransactionAIBill() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateJarTransactionAIPayload) =>
      TransactionService.createJarTransactionAIBill(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['jar', variables.jarId] })
      queryClient.invalidateQueries({
        queryKey: ['jar-transactions', variables.jarId],
      })
      queryClient.invalidateQueries({ queryKey: ['jars'] })
    },
    onError: (error: Error) => {
      console.error('Error creating jar transaction bill:', error)
    },
  })
}

export function useGetTransactionStats() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (type: 'monthly' | 'yearly' | 'weekly' | 'daily') =>
      TransactionService.getTransactionStats(type),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transaction-stats'] })
    },
    onError: (error) => {
      console.error('Error getting transaction stats:', error)
    },
  })
}

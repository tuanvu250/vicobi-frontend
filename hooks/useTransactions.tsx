import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  ParamsTransactionJars,
  TransactionService,
} from '@/lib/api/services/fetchTransaction'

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
    pageSize: 10,
    isDescending: true,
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

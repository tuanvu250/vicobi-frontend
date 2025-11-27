import apiService, { RequestParams } from '../core'

export enum EnumJarTransactionType {
  Expense = 0,
  Income = 1,
  Deposit = 2,
  Withdraw = 3,
  Reconcile = 4,
  Unknown = 5,
}

export enum EnumTransactionType {
  Wallet = 0,
  Jar = 1,
}

export enum EnumTransactionStatus {
  Pending = 0,
  Completed = 1,
  Cancelled = 2,
  Failed = 3,
}

export interface Transaction {
  id: string
  amount: number
  currency: string
  quantity: number
  description: string
  note: string | null
  date: Date
  createdAt: Date
  type: EnumTransactionType
  status: EnumTransactionStatus
}

export interface JarTransaction {
  jarId: string
  jarTransactionType: EnumJarTransactionType
  transactionResponse: Transaction
}

export interface CreateJarTransactionPayload {
  jarId: string
  jarTransactionType: EnumJarTransactionType
  transactionRequest: {
    amount: number
    quantity: number
    description: string
    note: string | null
  }
}

export interface ParamsTransactionJars {
  pageNumber: number
  pageSize: number
  isDescending: boolean
  query?: string
  fromDate?: Date
  toDate?: Date
  minAmount?: number
  maxAmount?: number
}

export interface itemJarTransactionAI {
  amount: number
  quantity: number
  description: string
}

export interface CreateJarTransactionAIPayload {
  jarId: string | null
  totalAmount: number
  items: itemJarTransactionAI[]
}

const convertParams = (params: ParamsTransactionJars): RequestParams => {
  return {
    pageNumber: params.pageNumber || 1,
    pageSize: params.pageSize || 10,
    isDescending: params.isDescending || true,
    query: params.query,
    fromDate: params.fromDate?.toISOString(),
    toDate: params.toDate?.toISOString(),
    minAmount: params.minAmount,
    maxAmount: params.maxAmount,
  }
}

// API response
export interface ActionTransactionResponse {
  isSuccess: boolean
  message: string
  data: unknown
  metadata: Record<string, unknown> | null
}

export interface JarTransactionsResponse {
  isSuccess: boolean
  message: string
  data: {
    hasNextPage: boolean
    hasPreviousPage: boolean
    items: JarTransaction[]
    pageNumber: number
    pageSize: number
    totalItems: number
    totalPages: number
  }
  metadata: Record<string, unknown> | null
}

export interface TransactionStatsResponse {
  isSuccess: boolean
  message: string
  data: {
    id: string
    transactionCount: number
    totalIncome: number
    totalExpense: number
    averageTransaction: number
    largestTransaction: number
    smallestTransaction: number
    periodType: number
  }
  metadata: Record<string, unknown> | null
}

export const TransactionService = {
  // Tạo giao dịch liên quan đến hũ tiền
  createJarTransaction: async (
    payload: CreateJarTransactionPayload,
  ): Promise<ActionTransactionResponse> => {
    const response = await apiService.post<
      ActionTransactionResponse,
      CreateJarTransactionPayload
    >(`/api/v1/transactions/jars`, payload)
    return response.data
  },

  getJarTransactions: async (
    jarId: string,
    params: ParamsTransactionJars,
  ): Promise<JarTransactionsResponse> => {
    const requestParams = convertParams(params)
    console.log('Params: ', jarId, requestParams)
    const response = await apiService.get<JarTransactionsResponse>(
      `/api/v1/transactions/jars/${jarId}`,
      requestParams,
    )
    return response.data
  },

  // Tìm kiếm giao dịch liên quan đến hũ tiền
  searchJarTransactions: async (
    jarId: string,
    params: ParamsTransactionJars,
  ): Promise<JarTransactionsResponse> => {
    const requestParams = convertParams(params)
    const response = await apiService.get<JarTransactionsResponse>(
      `/api/v1/transactions/jars/${jarId}/search`,
      requestParams,
    )
    return response.data
  },

  // Tìm kiếm giao dịch trong ví tiền
  searchWalletTransactions: async (
    params: ParamsTransactionJars,
  ): Promise<JarTransactionsResponse> => {
    const requestParams = convertParams(params)
    const response = await apiService.get<JarTransactionsResponse>(
      `/api/v1/transactions/wallets/search`,
      requestParams,
    )
    return response.data
  },

  // Tạo giao dịch liên quan đến hũ tiền từ dữ liệu AI Incomes
  createJarTransactionAIIcomes: async (
    payload: CreateJarTransactionAIPayload,
  ): Promise<ActionTransactionResponse> => {
    console.log('Nạp hũ thu nhập: ', payload)
    const response = await apiService.post<
      ActionTransactionResponse,
      CreateJarTransactionAIPayload
    >(`/api/v1/transactions/jars/ai/voice/incomes`, payload)
    return response.data
  },

  // Tạo giao dịch liên quan đến hũ tiền từ dữ liệu AI Expenses
  createJarTransactionAIExpenses: async (
    payload: CreateJarTransactionAIPayload,
  ): Promise<ActionTransactionResponse> => {
    const response = await apiService.post<
      ActionTransactionResponse,
      CreateJarTransactionAIPayload
    >(`/api/v1/transactions/jars/ai/voice/expenses`, payload)
    return response.data
  },

  // Thống kê giao dịch của hũ dựa trên các loại: type = daily, weekly, monthly, yearly
  getTransactionStats: async (
    type: 'daily' | 'weekly' | 'monthly' | 'yearly',
  ): Promise<TransactionStatsResponse> => {
    const response = await apiService.get<TransactionStatsResponse>(
      `/api/v1/reports/transactions?type=${type}`,
    )
    console.log('Stats: ', response.data)
    return response.data
  },
}

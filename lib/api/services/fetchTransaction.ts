import apiService, { RequestParams } from '../core'

export enum EnumJarTransactionType {
  Expense = 0,
  Income = 1,
  Deposit = 2,
  Withdraw = 3,
  Reconcile = 4,
  Unknown = 5,
}

export enum EnumWalletTransactionType {
  Deposit = 0,
  Withdraw = 1,
  Reconcile = 2,
  AllocateToJar = 3,
  ReturnFromJar = 4,
  ReconcileJar = 5,
  Deduct = 6,
  Refund = 7,
  Added = 8,
  Unknown = 9,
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

export interface WalletTransaction {
  walletId: string
  walletTransactionType: EnumWalletTransactionType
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
  query?: string
  pageNumber: number
  pageSize: number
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

export interface WalletTransactionsResponse {
  isSuccess: boolean
  message: string
  data: {
    hasNextPage: boolean
    hasPreviousPage: boolean
    items: WalletTransaction[]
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

  // Tìm kiếm tất cả giao dịch liên quan đến hũ tiền
  searchAllJarsTransactions: async (
    params: ParamsTransactionJars,
  ): Promise<JarTransactionsResponse> => {
    const requestParams = convertParams(params)
    const response = await apiService.get<JarTransactionsResponse>(
      `/api/v1/transactions/jars/search`,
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
  ): Promise<WalletTransactionsResponse> => {
    const requestParams = convertParams(params)
    const response = await apiService.get<WalletTransactionsResponse>(
      `/api/v1/transactions/wallets/search`,
      requestParams,
    )
    return response.data
  },

  // Tạo giao dịch liên quan đến hũ tiền từ dữ liệu AI Incomes (Voices)
  createJarTransactionAIIcomes: async (
    payload: CreateJarTransactionAIPayload,
  ): Promise<ActionTransactionResponse> => {
    const response = await apiService.post<
      ActionTransactionResponse,
      CreateJarTransactionAIPayload
    >(`/api/v1/transactions/jars/ai/voice/incomes`, payload)
    return response.data
  },

  // Tạo giao dịch liên quan đến hũ tiền từ dữ liệu AI Expenses (Voices)
  createJarTransactionAIExpenses: async (
    payload: CreateJarTransactionAIPayload,
  ): Promise<ActionTransactionResponse> => {
    const response = await apiService.post<
      ActionTransactionResponse,
      CreateJarTransactionAIPayload
    >(`/api/v1/transactions/jars/ai/voice/expenses`, payload)
    return response.data
  },

  //Tạo giao dịch liên quan đến hũ tiền (bill)
  createJarTransactionAIBill: async (
    payload: CreateJarTransactionAIPayload,
  ): Promise<ActionTransactionResponse> => {
    const response = await apiService.post<
      ActionTransactionResponse,
      CreateJarTransactionAIPayload
    >(`/api/v1/transactions/jars/ai/bill`, payload)
    return response.data
  },

  // Thống kê giao dịch của hũ dựa trên các loại: type = daily, weekly, monthly, yearly
  getTransactionStats: async (
    type: 'daily' | 'weekly' | 'monthly' | 'yearly',
  ): Promise<TransactionStatsResponse> => {
    const response = await apiService.get<TransactionStatsResponse>(
      `/api/v1/reports/transactions?type=${type}`,
    )
    return response.data
  },
}

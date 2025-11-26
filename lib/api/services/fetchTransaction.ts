import { boolean } from 'zod'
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

  // Lấy giao dịch liên quan đến hũ tiền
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
    console.log('Tổng giao dịch: ', response.data)
    return response.data
  },

  searchJarTransactions: async (
    jarId: string,
    params: ParamsTransactionJars,
  ): Promise<JarTransactionsResponse> => {
    const requestParams = convertParams(params)
    console.log('Params: ', jarId, requestParams)
    const response = await apiService.get<JarTransactionsResponse>(
      `/api/v1/transactions/jars/${jarId}/search`,
      requestParams,
    )
    console.log('Tổng giao dịch: ', response.data)
    return response.data
  },
}

import apiService from '../core'

export enum EnumJarType {
  Income = 0,
  Expense = 1,
}

export enum EnumJarPurpose {
  Travel = 0,
  Shopping = 1,
  Daily = 2,
  Savings = 3,
  Emergency = 4,
  Education = 5,
  Health = 6,
  Entertainment = 7,
  Custom = 8,
}

export enum EnumJarDuration {
  OneWeek = 0,
  OneMonth = 1,
  SixMonths = 2,
  OneYear = 3,
  Custom = 4,
}

export enum EnumJarStatus {
  Active = 0,
  Archived = 1,
  Paused = 2,
  PendingClosure = 3, // Hũ hết hạn, đang chờ user quyết định (3 ngày grace period)
  Completed = 4,
}

export interface budgetThreshold {
  id?: string
  amount: number | undefined
}

export interface Jar {
  id: string
  walletId: string
  name: string
  jarType: EnumJarType
  purpose: EnumJarPurpose
  icon: string
  color: string
  allocatedAmount: number
  currentBalance: number
  targetAmount: number
  progressPercent: number
  duration: EnumJarDuration
  startDate: Date | null
  endDate: Date | null
  isOverBudget: boolean
  overBudgetNotifiedAt: Date | null
  isDefault: boolean
  autoReturnUnused: boolean
  expiryNotifiedAt: Date | null
  status: EnumJarStatus
  budgetThresholds: budgetThreshold[]
  createdAt: Date
  updatedAt: Date | null
  daysRemaining: number
}

export interface CreateJarPayload {
  walletId: string
  name: string
  jarType: EnumJarType
  purpose: EnumJarPurpose
  icon: string
  color: string
  allocatedAmount: number
  targetAmount: number
  duration: EnumJarDuration
  startDate: string | null
  endDate: string | null
  budgetThresholds: budgetThreshold[]
  autoReturnUnused: boolean
}

export interface UpdateJarPayload {
  name?: string
  icon?: string
  color?: string
  duration?: EnumJarDuration
  startDate?: string | null
  endDate?: string | null
  autoReturnUnused?: boolean
  budgetThresholds?: budgetThreshold[]
}

export interface ActionJarPayload {
  amount: number
  description: string
  note: string | null
}

export interface SyncJarPayload {
  actualCurrentBalance: number
  description: string
  note: string | null
}

export interface ExtendJarDurationPayload {
  description: string
  duration: EnumJarDuration
  additionalAmount: number
  note: string | null
  endDate: string | null
}

export interface UpdateJarThresholdPayload {
  amount: number
}

// API response
export interface JarsResponse {
  isSuccess: boolean
  message: string
  data: {
    Income: Jar[]
    Expense: Jar[]
  }
  metadata: Record<string, unknown> | null
}

export interface ActionJarResponse {
  isSuccess: boolean
  message: string
  data: Jar
  metadata: Record<string, unknown> | null
}

export interface MinMaxJarResponse {
  isSuccess: boolean
  message: string
  data: {
    maxPrice: number
    minPrice: number
  }
  metadata: Record<string, unknown> | null
}

export interface ErrorResponse {
  isSuccess: boolean
  message: string
  data: unknown | null
  metadata: Record<string, unknown> | null
}

export const JarService = {
  // Tạo hũ tiền mới
  createNewJar: async (
    jarData: Partial<CreateJarPayload>,
  ): Promise<ActionJarResponse> => {
    const response = await apiService.post<ActionJarResponse>(
      '/api/v1/wallets/me/jars',
      jarData,
    )
    return response.data
  },

  // Cập nhật thông tin hũ tiền
  updateJar: async (
    jarId: string,
    jarData: Partial<UpdateJarPayload>,
  ): Promise<ActionJarResponse> => {
    console.log('Updating jar with data:', jarData)
    const response = await apiService.put<ActionJarResponse>(
      `/api/v1/wallets/me/jars/${jarId}`,
      jarData,
    )
    return response.data
  },

  // Xóa hũ tiền
  deleteJar: async (jarId: string): Promise<ActionJarResponse> => {
    const response = await apiService.delete<ActionJarResponse>(
      `/api/v1/wallets/me/jars/${jarId}`,
    )
    return response.data
  },

  // Liệt kê tất cả hũ tiền
  getAllJars: async (): Promise<JarsResponse> => {
    const response = await apiService.get<JarsResponse>(
      '/api/v1/wallets/me/jars',
    )
    console.log('Tất cả hũ:', response.data)
    return response.data
  },

  // Lấy thông tin hũ tiền theo ID
  getJarById: async (jarId: string): Promise<ActionJarResponse> => {
    const response = await apiService.get<ActionJarResponse>(
      `/api/v1/wallets/me/jars/${jarId}`,
    )
    return response.data
  },

  // Nạp tiền vào hũ cụ thể
  depositMoneyToJar: async (
    jarId: string,
    payload: ActionJarPayload,
  ): Promise<ActionJarResponse> => {
    const response = await apiService.put<ActionJarResponse, ActionJarPayload>(
      `/api/v1/wallets/me/jars/${jarId}/deposit`,
      payload,
    )
    return response.data
  },

  // Rút tiền từ hũ cụ thể
  withdrawMoneyFromJar: async (
    jarId: string,
    payload: ActionJarPayload,
  ): Promise<ActionJarResponse> => {
    const response = await apiService.put<ActionJarResponse, ActionJarPayload>(
      `/api/v1/wallets/me/jars/${jarId}/withdraw`,
      payload,
    )
    return response.data
  },

  // Điều chỉnh số dư trong hũ để khớp với số dư thực tế
  syncJar: async (
    jarId: string,
    payload: SyncJarPayload,
  ): Promise<ActionJarResponse> => {
    const response = await apiService.put<ActionJarResponse, SyncJarPayload>(
      `/api/v1/wallets/me/jars/${jarId}/reconcile`,
      payload,
    )
    return response.data
  },

  // Gia hạn thời gian sử dụng của hũ tiền
  extendJarDuration: async (
    jarId: string,
    payload: ExtendJarDurationPayload,
  ): Promise<ActionJarResponse> => {
    console.log('Gia hạn thời gian sử dụng của hũ tiền:', payload)
    const response = await apiService.put<
      ActionJarResponse,
      ExtendJarDurationPayload
    >(`/api/v1/wallets/me/jars/${jarId}/extend`, payload)
    return response.data
  },

  // Lấy giá trị lớn nhất và nhỏ nhất của giao dịch trong hũ tiền
  getJarStatsMinMax: async (jarId: string): Promise<MinMaxJarResponse> => {
    const response = await apiService.get<MinMaxJarResponse>(
      `api/v1/transactions/jars/${jarId}/price/minmax`,
    )
    return response.data
  },

  //Cập nhật ngưỡng cảnh báo cho hũ tiền
  updateJarThreshold: async (
    jarId: string,
    thresholdId: string,
    payload: UpdateJarThresholdPayload,
  ): Promise<ActionJarResponse> => {
    const response = await apiService.put<
      ActionJarResponse,
      UpdateJarThresholdPayload
    >(
      `/api/v1/wallets/me/jars/${jarId}/budget-threshold/${thresholdId}`,
      payload,
    )
    return response.data
  },

  //Xóa ngưỡng cảnh báo cho hũ tiền
  deleteJarThreshold: async (
    jarId: string,
    thresholdId: string,
  ): Promise<ActionJarResponse> => {
    const response = await apiService.delete<ActionJarResponse>(
      `/api/v1/wallets/me/jars/${jarId}/budget-threshold/${thresholdId}`,
    )
    return response.data
  },
}

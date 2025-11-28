import { apiAIService } from '../core'

export interface HealthCheckResponse {
  status?: string
  gemini_service?: boolean
  voice_service?: boolean
  mongodb?: boolean
}

export interface HealthCheckBillResponse {
  status?: string
  gemini_service?: boolean
  bill_service?: boolean
  is_bill_model?: boolean
  mongodb?: boolean
}

export interface TransactionItem {
  amount: number
  description: string
  quantity: number
}

export interface TranscriptionResponse {
  money_type?: string
  processing_time?: number
  tokens_used?: number
  total_amount: {
    expenses: number
    incomes: number
  }
  transactions: {
    expenses: TransactionItem[]
    incomes: TransactionItem[]
  }
  utc_time?: string
  voice_id?: string
  source?: 'voice' | 'bill'
}

export interface BillResponse {
  bill_id?: string
  total_amount: {
    expenses: number
  }
  transactions: {
    expenses: TransactionItem[]
  }
  money_type?: string
  utc_time?: string
  processing_time?: number
  tokens_used?: number
}

export interface errorResponse {
  error: {
    detail: string
  }
}

export const AIService = {
  //Kiểm tra trạng thái hoạt động của service Voice
  fetchHealthCheck: async (): Promise<HealthCheckResponse> => {
    const response = await apiAIService.get<HealthCheckResponse>(
      '/api/v1/ai/voices/health',
    )
    return response.data
  },

  //Xử lý file audio với transcription và trích xuất dữ liệu theo schema
  processAudioFile: async (file: File): Promise<TranscriptionResponse> => {
    const formData = new FormData()
    formData.append('file', file)
    const response = await apiAIService.post<TranscriptionResponse>(
      '/api/v1/ai/voices/process',
      formData,
    )
    return response.data
  },

  //Kiểm tra trạng thái hoạt động của service Bill
  fetchHealthCheckBill: async (): Promise<HealthCheckBillResponse> => {
    const response = await apiAIService.get<HealthCheckBillResponse>(
      '/api/v1/ai/bills/health',
    )
    return response.data
  },

  //Xử lý file ảnh với trích xuất dữ liệu theo schema
  processAudioFileBill: async (file: File): Promise<BillResponse> => {
    const formData = new FormData()
    formData.append('file', file)
    const response = await apiAIService.post<BillResponse>(
      '/api/v1/ai/bills/extract',
      formData,
    )
    return response.data
  },
}

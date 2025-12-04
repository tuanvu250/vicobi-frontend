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

export interface HealthCheckChatbotResponse {
  status?: string
  providers: {
    bedrock?: string
    qdrant?: string
  }
  mongodb?: string
}

export interface TransactionItem {
  amount: number
  description: string
  quantity: number
}

export interface FileItem {
  filename?: string
  chunks_count?: string
  uploaded_at?: Date
}

export interface AskChatbot {
  question?: string
}

export interface AskChatbotResponse {
  answer?: string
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

export interface ChatbotResponse {
  status?: string
  total_files?: number
  total_points?: number
  files: FileItem[]
}

export interface UploadFileChatbotResponse {
  status?: string
  filename?: string
  indexed_count?: number
  total_characters?: number
  uploaded_at?: Date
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

  //Kiểm tra trạng thái Chatbot Service (chỉ admin)
  fetchHealthCheckChatbot: async (): Promise<HealthCheckChatbotResponse> => {
    const response = await apiAIService.get<HealthCheckChatbotResponse>(
      '/api/v1/ai/chatbot/health',
    )
    return response.data
  },

  //Nạp dữ liệu từ file txt hoặc pdf vào Qdrant vector store (chỉ admin)
  uploadFileChatbot: async (file: File): Promise<UploadFileChatbotResponse> => {
    const formData = new FormData()
    formData.append('file', file)
    const response = await apiAIService.post<UploadFileChatbotResponse>(
      '/api/v1/ai/chatbot/ingest',
      formData,
    )
    return response.data
  },

  //Lấy danh sách các file đã được ingest vào Qdrant (chỉ admin)
  listFileChatbot: async (): Promise<ChatbotResponse> => {
    const response = await apiAIService.get<ChatbotResponse>(
      '/api/v1/ai/chatbot/files',
    )
    return response.data
  },

  //Ask chatbot
  askChatbot: async (payload: AskChatbot): Promise<AskChatbotResponse> => {
    const response = await apiAIService.post<AskChatbotResponse, AskChatbot>(
      '/api/v1/ai/chatbot/ask',
      payload,
    )
    return response.data
  },

  //Xóa một file cụ thể khỏi Qdrant vector store (chỉ admin)
  deleteFileChatbot: async (filename: string): Promise<void> => {
    const response = await apiAIService.delete<void>(
      `/api/v1/ai/chatbot/files/${filename}`,
    )
    return response.data
  },

  //Xóa tất cả các file khỏi Qdrant vector store (chỉ admin)
  deleteAllFileChatbot: async (): Promise<void> => {
    const response = await apiAIService.delete<void>(`/api/v1/ai/chatbot/reset`)
    return response.data
  },
}

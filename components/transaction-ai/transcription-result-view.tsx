import { TranscriptionResponse } from '@/lib/api/services/fetchAIService'
import { cn } from '@/lib/utils'

interface TranscriptionResultViewProps {
  result: TranscriptionResponse
  audioData?: string
}

export function TranscriptionResultView({
  result,
  audioData,
}: TranscriptionResultViewProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount)
  }

  return (
    <div className="w-full space-y-6">
      <div className="grid grid-cols-2 gap-4">
        {result.source !== 'bill' && (
          <div className="rounded-lg bg-green-50 p-4 text-center">
            <p className="text-sm font-medium text-green-600">Thu nhập</p>
            <p className="text-lg font-bold text-green-700">
              {formatCurrency(result.total_amount.incomes)}
            </p>
          </div>
        )}
        <div
          className={cn(
            'rounded-lg bg-red-50 p-4 text-center',
            result.source === 'bill' && 'col-span-2',
          )}
        >
          <p className="text-sm font-medium text-red-600">Chi tiêu</p>
          <p className="text-lg font-bold text-red-700">
            {formatCurrency(result.total_amount.expenses)}
          </p>
        </div>
      </div>

      {audioData && (
        <audio controls className="w-full rounded-full border" src={audioData}>
          Trình duyệt của bạn không hỗ trợ dạng audio này.
        </audio>
      )}

      {result.source !== 'bill' && result.transactions.incomes.length > 0 && (
        <div>
          <h4 className="mb-2 font-semibold text-gray-700">
            Chi tiết thu nhập
          </h4>
          <div className="space-y-2">
            {result.transactions.incomes.map((item, index) => (
              <div
                key={index}
                className="flex items-center justify-between rounded-md border p-3"
              >
                <div>
                  <p className="font-medium">{item.description}</p>
                  <p className="text-sm text-gray-500">
                    Số lượng: {item.quantity}
                  </p>
                </div>
                <p className="font-bold text-green-600">
                  {formatCurrency(item.amount)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {result.transactions.expenses.length > 0 && (
        <div>
          <h4 className="mb-2 font-semibold text-gray-700">
            Chi tiết chi tiêu
          </h4>
          <div className="space-y-2">
            {result.transactions.expenses.map((item, index) => (
              <div
                key={index}
                className="flex items-center justify-between rounded-md border p-3"
              >
                <div>
                  <p className="font-medium">{item.description}</p>
                  <p className="text-sm text-gray-500">
                    Số lượng: {item.quantity}
                  </p>
                </div>
                <p className="font-bold text-red-600">
                  {formatCurrency(item.amount)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

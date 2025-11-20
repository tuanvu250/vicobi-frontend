'use client'

import { useMyWallet } from '@/hooks/useWallet'

const WalletPage = () => {
  const { data, isLoading, error } = useMyWallet()

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>Đang tải dữ liệu...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-red-500">Lỗi: {error.message}</p>
      </div>
    )
  }

  return (
    <div className="p-6">
      <h1 className="mb-6 text-2xl font-bold">Ví của tôi</h1>

      {/* Thông tin ví */}
      <div className="mb-6 rounded-lg bg-white p-6 shadow">
        <h2 className="mb-4 text-xl font-semibold">{data?.walletData.name}</h2>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-gray-600">Tổng số dư</p>
            <p className="text-2xl font-bold">
              {data?.walletData.totalBalance.toLocaleString()}{' '}
              {data?.walletData.currency}
            </p>
          </div>
          <div>
            <p className="text-gray-600">Đã phân bổ</p>
            <p className="text-2xl font-bold">
              {data?.walletData.allocatedBalance.toLocaleString()}{' '}
              {data?.walletData.currency}
            </p>
          </div>
          <div>
            <p className="text-gray-600">Khả dụng</p>
            <p className="text-2xl font-bold">
              {data?.walletData.availableBalance.toLocaleString()}{' '}
              {data?.walletData.currency}
            </p>
          </div>
        </div>
      </div>

      {/* Danh sách hũ tiền */}
      <div>
        <h2 className="mb-4 text-xl font-semibold">Hũ tiền</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data?.moneyJars.map((jar) => (
            <div
              key={jar.id}
              className="rounded-lg bg-white p-4 shadow transition-colors hover:bg-pink-50"
            >
              <h3 className="mb-2 font-semibold">{jar.name}</h3>
              <div className="space-y-2">
                <div>
                  <p className="text-sm text-gray-600">Số dư hiện tại</p>
                  <p className="font-bold">
                    {jar.currentBalance.toLocaleString()} VND
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Mục tiêu</p>
                  <p className="font-bold">
                    {jar.targetAmount.toLocaleString()} VND
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Tiến độ</p>
                  <div className="h-2 w-full rounded-full bg-gray-200">
                    <div
                      className="h-2 rounded-full bg-pink-500"
                      style={{ width: `${jar.progressPercent}%` }}
                    ></div>
                  </div>
                  <p className="mt-1 text-sm">{jar.progressPercent}%</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">
                    Còn {jar.daysRemaining} ngày
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default WalletPage

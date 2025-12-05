import { Skeleton } from '@/components/ui/skeleton'

export function AuthLayoutSkeleton() {
  return (
    <div className="relative min-h-svh overflow-hidden bg-background">
      {/* Background Skeleton */}
      <Skeleton className="absolute inset-0 z-0 h-full w-full" />

      {/* Form Area Skeleton */}
      {/* <div className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 md:left-1/4 md:pl-10">
                <Skeleton className="h-[400px] w-[400px] rounded-xl" />
            </div> */}
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-pink-500 border-t-transparent"></div>
          <p className="animate-pulse text-gray-500">Đang tải ...</p>
        </div>
      </div>
    </div>
  )
}

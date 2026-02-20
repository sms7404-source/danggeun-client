// 상품 카드 스켈레톤
export function ProductCardSkeleton() {
  return (
    <div className="flex gap-4 py-4 border-b border-gray-100 animate-pulse">
      <div className="w-28 h-28 flex-shrink-0 rounded-xl bg-gray-200" />
      <div className="flex-1 space-y-2 py-1">
        <div className="h-4 bg-gray-200 rounded w-3/4" />
        <div className="h-3 bg-gray-200 rounded w-1/2" />
        <div className="h-5 bg-gray-200 rounded w-1/3" />
        <div className="h-3 bg-gray-200 rounded w-1/4" />
      </div>
    </div>
  );
}

// 상품 목록 스켈레톤
export function ProductListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div>
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

// 채팅 목록 스켈레톤
export function ChatListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-4 border-b border-gray-100 animate-pulse">
          <div className="w-12 h-12 rounded-full bg-gray-200 flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-gray-200 rounded w-1/3" />
            <div className="h-3 bg-gray-200 rounded w-2/3" />
          </div>
          <div className="w-12 h-12 rounded-lg bg-gray-200 flex-shrink-0" />
        </div>
      ))}
    </div>
  );
}

// 알림 목록 스켈레톤
export function NotificationSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-start gap-3 px-3 py-3 border-b border-gray-100 animate-pulse">
          <div className="w-6 h-6 rounded bg-gray-200 flex-shrink-0 mt-0.5" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-gray-200 rounded w-2/3" />
            <div className="h-3 bg-gray-200 rounded w-full" />
            <div className="h-2 bg-gray-200 rounded w-1/4" />
          </div>
        </div>
      ))}
    </div>
  );
}

// 프로필 스켈레톤
export function ProfileSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="flex items-center gap-4 pb-4">
        <div className="w-16 h-16 rounded-full bg-gray-200" />
        <div className="flex-1 space-y-2">
          <div className="h-5 bg-gray-200 rounded w-24" />
          <div className="h-3 bg-gray-200 rounded w-32" />
        </div>
      </div>
      <div className="h-2 bg-gray-200 rounded w-full mt-4" />
      <div className="flex gap-6 mt-4">
        <div className="text-center space-y-1">
          <div className="h-6 bg-gray-200 rounded w-8 mx-auto" />
          <div className="h-3 bg-gray-200 rounded w-12" />
        </div>
        <div className="text-center space-y-1">
          <div className="h-6 bg-gray-200 rounded w-8 mx-auto" />
          <div className="h-3 bg-gray-200 rounded w-12" />
        </div>
      </div>
    </div>
  );
}

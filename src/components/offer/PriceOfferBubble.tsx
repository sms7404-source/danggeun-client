import { useState } from 'react';

interface PriceOfferBubbleProps {
  message: {
    id: number;
    senderId: string;
    content: string | null;
    type: string;
    createdAt: string;
  };
  isMine: boolean;
  isSeller: boolean;
  onAccept?: (offerId: number) => Promise<void>;
  onReject?: (offerId: number) => Promise<void>;
  formatTime: (dateStr: string) => string;
}

interface OfferContent {
  offerPrice: number;
  offerId?: number;
  type: string;
}

interface ResultContent {
  offerId: number;
  offerPrice: number;
  status: 'ACCEPTED' | 'REJECTED';
  type: string;
}

function parseContent(content: string | null): OfferContent | ResultContent | null {
  if (!content) return null;
  try {
    return JSON.parse(content);
  } catch {
    return null;
  }
}

function formatOfferPrice(price: number): string {
  return price.toLocaleString('ko-KR') + '원';
}

export default function PriceOfferBubble({
  message,
  isMine,
  isSeller,
  onAccept,
  onReject,
  formatTime,
}: PriceOfferBubbleProps) {
  const [actionLoading, setActionLoading] = useState(false);

  const parsed = parseContent(message.content);
  if (!parsed) return null;

  // PRICE_RESULT 타입 — 수락/거절 결과
  if (message.type === 'PRICE_RESULT') {
    const result = parsed as ResultContent;
    const isAccepted = result.status === 'ACCEPTED';

    return (
      <div className="flex justify-center my-3">
        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium ${
          isAccepted
            ? 'bg-green-50 text-green-700 border border-green-200'
            : 'bg-gray-50 text-gray-500 border border-gray-200'
        }`}>
          <span>{isAccepted ? '✅' : '❌'}</span>
          <span>
            {formatOfferPrice(result.offerPrice)} 제안이 {isAccepted ? '수락' : '거절'}되었습니다
          </span>
        </div>
      </div>
    );
  }

  // PRICE_OFFER 타입 — 가격 제안 카드
  const offer = parsed as OfferContent;

  const handleAccept = async () => {
    if (!offer.offerId || !onAccept) return;
    setActionLoading(true);
    try {
      await onAccept(offer.offerId);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!offer.offerId || !onReject) return;
    setActionLoading(true);
    try {
      await onReject(offer.offerId);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className={`flex mb-2 ${isMine ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex items-end gap-1 max-w-[80%] ${isMine ? 'flex-row-reverse' : 'flex-row'}`}>
        <div className="border border-orange-200 bg-orange-50 rounded-2xl overflow-hidden">
          <div className="px-4 py-3">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">💰</span>
              <span className="text-xs font-medium text-orange-600">가격 제안</span>
            </div>
            <p className="text-lg font-bold text-gray-900">
              {formatOfferPrice(offer.offerPrice)}
            </p>
          </div>

          {/* 판매자에게만 수락/거절 버튼 표시 (PENDING 상태일 때만) */}
          {isSeller && !isMine && offer.offerId && (
            <div className="flex border-t border-orange-200">
              <button
                onClick={handleReject}
                disabled={actionLoading}
                className="flex-1 py-2.5 text-xs font-medium text-gray-600 hover:bg-orange-100 transition-colors disabled:opacity-50 border-r border-orange-200"
              >
                거절하기
              </button>
              <button
                onClick={handleAccept}
                disabled={actionLoading}
                className="flex-1 py-2.5 text-xs font-medium text-orange-600 hover:bg-orange-100 transition-colors disabled:opacity-50"
              >
                수락하기
              </button>
            </div>
          )}
        </div>
        <span className="text-[10px] text-gray-400 flex-shrink-0">
          {formatTime(message.createdAt)}
        </span>
      </div>
    </div>
  );
}

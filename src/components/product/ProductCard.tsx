import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../../utils/formatPrice';
import { formatTime } from '../../utils/formatTime';

interface ProductCardProps {
  id: number;
  title: string;
  price: number | null;
  isFree: boolean;
  status: string;
  thumbnailUrl: string | null;
  regionName: string | null;
  bumpedAt: string;
  likeCount: number;
}

export default function ProductCard({
  id,
  title,
  price,
  isFree,
  status,
  thumbnailUrl,
  regionName,
  bumpedAt,
  likeCount,
}: ProductCardProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <Link to={`/products/${id}`} className="block">
      <div className="flex gap-4 py-4 border-b border-gray-100">
        {/* 썸네일 */}
        <div className="w-28 h-28 flex-shrink-0 rounded-xl overflow-hidden bg-gray-100">
          {thumbnailUrl && !imgError ? (
            <img
              src={thumbnailUrl}
              alt={title}
              className="w-full h-full object-cover"
              loading="lazy"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-300 text-3xl">
              📷
            </div>
          )}
        </div>

        {/* 정보 */}
        <div className="flex-1 min-w-0">
          <h3 className="text-sm text-gray-900 truncate">{title}</h3>
          <p className="text-xs text-gray-500 mt-0.5">
            {regionName && <span>{regionName} · </span>}
            {formatTime(bumpedAt)}
          </p>

          {/* 상태 뱃지 + 가격 */}
          <div className="flex items-center gap-1.5 mt-1.5">
            {status === 'RESERVED' && (
              <span className="px-1.5 py-0.5 text-[10px] font-medium bg-green-100 text-green-700 rounded">
                예약중
              </span>
            )}
            {status === 'SOLD' && (
              <span className="px-1.5 py-0.5 text-[10px] font-medium bg-gray-100 text-gray-500 rounded">
                거래완료
              </span>
            )}
            <span className="font-bold text-sm text-gray-900">
              {isFree ? '나눔' : formatPrice(price)}
            </span>
          </div>

          {/* 관심 */}
          {likeCount > 0 && (
            <p className="text-xs text-gray-400 mt-2">
              관심 {likeCount}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}

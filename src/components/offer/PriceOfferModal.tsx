import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { useUIStore } from '../../stores/uiStore';
import { formatPrice } from '../../utils/formatPrice';

interface PriceOfferModalProps {
  isOpen: boolean;
  onClose: () => void;
  productId: number;
  productPrice: number | null;
  productTitle: string;
}

export default function PriceOfferModal({
  isOpen,
  onClose,
  productId,
  productPrice,
  productTitle,
}: PriceOfferModalProps) {
  const navigate = useNavigate();
  const addToast = useUIStore((s) => s.addToast);
  const [priceInput, setPriceInput] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const numericPrice = parseInt(priceInput.replace(/,/g, ''), 10) || 0;
  const percentage = productPrice && productPrice > 0
    ? Math.round((numericPrice / productPrice) * 100)
    : null;

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^0-9]/g, '');
    if (raw === '') {
      setPriceInput('');
      return;
    }
    const num = parseInt(raw, 10);
    setPriceInput(num.toLocaleString('ko-KR'));
  };

  const handleSubmit = async () => {
    if (numericPrice <= 0) {
      addToast('유효한 가격을 입력해주세요.', 'error');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/offers', {
        productId,
        offerPrice: numericPrice,
      });
      addToast('가격 제안을 보냈어요!', 'success');
      onClose();
      navigate(`/chats/${data.chatRoomId}`);
    } catch (err: any) {
      addToast(err.response?.data?.error || '가격 제안에 실패했습니다.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setPriceInput('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={handleClose}>
      <div
        className="bg-white rounded-2xl w-full max-w-sm mx-4 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          {/* 헤더 */}
          <h3 className="text-lg font-bold text-gray-900 mb-1">가격 제안하기</h3>
          <p className="text-sm text-gray-500 mb-5 truncate">
            {productTitle} {productPrice ? `· ${formatPrice(productPrice)}` : ''}
          </p>

          {/* 가격 입력 */}
          <div className="relative mb-2">
            <input
              type="text"
              inputMode="numeric"
              value={priceInput}
              onChange={handlePriceChange}
              placeholder="희망 가격 입력"
              className="w-full px-4 py-3 pr-10 border border-gray-300 rounded-lg text-lg font-medium focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              autoFocus
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">원</span>
          </div>

          {/* 비율 표시 */}
          {percentage !== null && numericPrice > 0 && (
            <p className={`text-xs mb-5 ${
              percentage <= 70 ? 'text-red-500' :
              percentage <= 90 ? 'text-orange-500' :
              'text-green-600'
            }`}>
              원래 가격의 {percentage}% 수준
            </p>
          )}
          {(percentage === null || numericPrice === 0) && <div className="mb-5" />}

          {/* 버튼 */}
          <div className="flex gap-2">
            <button
              onClick={handleClose}
              className="flex-1 py-3 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              취소
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading || numericPrice <= 0}
              className="flex-1 py-3 bg-orange-500 text-white rounded-lg text-sm font-medium hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? '제안 중...' : '제안하기'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

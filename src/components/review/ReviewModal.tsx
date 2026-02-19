import { useState, useEffect } from 'react';
import api from '../../lib/api';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  revieweeId: string;
  revieweeNickname: string;
  productId: number;
  onSubmitted?: () => void;
}

export default function ReviewModal({
  isOpen,
  onClose,
  revieweeId,
  revieweeNickname,
  productId,
  onSubmitted,
}: ReviewModalProps) {
  const [isPositive, setIsPositive] = useState<boolean | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [positiveTags, setPositiveTags] = useState<string[]>([]);
  const [negativeTags, setNegativeTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get<{ positiveTags: string[]; negativeTags: string[] }>('/reviews/tags')
      .then(({ data }) => {
        setPositiveTags(data.positiveTags);
        setNegativeTags(data.negativeTags);
      })
      .catch(() => {});
  }, []);

  const handleTagToggle = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async () => {
    if (isPositive === null) {
      setError('거래 만족도를 선택해주세요.');
      return;
    }
    if (selectedTags.length === 0) {
      setError('태그를 하나 이상 선택해주세요.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await api.post('/reviews', {
        revieweeId,
        productId,
        isPositive,
        tags: selectedTags,
      });
      onSubmitted?.();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || '후기 작성에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const currentTags = isPositive === true ? positiveTags : isPositive === false ? negativeTags : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div
        className="bg-white rounded-2xl w-full max-w-md mx-4 max-h-[80vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-1">거래 후기 보내기</h3>
          <p className="text-sm text-gray-500 mb-6">
            {revieweeNickname}님과의 거래는 어떠셨나요?
          </p>

          {/* 만족도 선택 */}
          <div className="flex gap-3 mb-6">
            <button
              onClick={() => { setIsPositive(true); setSelectedTags([]); }}
              className={`flex-1 py-4 rounded-xl border-2 text-center transition-colors ${
                isPositive === true
                  ? 'border-orange-500 bg-orange-50 text-orange-600'
                  : 'border-gray-200 text-gray-400 hover:border-gray-300'
              }`}
            >
              <span className="text-2xl block mb-1">😊</span>
              <span className="text-sm font-medium">좋아요</span>
            </button>
            <button
              onClick={() => { setIsPositive(false); setSelectedTags([]); }}
              className={`flex-1 py-4 rounded-xl border-2 text-center transition-colors ${
                isPositive === false
                  ? 'border-red-500 bg-red-50 text-red-600'
                  : 'border-gray-200 text-gray-400 hover:border-gray-300'
              }`}
            >
              <span className="text-2xl block mb-1">😞</span>
              <span className="text-sm font-medium">별로예요</span>
            </button>
          </div>

          {/* 태그 선택 */}
          {isPositive !== null && (
            <div className="mb-6">
              <p className="text-sm font-medium text-gray-700 mb-3">어떤 점이 {isPositive ? '좋았' : '별로였'}나요?</p>
              <div className="flex flex-wrap gap-2">
                {currentTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => handleTagToggle(tag)}
                    className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${
                      selectedTags.includes(tag)
                        ? isPositive
                          ? 'border-orange-500 bg-orange-50 text-orange-600'
                          : 'border-red-500 bg-red-50 text-red-600'
                        : 'border-gray-200 text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && (
            <p className="text-sm text-red-500 mb-4">{error}</p>
          )}

          {/* 버튼 */}
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="flex-1 py-3 border border-gray-300 text-gray-600 rounded-lg font-medium hover:bg-gray-50 text-sm"
            >
              다음에
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading || isPositive === null || selectedTags.length === 0}
              className="flex-1 py-3 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {loading ? '보내는 중...' : '후기 보내기'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import api from '../../lib/api';
import { useUIStore } from '../../stores/uiStore';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetType: 'PRODUCT' | 'USER';
  targetId: string;
}

export default function ReportModal({ isOpen, onClose, targetType, targetId }: ReportModalProps) {
  const addToast = useUIStore((s) => s.addToast);
  const [reasons, setReasons] = useState<string[]>([]);
  const [selectedReason, setSelectedReason] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get<{ reasons: string[] }>('/reports/reasons')
      .then(({ data }) => setReasons(data.reasons))
      .catch(() => {});
  }, []);

  const handleSubmit = async () => {
    if (!selectedReason) return;

    setLoading(true);
    try {
      await api.post('/reports', {
        targetType,
        targetId,
        reason: selectedReason,
        description: description.trim() || undefined,
      });
      addToast('신고가 접수되었습니다.');
      onClose();
    } catch (err: any) {
      addToast(err.response?.data?.error || '신고 접수에 실패했습니다.', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div
        className="bg-white rounded-2xl w-full max-w-md mx-4 max-h-[80vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-1">신고하기</h3>
          <p className="text-sm text-gray-500 mb-5">
            {targetType === 'PRODUCT' ? '이 게시글을' : '이 사용자를'} 신고하는 이유를 선택해주세요.
          </p>

          {/* 신고 사유 */}
          <div className="space-y-2 mb-5">
            {reasons.map((reason) => (
              <button
                key={reason}
                onClick={() => setSelectedReason(reason)}
                className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors ${
                  selectedReason === reason
                    ? 'border-orange-500 bg-orange-50 text-orange-600'
                    : 'border-gray-200 text-gray-700 hover:border-gray-300'
                }`}
              >
                {reason}
              </button>
            ))}
          </div>

          {/* 상세 설명 (선택) */}
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="추가 설명 (선택사항)"
            rows={3}
            maxLength={500}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm resize-none mb-5"
          />

          {/* 버튼 */}
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="flex-1 py-3 border border-gray-300 text-gray-600 rounded-lg font-medium hover:bg-gray-50 text-sm"
            >
              취소
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading || !selectedReason}
              className="flex-1 py-3 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {loading ? '접수 중...' : '신고하기'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

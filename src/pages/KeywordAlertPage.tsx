import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { useUIStore } from '../stores/uiStore';

interface KeywordAlert {
  id: number;
  keyword: string;
  regionId: number | null;
  isActive: boolean;
  createdAt: string;
}

export default function KeywordAlertPage() {
  const navigate = useNavigate();
  const addToast = useUIStore((s) => s.addToast);

  const [alerts, setAlerts] = useState<KeywordAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    api.get<KeywordAlert[]>('/alerts')
      .then(({ data }) => setAlerts(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim() || adding) return;

    setAdding(true);
    try {
      const { data } = await api.post<KeywordAlert>('/alerts', { keyword: keyword.trim() });
      setAlerts((prev) => [data, ...prev]);
      setKeyword('');
      addToast('키워드 알림이 등록되었습니다.');
    } catch (err: any) {
      addToast(err.response?.data?.error || '등록에 실패했습니다.', 'error');
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/alerts/${id}`);
      setAlerts((prev) => prev.filter((a) => a.id !== id));
      addToast('키워드 알림이 삭제되었습니다.');
    } catch {
      addToast('삭제에 실패했습니다.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-gray-400 text-sm">불러오는 중...</div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <button
          onClick={() => navigate(-1)}
          className="text-gray-400 hover:text-gray-600"
        >
          ←
        </button>
        <h2 className="text-xl font-bold text-gray-800">키워드 알림</h2>
      </div>

      <p className="text-sm text-gray-500 mb-4">
        등록한 키워드가 포함된 상품이 올라오면 알림을 보내드려요.
      </p>

      {/* 키워드 추가 폼 */}
      <form onSubmit={handleAdd} className="flex gap-2 mb-6">
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="예: 아이폰, 자전거, 맥북"
          maxLength={50}
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
        />
        <button
          type="submit"
          disabled={!keyword.trim() || adding}
          className="px-4 py-2 bg-orange-500 text-white text-sm font-medium rounded-lg hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
        >
          {adding ? '...' : '등록'}
        </button>
      </form>

      {/* 등록된 키워드 목록 */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-gray-700">
          등록된 키워드 ({alerts.length}/30)
        </span>
      </div>

      {alerts.length > 0 ? (
        <div className="space-y-2">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className="flex items-center justify-between px-4 py-3 bg-gray-50 rounded-lg"
            >
              <div className="flex items-center gap-2">
                <span className="text-orange-500">🔔</span>
                <span className="text-sm font-medium text-gray-800">{alert.keyword}</span>
              </div>
              <button
                onClick={() => handleDelete(alert.id)}
                className="text-xs text-gray-400 hover:text-red-500 transition-colors"
              >
                삭제
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-12">
          <span className="text-3xl mb-2">🔑</span>
          <p className="text-gray-400 text-sm">등록된 키워드가 없어요.</p>
          <p className="text-gray-400 text-xs mt-1">관심 키워드를 등록해보세요!</p>
        </div>
      )}
    </div>
  );
}

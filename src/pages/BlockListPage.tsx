import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { useUIStore } from '../stores/uiStore';

interface BlockedUser {
  id: number;
  blockedId: string;
  nickname: string;
  profileImage: string | null;
  createdAt: string;
}

export default function BlockListPage() {
  const navigate = useNavigate();
  const addToast = useUIStore((s) => s.addToast);
  const [blockedUsers, setBlockedUsers] = useState<BlockedUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<BlockedUser[]>('/blocks')
      .then(({ data }) => setBlockedUsers(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleUnblock = async (blockedId: string) => {
    try {
      await api.delete(`/blocks/${blockedId}`);
      setBlockedUsers((prev) => prev.filter((u) => u.blockedId !== blockedId));
      addToast('차단이 해제되었습니다.');
    } catch {
      addToast('차단 해제에 실패했습니다.', 'error');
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
        <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-600">
          ←
        </button>
        <h2 className="text-xl font-bold text-gray-800">차단 관리</h2>
      </div>

      {blockedUsers.length > 0 ? (
        <div className="space-y-3">
          {blockedUsers.map((user) => (
            <div key={user.id} className="flex items-center justify-between px-4 py-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-400 text-lg overflow-hidden">
                  {user.profileImage ? (
                    <img src={user.profileImage} alt="" className="w-full h-full object-cover" />
                  ) : (
                    '👤'
                  )}
                </div>
                <span className="text-sm font-medium text-gray-800">{user.nickname}</span>
              </div>
              <button
                onClick={() => handleUnblock(user.blockedId)}
                className="px-3 py-1.5 text-xs border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-100"
              >
                차단 해제
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16">
          <span className="text-3xl mb-2">🚫</span>
          <p className="text-gray-400 text-sm">차단한 사용자가 없어요.</p>
        </div>
      )}
    </div>
  );
}

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { formatTime } from '../utils/formatTime';
import { NotificationSkeleton } from '../components/ui/Skeleton';
import ErrorState from '../components/ui/ErrorState';

interface NotificationItem {
  id: number;
  type: string;
  title: string | null;
  body: string | null;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

export default function NotificationPage() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchNotifications = () => {
    setLoading(true);
    setError(false);
    api.get<NotificationItem[]>('/notifications')
      .then(({ data }) => setNotifications(data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchNotifications(); }, []);

  const handleReadAll = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {}
  };

  const handleClick = async (notification: NotificationItem) => {
    // 읽음 처리
    if (!notification.isRead) {
      try {
        await api.patch(`/notifications/${notification.id}/read`);
        setNotifications((prev) =>
          prev.map((n) => n.id === notification.id ? { ...n, isRead: true } : n)
        );
      } catch {}
    }

    // 링크가 있으면 이동
    if (notification.link) {
      navigate(notification.link);
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const typeIcon: Record<string, string> = {
    KEYWORD: '🔔',
    CHAT: '💬',
    REVIEW: '⭐',
    LIKE: '❤️',
    PRICE: '💰',
  };

  if (loading) {
    return (
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-800">알림</h2>
        </div>
        <NotificationSkeleton />
      </div>
    );
  }

  if (error) return <ErrorState message="알림을 불러오지 못했어요." onRetry={fetchNotifications} />;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-800">알림</h2>
        <div className="flex items-center gap-3">
          {unreadCount > 0 && (
            <button
              onClick={handleReadAll}
              className="text-xs text-orange-500 hover:text-orange-600"
            >
              모두 읽음
            </button>
          )}
          <button
            onClick={() => navigate('/alerts')}
            className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1"
          >
            🔑 키워드 알림 관리
          </button>
        </div>
      </div>

      {notifications.length > 0 ? (
        <div className="divide-y divide-gray-100">
          {notifications.map((n) => (
            <button
              key={n.id}
              onClick={() => handleClick(n)}
              className={`w-full text-left px-3 py-3 flex items-start gap-3 hover:bg-gray-50 transition-colors ${
                !n.isRead ? 'bg-orange-50/50' : ''
              }`}
            >
              <span className="text-xl flex-shrink-0 mt-0.5">
                {typeIcon[n.type] || '📢'}
              </span>
              <div className="flex-1 min-w-0">
                {n.title && (
                  <p className={`text-sm font-medium ${!n.isRead ? 'text-gray-900' : 'text-gray-600'}`}>
                    {n.title}
                  </p>
                )}
                {n.body && (
                  <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{n.body}</p>
                )}
                <p className="text-[10px] text-gray-400 mt-1">{formatTime(n.createdAt)}</p>
              </div>
              {!n.isRead && (
                <span className="w-2 h-2 rounded-full bg-orange-500 flex-shrink-0 mt-2" />
              )}
            </button>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16">
          <span className="text-3xl mb-2">🔕</span>
          <p className="text-gray-400 text-sm">아직 알림이 없어요.</p>
        </div>
      )}
    </div>
  );
}

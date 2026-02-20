import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { formatTime } from '../utils/formatTime';
import { ChatListSkeleton } from '../components/ui/Skeleton';
import ErrorState from '../components/ui/ErrorState';

interface ChatRoom {
  id: number;
  productId: number | null;
  lastMessage: string | null;
  lastMessageAt: string | null;
  createdAt: string;
  otherUser: {
    id: string;
    nickname: string;
    profileImage: string | null;
  } | null;
  thumbnailUrl: string | null;
  unreadCount: number;
}

export default function ChatListPage() {
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchChats = () => {
    setLoading(true);
    setError(false);
    api.get<ChatRoom[]>('/chats')
      .then(({ data }) => setRooms(data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchChats(); }, []);

  if (loading) return <ChatListSkeleton />;
  if (error) return <ErrorState message="채팅 목록을 불러오지 못했어요." onRetry={fetchChats} />;

  if (rooms.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <span className="text-4xl mb-3">💬</span>
        <p className="text-gray-400 text-sm">아직 채팅이 없어요.</p>
        <p className="text-gray-300 text-xs mt-1">관심 있는 상품에 채팅을 보내보세요!</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-lg font-bold text-gray-800 mb-4">채팅</h2>
      <div className="divide-y divide-gray-100">
        {rooms.map((room) => (
          <Link
            key={room.id}
            to={`/chats/${room.id}`}
            className="flex items-center gap-3 py-3 hover:bg-gray-50 -mx-4 px-4"
          >
            {/* 프로필 이미지 */}
            <div className="w-12 h-12 rounded-full bg-gray-200 flex-shrink-0 flex items-center justify-center text-gray-400 text-lg overflow-hidden">
              {room.otherUser?.profileImage ? (
                <img src={room.otherUser.profileImage} alt="" className="w-full h-full object-cover" />
              ) : (
                '👤'
              )}
            </div>

            {/* 내용 */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-900 truncate">
                  {room.otherUser?.nickname || '알 수 없는 사용자'}
                </span>
                <span className="text-xs text-gray-400 flex-shrink-0 ml-2">
                  {room.lastMessageAt ? formatTime(room.lastMessageAt) : formatTime(room.createdAt)}
                </span>
              </div>
              <div className="flex items-center justify-between mt-0.5">
                <p className="text-xs text-gray-500 truncate">
                  {room.lastMessage || '채팅을 시작해보세요!'}
                </p>
                {room.unreadCount > 0 && (
                  <span className="flex-shrink-0 ml-2 w-5 h-5 bg-orange-500 text-white text-[10px] rounded-full flex items-center justify-center font-medium">
                    {room.unreadCount > 99 ? '99+' : room.unreadCount}
                  </span>
                )}
              </div>
            </div>

            {/* 상품 썸네일 */}
            {room.thumbnailUrl && (
              <div className="w-10 h-10 rounded-md overflow-hidden flex-shrink-0 bg-gray-100">
                <img src={room.thumbnailUrl} alt="" className="w-full h-full object-cover" />
              </div>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}

import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../lib/api';
import { useAuth } from '../hooks/useAuth';
import { useAuthStore } from '../stores/authStore';
import { getSocket } from '../lib/socket';
import { formatPrice } from '../utils/formatPrice';
import PriceOfferBubble from '../components/offer/PriceOfferBubble';
import { useUIStore } from '../stores/uiStore';

interface Message {
  id: number;
  chatRoomId: number;
  senderId: string;
  content: string | null;
  imageUrl: string | null;
  type: string;
  isRead: boolean;
  createdAt: string;
}

interface OtherUser {
  id: string;
  nickname: string;
  profileImage: string | null;
}

interface ProductInfo {
  id: number;
  title: string;
  price: number | null;
  isFree: boolean;
  status: string;
  thumbnailUrl: string | null;
}

interface ChatRoomData {
  room: {
    id: number;
    productId: number | null;
    buyerId: string;
    sellerId: string;
  };
  otherUser: OtherUser;
  product: ProductInfo | null;
  messages: Message[];
}

export default function ChatRoomPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const session = useAuthStore((s) => s.session);

  const [roomData, setRoomData] = useState<ChatRoomData | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const addToast = useUIStore((s) => s.addToast);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  // 채팅방 데이터 로드
  useEffect(() => {
    if (!id) return;

    api.get<ChatRoomData>(`/chats/${id}`)
      .then(({ data }) => {
        setRoomData(data);
        setMessages(data.messages);
      })
      .catch(() => navigate('/chats'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  // Socket.io 연결
  useEffect(() => {
    if (!id || !session?.access_token) return;

    const socket = getSocket(session.access_token);
    const roomId = parseInt(id);

    socket.emit('join_room', roomId);

    const handleNewMessage = (msg: Message) => {
      if (msg.chatRoomId === roomId) {
        setMessages((prev) => {
          // 중복 방지
          if (prev.some((m) => m.id === msg.id)) return prev;
          return [...prev, msg];
        });
      }
    };

    socket.on('new_message', handleNewMessage);

    return () => {
      socket.emit('leave_room', roomId);
      socket.off('new_message', handleNewMessage);
    };
  }, [id, session?.access_token]);

  // 메시지 변경 시 스크롤
  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // 메시지 전송
  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sending || !session?.access_token) return;

    const content = input.trim();
    setInput('');
    setSending(true);

    try {
      const socket = getSocket(session.access_token);
      socket.emit('send_message', { roomId: parseInt(id!), content });
    } catch (err) {
      // Socket 실패 시 REST fallback
      try {
        const { data } = await api.post(`/chats/${id}/messages`, { content });
        setMessages((prev) => [...prev, data]);
      } catch {
        console.error('메시지 전송 실패');
      }
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  // 가격 제안 수락
  const handleOfferAccept = async (offerId: number) => {
    try {
      await api.patch(`/offers/${offerId}/accept`);
      addToast('가격 제안을 수락했어요!', 'success');
    } catch (err: any) {
      addToast(err.response?.data?.error || '수락에 실패했습니다.', 'error');
    }
  };

  // 가격 제안 거절
  const handleOfferReject = async (offerId: number) => {
    try {
      await api.patch(`/offers/${offerId}/reject`);
      addToast('가격 제안을 거절했어요.');
    } catch (err: any) {
      addToast(err.response?.data?.error || '거절에 실패했습니다.', 'error');
    }
  };

  // 현재 유저가 판매자인지 확인
  const isSeller = roomData ? roomData.room.sellerId === profile?.id : false;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-gray-400 text-sm">불러오는 중...</div>
      </div>
    );
  }

  if (!roomData) return null;

  // 시간 포맷 (채팅용: 오후 3:42)
  const formatMessageTime = (dateStr: string) => {
    const d = new Date(dateStr);
    const hours = d.getHours();
    const minutes = d.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? '오후' : '오전';
    const h = hours % 12 || 12;
    return `${ampm} ${h}:${minutes}`;
  };

  // 날짜 구분선 체크
  const getDateLabel = (dateStr: string) => {
    const d = new Date(dateStr);
    return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
  };

  return (
    <div className="flex flex-col -mx-4 -mt-4" style={{ height: 'calc(100vh - 56px - 56px)' }}>
      {/* 헤더 */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-200 bg-white">
        <button onClick={() => navigate('/chats')} className="text-gray-600 hover:text-gray-800">
          ←
        </button>
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="w-8 h-8 rounded-full bg-gray-200 flex-shrink-0 flex items-center justify-center text-gray-400 text-sm overflow-hidden">
            {roomData.otherUser?.profileImage ? (
              <img src={roomData.otherUser.profileImage} alt="" className="w-full h-full object-cover" />
            ) : (
              '👤'
            )}
          </div>
          <span className="text-sm font-medium text-gray-900 truncate">
            {roomData.otherUser?.nickname || '알 수 없는 사용자'}
          </span>
        </div>
      </div>

      {/* 상품 정보 */}
      {roomData.product && (
        <Link
          to={`/products/${roomData.product.id}`}
          className="flex items-center gap-3 px-4 py-2.5 border-b border-gray-100 bg-gray-50 hover:bg-gray-100"
        >
          {roomData.product.thumbnailUrl && (
            <div className="w-10 h-10 rounded-md overflow-hidden flex-shrink-0">
              <img src={roomData.product.thumbnailUrl} alt="" className="w-full h-full object-cover" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-900 truncate">{roomData.product.title}</p>
            <p className="text-xs font-medium text-gray-700">
              {roomData.product.isFree ? '나눔' : formatPrice(roomData.product.price)}
            </p>
          </div>
          {roomData.product.status !== 'SALE' && (
            <span className={`px-1.5 py-0.5 text-[10px] font-medium rounded ${
              roomData.product.status === 'RESERVED' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
            }`}>
              {roomData.product.status === 'RESERVED' ? '예약중' : '거래완료'}
            </span>
          )}
        </Link>
      )}

      {/* 메시지 영역 */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-1">
        {messages.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-400 text-sm">채팅을 시작해보세요!</p>
          </div>
        )}

        {messages.map((msg, index) => {
          const isMine = msg.senderId === profile?.id;
          const showDate = index === 0 || getDateLabel(messages[index - 1].createdAt) !== getDateLabel(msg.createdAt);

          return (
            <div key={msg.id}>
              {/* 날짜 구분선 */}
              {showDate && (
                <div className="flex items-center justify-center my-3">
                  <span className="text-[10px] text-gray-400 bg-gray-100 px-3 py-1 rounded-full">
                    {getDateLabel(msg.createdAt)}
                  </span>
                </div>
              )}

              {/* 메시지 버블 */}
              {msg.type === 'PRICE_OFFER' || msg.type === 'PRICE_RESULT' ? (
                <PriceOfferBubble
                  message={msg}
                  isMine={isMine}
                  isSeller={isSeller}
                  onAccept={handleOfferAccept}
                  onReject={handleOfferReject}
                  formatTime={formatMessageTime}
                />
              ) : (
                <div className={`flex mb-1 ${isMine ? 'justify-end' : 'justify-start'}`}>
                  <div className={`flex items-end gap-1 max-w-[75%] ${isMine ? 'flex-row-reverse' : 'flex-row'}`}>
                    <div
                      className={`px-3 py-2 rounded-2xl text-sm break-words ${
                        isMine
                          ? 'bg-orange-500 text-white rounded-br-md'
                          : 'bg-gray-100 text-gray-900 rounded-bl-md'
                      }`}
                    >
                      {msg.content}
                    </div>
                    <span className="text-[10px] text-gray-400 flex-shrink-0">
                      {formatMessageTime(msg.createdAt)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* 입력 영역 */}
      <form onSubmit={handleSend} className="px-4 py-3 border-t border-gray-200 bg-white">
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="메시지를 입력하세요"
            className="flex-1 px-4 py-2 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white"
            autoComplete="off"
          />
          <button
            type="submit"
            disabled={!input.trim() || sending}
            className="w-9 h-9 bg-orange-500 text-white rounded-full flex items-center justify-center hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex-shrink-0"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}

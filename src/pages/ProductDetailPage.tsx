import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../lib/api';
import { useAuth } from '../hooks/useAuth';
import { formatPrice } from '../utils/formatPrice';
import { formatTime } from '../utils/formatTime';
import ReviewModal from '../components/review/ReviewModal';
import ReportModal from '../components/report/ReportModal';
import PriceOfferModal from '../components/offer/PriceOfferModal';
import { useUIStore } from '../stores/uiStore';
import ErrorState from '../components/ui/ErrorState';

interface ProductImage {
  id: number;
  imageUrl: string;
  displayOrder: number;
}

interface Seller {
  id: string;
  nickname: string;
  profileImage: string | null;
  regionId: number | null;
  mannerTemp: string;
}

interface ProductDetail {
  id: number;
  sellerId: string;
  title: string;
  description: string | null;
  price: number | null;
  isFree: boolean;
  categoryId: number | null;
  status: string;
  regionId: number | null;
  locationText: string | null;
  allowOffer: boolean;
  viewCount: number;
  createdAt: string;
  bumpedAt: string;
  images: ProductImage[];
  seller: Seller;
  regionName: string | null;
  likeCount: number;
}

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile, isAuthenticated } = useAuth();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showMenu, setShowMenu] = useState(false);
  const [showStatusMenu, setShowStatusMenu] = useState(false);

  const [error, setError] = useState(false);
  const [imageErrors, setImageErrors] = useState<Set<number>>(new Set());

  // 찜 상태
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [likeLoading, setLikeLoading] = useState(false);

  // 리뷰 모달
  const [showReviewModal, setShowReviewModal] = useState(false);
  // 신고 모달
  const [showReportModal, setShowReportModal] = useState(false);
  // 가격 제안 모달
  const [showOfferModal, setShowOfferModal] = useState(false);
  const addToast = useUIStore((s) => s.addToast);

  const isOwner = profile && product && profile.id === product.sellerId;

  // 페이지 타이틀 (SEO)
  useEffect(() => {
    if (product) {
      document.title = `${product.title} - 당근마켓`;
    }
    return () => { document.title = '당근마켓'; };
  }, [product]);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(false);
    api.get<ProductDetail>(`/products/${id}`)
      .then(({ data }) => {
        setProduct(data);
        setLikeCount(data.likeCount);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  // 찜 여부 확인
  useEffect(() => {
    if (!id || !isAuthenticated) return;
    api.get<{ liked: boolean }>(`/likes/check/${id}`)
      .then(({ data }) => setLiked(data.liked))
      .catch(() => {});
  }, [id, isAuthenticated]);

  // 찜 토글
  const handleLikeToggle = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (likeLoading) return;

    setLikeLoading(true);
    try {
      if (liked) {
        await api.delete(`/likes/${id}`);
        setLiked(false);
        setLikeCount((prev) => Math.max(0, prev - 1));
      } else {
        await api.post(`/likes/${id}`);
        setLiked(true);
        setLikeCount((prev) => prev + 1);
      }
    } catch (err: any) {
      console.error('찜 토글 오류:', err);
    } finally {
      setLikeLoading(false);
    }
  };

  // 상태 변경
  const handleStatusChange = async (status: string) => {
    try {
      await api.patch(`/products/${id}/status`, { status });
      setProduct((prev) => prev ? { ...prev, status } : null);
      setShowStatusMenu(false);
      setShowMenu(false);
      addToast(`${status === 'SOLD' ? '거래완료' : status === 'RESERVED' ? '예약중' : '판매중'}으로 변경했어요.`);

      // 거래완료 시 후기 작성 유도 (판매자인 경우)
      if (status === 'SOLD' && isOwner) {
        // 판매자가 거래완료했으므로 나중에 구매자가 후기 작성 가능
        addToast('구매자에게 거래 후기를 요청해보세요!', 'info');
      }
    } catch (err: any) {
      addToast(err.response?.data?.error || '상태 변경에 실패했습니다.', 'error');
    }
  };

  // 삭제
  const handleDelete = async () => {
    if (!confirm('정말 삭제하시겠습니까?')) return;
    try {
      await api.delete(`/products/${id}`);
      navigate('/');
    } catch {
      alert('삭제에 실패했습니다.');
    }
  };

  // 끌올
  const handleBump = async () => {
    try {
      await api.patch(`/products/${id}/bump`);
      alert('끌어올리기 완료!');
      setShowMenu(false);
    } catch (err: any) {
      alert(err.response?.data?.error || '끌어올리기에 실패했습니다.');
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto -mx-4 -mt-4 animate-pulse">
        <div className="aspect-square bg-gray-200" />
        <div className="px-4 py-4 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gray-200" />
            <div className="space-y-2 flex-1">
              <div className="h-4 bg-gray-200 rounded w-20" />
              <div className="h-3 bg-gray-200 rounded w-16" />
            </div>
          </div>
          <div className="h-5 bg-gray-200 rounded w-3/4" />
          <div className="h-3 bg-gray-200 rounded w-1/3" />
          <div className="h-7 bg-gray-200 rounded w-1/3" />
          <div className="space-y-2 pt-4 border-t border-gray-100">
            <div className="h-3 bg-gray-200 rounded w-full" />
            <div className="h-3 bg-gray-200 rounded w-5/6" />
            <div className="h-3 bg-gray-200 rounded w-2/3" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        message="상품을 찾을 수 없어요."
        onRetry={() => {
          setLoading(true);
          setError(false);
          api.get<ProductDetail>(`/products/${id}`)
            .then(({ data }) => {
              setProduct(data);
              setLikeCount(data.likeCount);
            })
            .catch(() => setError(true))
            .finally(() => setLoading(false));
        }}
      />
    );
  }

  if (!product) return null;

  const statusLabel: Record<string, string> = {
    SALE: '판매중',
    RESERVED: '예약중',
    SOLD: '거래완료',
    HIDDEN: '숨김',
  };

  const mannerTemp = parseFloat(product.seller.mannerTemp);
  const mannerEmoji = mannerTemp >= 40 ? '😊' : mannerTemp >= 36.5 ? '🙂' : '😐';

  return (
    <div className="max-w-2xl mx-auto -mx-4 -mt-4">
      {/* 이미지 슬라이더 */}
      {product.images.length > 0 ? (
        <div className="relative bg-gray-100">
          <div className="aspect-square overflow-hidden">
            {imageErrors.has(currentImageIndex) ? (
              <div className="w-full h-full flex items-center justify-center text-gray-300 text-5xl bg-gray-100">
                📷
              </div>
            ) : (
              <img
                src={product.images[currentImageIndex].imageUrl}
                alt={product.title}
                className="w-full h-full object-cover"
                loading={currentImageIndex === 0 ? 'eager' : 'lazy'}
                onError={() => setImageErrors(prev => new Set(prev).add(currentImageIndex))}
              />
            )}
          </div>
          {/* 화살표 */}
          {product.images.length > 1 && (
            <>
              {currentImageIndex > 0 && (
                <button
                  onClick={() => setCurrentImageIndex(currentImageIndex - 1)}
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 rounded-full flex items-center justify-center shadow"
                >
                  ‹
                </button>
              )}
              {currentImageIndex < product.images.length - 1 && (
                <button
                  onClick={() => setCurrentImageIndex(currentImageIndex + 1)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 rounded-full flex items-center justify-center shadow"
                >
                  ›
                </button>
              )}
              {/* 도트 */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                {product.images.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentImageIndex(i)}
                    className={`w-2 h-2 rounded-full ${i === currentImageIndex ? 'bg-white' : 'bg-white/50'}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="aspect-video bg-gray-100 flex items-center justify-center text-gray-300 text-5xl">
          📷
        </div>
      )}

      <div className="px-4 py-4">
        {/* 판매자 정보 */}
        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-400 text-lg overflow-hidden">
              {product.seller.profileImage ? (
                <img src={product.seller.profileImage} alt="" className="w-full h-full object-cover" />
              ) : (
                '👤'
              )}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">{product.seller.nickname}</p>
              <p className="text-xs text-gray-500">{product.regionName || '지역 미설정'}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500">매너온도</p>
            <p className="text-sm font-medium text-orange-500">
              {mannerTemp.toFixed(1)}°C {mannerEmoji}
            </p>
          </div>
        </div>

        {/* 상태 뱃지 + 케밥 메뉴 */}
        <div className="flex items-start justify-between mt-4">
          <div>
            {product.status !== 'SALE' && (
              <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded mb-2 ${
                product.status === 'RESERVED' ? 'bg-green-100 text-green-700' :
                product.status === 'SOLD' ? 'bg-gray-100 text-gray-500' :
                'bg-gray-100 text-gray-500'
              }`}>
                {statusLabel[product.status]}
              </span>
            )}
            <h1 className="text-lg font-bold text-gray-900">{product.title}</h1>
            <p className="text-xs text-gray-500 mt-1">
              {formatTime(product.createdAt)}
              {product.viewCount > 0 && ` · 조회 ${product.viewCount}`}
              {likeCount > 0 && ` · 관심 ${likeCount}`}
            </p>
          </div>

          {/* 케밥 메뉴 (본인만) */}
          {isOwner && (
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-2 text-gray-400 hover:text-gray-600"
              >
                ⋮
              </button>
              {showMenu && (
                <div className="absolute right-0 top-10 w-36 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                  <Link
                    to={`/products/${id}/edit`}
                    className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                  >
                    수정
                  </Link>
                  <button
                    onClick={() => setShowStatusMenu(!showStatusMenu)}
                    className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                  >
                    상태 변경
                  </button>
                  {showStatusMenu && (
                    <div className="border-t border-gray-100">
                      {['SALE', 'RESERVED', 'SOLD', 'HIDDEN'].map((s) => (
                        <button
                          key={s}
                          onClick={() => handleStatusChange(s)}
                          className={`w-full text-left px-6 py-2 text-xs hover:bg-gray-50 ${
                            product.status === s ? 'text-orange-500 font-medium' : 'text-gray-600'
                          }`}
                        >
                          {statusLabel[s]}
                        </button>
                      ))}
                    </div>
                  )}
                  <button
                    onClick={handleBump}
                    className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                  >
                    끌어올리기
                  </button>
                  <button
                    onClick={handleDelete}
                    className="w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 border-t border-gray-100"
                  >
                    삭제
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 가격 */}
        <div className="mt-4">
          <p className="text-xl font-bold text-gray-900">
            {product.isFree ? '나눔 🧡' : formatPrice(product.price)}
          </p>
          {product.allowOffer && !product.isFree && (
            <p className="text-xs text-gray-500 mt-0.5">가격 제안 가능</p>
          )}
        </div>

        {/* 설명 */}
        {product.description && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
              {product.description}
            </p>
          </div>
        )}

        {/* 거래 장소 */}
        {product.locationText && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-500 mb-1">거래 희망 장소</p>
            <p className="text-sm text-gray-700">📍 {product.locationText}</p>
          </div>
        )}

        {/* 공유 + 신고 */}
        <div className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-4">
          <button
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              addToast('링크가 복사되었습니다.');
            }}
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700"
          >
            🔗 공유
          </button>
          {!isOwner && isAuthenticated && (
            <button
              onClick={() => setShowReportModal(true)}
              className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-500"
            >
              🚨 신고
            </button>
          )}
        </div>
      </div>

      {/* 하단 액션 바 */}
      <div className="sticky bottom-14 bg-white border-t border-gray-200 px-4 py-3 flex items-center justify-between">
        <button
          onClick={handleLikeToggle}
          disabled={likeLoading}
          className={`text-2xl transition-colors ${liked ? 'text-red-500' : 'text-gray-300 hover:text-red-300'}`}
        >
          {liked ? '❤️' : '♡'}
        </button>
        <div className="flex items-center gap-3">
          <span className="text-lg font-bold text-gray-900">
            {product.isFree ? '나눔 🧡' : formatPrice(product.price)}
          </span>
          {/* 거래완료 상품 → 구매자가 후기 작성 */}
          {!isOwner && product.status === 'SOLD' && isAuthenticated && (
            <button
              onClick={() => setShowReviewModal(true)}
              className="px-4 py-2.5 bg-green-500 text-white text-sm font-medium rounded-lg hover:bg-green-600"
            >
              후기 남기기
            </button>
          )}
          {!isOwner && product.status !== 'SOLD' && (
            <>
              {product.allowOffer && !product.isFree && product.status === 'SALE' && (
                <button
                  onClick={() => {
                    if (!isAuthenticated) { navigate('/login'); return; }
                    setShowOfferModal(true);
                  }}
                  className="px-4 py-2.5 border border-orange-500 text-orange-500 text-sm font-medium rounded-lg hover:bg-orange-50"
                >
                  가격 제안
                </button>
              )}
              <button
                onClick={async () => {
                  if (!isAuthenticated) { navigate('/login'); return; }
                  try {
                    const { data } = await api.post('/chats', { productId: product.id });
                    navigate(`/chats/${data.id}`);
                  } catch (err: any) {
                    alert(err.response?.data?.error || '채팅방 생성에 실패했습니다.');
                  }
                }}
                className="px-5 py-2.5 bg-orange-500 text-white text-sm font-medium rounded-lg hover:bg-orange-600"
              >
                채팅하기
              </button>
            </>
          )}
        </div>
      </div>

      {/* 신고 모달 */}
      <ReportModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        targetType="PRODUCT"
        targetId={String(product.id)}
      />

      {/* 가격 제안 모달 */}
      <PriceOfferModal
        isOpen={showOfferModal}
        onClose={() => setShowOfferModal(false)}
        productId={product.id}
        productPrice={product.price}
        productTitle={product.title}
      />

      {/* 후기 모달 */}
      <ReviewModal
        isOpen={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        revieweeId={product.sellerId}
        revieweeNickname={product.seller.nickname}
        productId={product.id}
        onSubmitted={() => {
          addToast('후기가 전송되었습니다!', 'success');
        }}
      />
    </div>
  );
}

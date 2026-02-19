import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../lib/api';
import ProductCard from '../components/product/ProductCard';

interface ProductItem {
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

interface UserProfile {
  id: string;
  nickname: string;
  profileImage: string | null;
  mannerTemp: string;
  createdAt: string;
  regionName: string | null;
  productCount: number;
  reviewCount: number;
}

interface ReviewSummary {
  total: number;
  positiveCount: number;
  negativeCount: number;
  tagCounts: Record<string, number>;
}

export default function UserProfilePage() {
  const { id } = useParams<{ id: string }>();
  const [userInfo, setUserInfo] = useState<UserProfile | null>(null);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [reviewSummary, setReviewSummary] = useState<ReviewSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);

    Promise.all([
      api.get<UserProfile>(`/users/${id}`),
      api.get<ProductItem[]>(`/users/${id}/products`),
      api.get<{ summary: ReviewSummary }>(`/reviews/user/${id}`),
    ])
      .then(([userRes, productsRes, reviewsRes]) => {
        setUserInfo(userRes.data);
        setProducts(productsRes.data);
        setReviewSummary(reviewsRes.data.summary);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-gray-400 text-sm">불러오는 중...</div>
      </div>
    );
  }

  if (!userInfo) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <span className="text-4xl mb-3">😢</span>
        <p className="text-gray-400 text-sm">사용자를 찾을 수 없어요.</p>
      </div>
    );
  }

  const mannerTemp = parseFloat(userInfo.mannerTemp);
  const mannerEmoji = mannerTemp >= 40 ? '😊' : mannerTemp >= 36.5 ? '🙂' : '😐';
  const mannerColor = mannerTemp >= 40 ? 'text-green-500' : mannerTemp >= 36.5 ? 'text-orange-500' : 'text-gray-500';
  const mannerBarWidth = Math.min(100, Math.max(0, (mannerTemp / 50) * 100));

  // 상위 태그 정렬
  const topTags = reviewSummary
    ? Object.entries(reviewSummary.tagCounts).sort((a, b) => b[1] - a[1]).slice(0, 5)
    : [];

  return (
    <div>
      {/* 프로필 헤더 */}
      <div className="pb-4 border-b border-gray-100">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center text-gray-400 text-2xl overflow-hidden flex-shrink-0">
            {userInfo.profileImage ? (
              <img src={userInfo.profileImage} alt="" className="w-full h-full object-cover" />
            ) : (
              '👤'
            )}
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">{userInfo.nickname}</h2>
            <p className="text-xs text-gray-500">
              {userInfo.regionName || '지역 미설정'}
              {userInfo.createdAt && ` · ${new Date(userInfo.createdAt).getFullYear()}년 가입`}
            </p>
          </div>
        </div>

        {/* 매너온도 */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-gray-500">매너온도</span>
            <span className={`text-sm font-bold ${mannerColor}`}>
              {mannerTemp.toFixed(1)}°C {mannerEmoji}
            </span>
          </div>
          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full bg-orange-400 rounded-full" style={{ width: `${mannerBarWidth}%` }} />
          </div>
        </div>

        {/* 통계 */}
        <div className="flex gap-6 mt-4">
          <div className="text-center">
            <p className="text-lg font-bold text-gray-900">{userInfo.productCount}</p>
            <p className="text-xs text-gray-500">판매 상품</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-gray-900">{userInfo.reviewCount}</p>
            <p className="text-xs text-gray-500">거래 후기</p>
          </div>
        </div>
      </div>

      {/* 받은 매너 평가 */}
      {topTags.length > 0 && (
        <div className="py-4 border-b border-gray-100">
          <h3 className="text-sm font-bold text-gray-800 mb-3">받은 매너 평가</h3>
          <div className="space-y-2">
            {topTags.map(([tag, count]) => (
              <div key={tag} className="flex items-center gap-2">
                <span className="text-xs text-gray-600 flex-1">{tag}</span>
                <span className="text-xs font-medium text-orange-500">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 판매 상품 */}
      <div className="mt-4">
        <h3 className="text-sm font-bold text-gray-800 mb-2">
          판매 상품 ({products.length})
        </h3>
        {products.length > 0 ? (
          products.map((product) => (
            <ProductCard
              key={product.id}
              id={product.id}
              title={product.title}
              price={product.price}
              isFree={product.isFree}
              status={product.status}
              thumbnailUrl={product.thumbnailUrl}
              regionName={product.regionName}
              bumpedAt={product.bumpedAt}
              likeCount={product.likeCount}
            />
          ))
        ) : (
          <div className="py-8 text-center">
            <p className="text-gray-400 text-sm">아직 판매 중인 상품이 없어요.</p>
          </div>
        )}
      </div>
    </div>
  );
}

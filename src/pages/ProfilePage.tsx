import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { useAuth } from '../hooks/useAuth';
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
  regionId: number | null;
  mannerTemp: string;
  createdAt: string;
  regionName: string | null;
  productCount: number;
  reviewCount: number;
}

export default function ProfilePage() {
  const { profile, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [userInfo, setUserInfo] = useState<UserProfile | null>(null);
  const [tab, setTab] = useState<'selling' | 'likes'>('selling');
  const [sellingProducts, setSellingProducts] = useState<ProductItem[]>([]);
  const [likedProducts, setLikedProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);

  // 프로필 로드
  useEffect(() => {
    if (!profile?.id) return;

    setLoading(true);
    api.get<UserProfile>(`/users/${profile.id}`)
      .then(({ data }) => setUserInfo(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [profile?.id]);

  // 판매 상품 로드
  useEffect(() => {
    if (!profile?.id) return;
    api.get<ProductItem[]>(`/users/${profile.id}/products`)
      .then(({ data }) => setSellingProducts(data))
      .catch(() => {});
  }, [profile?.id]);

  // 찜 목록 로드
  useEffect(() => {
    if (!isAuthenticated) return;
    api.get<ProductItem[]>('/likes')
      .then(({ data }) => setLikedProducts(data))
      .catch(() => {});
  }, [isAuthenticated]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-gray-400 text-sm">불러오는 중...</div>
      </div>
    );
  }

  if (!userInfo) return null;

  const mannerTemp = parseFloat(userInfo.mannerTemp);
  const mannerEmoji = mannerTemp >= 40 ? '😊' : mannerTemp >= 36.5 ? '🙂' : '😐';
  const mannerColor = mannerTemp >= 40 ? 'text-green-500' : mannerTemp >= 36.5 ? 'text-orange-500' : 'text-gray-500';
  const mannerBarWidth = Math.min(100, Math.max(0, (mannerTemp / 50) * 100));

  const currentProducts = tab === 'selling' ? sellingProducts : likedProducts;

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
          <div className="flex-1">
            <h2 className="text-lg font-bold text-gray-900">{userInfo.nickname}</h2>
            <p className="text-xs text-gray-500">
              {userInfo.regionName || '지역 미설정'}
              {userInfo.createdAt && ` · ${new Date(userInfo.createdAt).getFullYear()}년 가입`}
            </p>
          </div>
          <button
            onClick={() => navigate('/profile/edit')}
            className="px-3 py-1.5 text-xs border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
          >
            프로필 수정
          </button>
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
            <div
              className="h-full bg-orange-400 rounded-full transition-all"
              style={{ width: `${mannerBarWidth}%` }}
            />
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

      {/* 탭 */}
      <div className="flex border-b border-gray-200 mt-4">
        <button
          onClick={() => setTab('selling')}
          className={`flex-1 py-3 text-sm font-medium text-center border-b-2 transition-colors ${
            tab === 'selling'
              ? 'text-orange-500 border-orange-500'
              : 'text-gray-400 border-transparent hover:text-gray-600'
          }`}
        >
          판매 상품 ({sellingProducts.length})
        </button>
        <button
          onClick={() => setTab('likes')}
          className={`flex-1 py-3 text-sm font-medium text-center border-b-2 transition-colors ${
            tab === 'likes'
              ? 'text-orange-500 border-orange-500'
              : 'text-gray-400 border-transparent hover:text-gray-600'
          }`}
        >
          관심 목록 ({likedProducts.length})
        </button>
      </div>

      {/* 상품 목록 */}
      {currentProducts.length > 0 ? (
        <div>
          {currentProducts.map((product) => (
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
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16">
          <span className="text-3xl mb-2">{tab === 'selling' ? '🏷️' : '💛'}</span>
          <p className="text-gray-400 text-sm">
            {tab === 'selling' ? '아직 판매 중인 상품이 없어요.' : '아직 관심 목록이 없어요.'}
          </p>
        </div>
      )}
    </div>
  );
}

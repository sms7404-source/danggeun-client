import { useState, useEffect, useCallback, useRef } from 'react';
import api from '../lib/api';
import { useRegionStore } from '../stores/regionStore';
import ProductCard from '../components/product/ProductCard';
import { ProductListSkeleton } from '../components/ui/Skeleton';
import ErrorState from '../components/ui/ErrorState';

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

export default function HomePage() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [nextCursor, setNextCursor] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [onlySale, setOnlySale] = useState(false);
  const [error, setError] = useState(false);
  const { currentRegion } = useRegionStore();
  const observerRef = useRef<HTMLDivElement>(null);

  const fetchProducts = useCallback(async (cursor?: number) => {
    try {
      const params: Record<string, string> = { limit: '20' };
      if (currentRegion?.id) params.regionId = String(currentRegion.id);
      if (onlySale) params.status = 'SALE';
      if (cursor) params.cursor = String(cursor);

      const { data } = await api.get<{ products: ProductItem[]; nextCursor: number | null }>('/products', { params });

      if (cursor) {
        setProducts((prev) => [...prev, ...data.products]);
      } else {
        setProducts(data.products);
      }
      setNextCursor(data.nextCursor);
    } catch (err) {
      console.error('상품 목록 조회 오류:', err);
      if (!cursor) setError(true);
    }
  }, [currentRegion?.id, onlySale]);

  // 초기 로드
  useEffect(() => {
    setLoading(true);
    setError(false);
    fetchProducts().finally(() => setLoading(false));
  }, [fetchProducts]);

  // 무한 스크롤
  useEffect(() => {
    if (!observerRef.current || !nextCursor) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && nextCursor && !loadingMore) {
          setLoadingMore(true);
          fetchProducts(nextCursor).finally(() => setLoadingMore(false));
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(observerRef.current);
    return () => observer.disconnect();
  }, [nextCursor, loadingMore, fetchProducts]);

  return (
    <div>
      {/* 필터 */}
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-lg font-bold text-gray-800">
          {currentRegion ? `${currentRegion.name} 중고거래` : '중고거래'}
        </h2>
        <label className="flex items-center gap-1.5 cursor-pointer">
          <input
            type="checkbox"
            checked={onlySale}
            onChange={(e) => setOnlySale(e.target.checked)}
            className="w-4 h-4 text-orange-500 border-gray-300 rounded focus:ring-orange-500"
          />
          <span className="text-xs text-gray-600">거래 가능만 보기</span>
        </label>
      </div>

      {/* 로딩 스켈레톤 */}
      {loading && <ProductListSkeleton count={5} />}

      {/* 에러 상태 */}
      {!loading && error && (
        <ErrorState
          message="상품 목록을 불러오지 못했어요."
          onRetry={() => {
            setLoading(true);
            setError(false);
            fetchProducts().finally(() => setLoading(false));
          }}
        />
      )}

      {/* 상품 목록 */}
      {!loading && products.length > 0 && (
        <div>
          {products.map((product) => (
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

          {/* 무한 스크롤 감지 */}
          {nextCursor && (
            <div ref={observerRef} className="py-4 text-center">
              {loadingMore && <span className="text-gray-400 text-sm">더 불러오는 중...</span>}
            </div>
          )}
        </div>
      )}

      {/* 빈 상태 */}
      {!loading && products.length === 0 && (
        <div className="flex flex-col items-center justify-center min-h-[40vh]">
          <span className="text-4xl mb-3">🥕</span>
          <p className="text-gray-400 text-sm">
            {currentRegion
              ? `${currentRegion.name}에 올라온 상품이 없어요.`
              : '아직 올라온 상품이 없어요.'}
          </p>
          <p className="text-gray-300 text-xs mt-1">첫 번째 상품을 등록해보세요!</p>
        </div>
      )}
    </div>
  );
}

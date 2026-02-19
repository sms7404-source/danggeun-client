import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../lib/api';
import ProductCard from '../components/product/ProductCard';
import type { Category } from '../types';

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

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQuery);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [nextCursor, setNextCursor] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searched, setSearched] = useState(!!initialQuery);

  // 카테고리 필터
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [onlySale, setOnlySale] = useState(false);

  const observerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 카테고리 로드
  useEffect(() => {
    api.get<Category[]>('/categories').then(({ data }) => setCategories(data)).catch(() => {});
  }, []);

  // 검색 실행
  const fetchProducts = useCallback(async (q: string, cursor?: number) => {
    if (!q.trim()) return;

    try {
      const params: Record<string, string> = { search: q.trim(), limit: '20' };
      if (selectedCategory) params.categoryId = String(selectedCategory);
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
      console.error('검색 오류:', err);
    }
  }, [selectedCategory, onlySale]);

  // 검색 제출
  const handleSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!query.trim()) return;

    setSearchQuery(query.trim());
    setSearchParams({ q: query.trim() });
    setSearched(true);
    setLoading(true);
    setProducts([]);
    setNextCursor(null);
    fetchProducts(query.trim()).finally(() => setLoading(false));
  };

  // 필터 변경 시 재검색
  useEffect(() => {
    if (!searchQuery) return;
    setLoading(true);
    setProducts([]);
    setNextCursor(null);
    fetchProducts(searchQuery).finally(() => setLoading(false));
  }, [selectedCategory, onlySale, fetchProducts, searchQuery]);

  // 초기 쿼리가 있으면 자동 검색
  useEffect(() => {
    if (initialQuery) {
      setLoading(true);
      fetchProducts(initialQuery).finally(() => setLoading(false));
    } else {
      inputRef.current?.focus();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 무한 스크롤
  useEffect(() => {
    if (!observerRef.current || !nextCursor) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && nextCursor && !loadingMore && searchQuery) {
          setLoadingMore(true);
          fetchProducts(searchQuery, nextCursor).finally(() => setLoadingMore(false));
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(observerRef.current);
    return () => observer.disconnect();
  }, [nextCursor, loadingMore, fetchProducts, searchQuery]);

  return (
    <div>
      {/* 검색 바 */}
      <form onSubmit={handleSearch} className="mb-4">
        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="검색어를 입력하세요"
            className="w-full px-4 py-2.5 pl-10 bg-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white"
          />
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          {query && (
            <button
              type="button"
              onClick={() => { setQuery(''); inputRef.current?.focus(); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          )}
        </div>
      </form>

      {/* 필터 */}
      {searched && (
        <div className="mb-4 space-y-2">
          {/* 카테고리 필터 */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-3 py-1.5 text-xs rounded-full whitespace-nowrap border transition-colors ${
                !selectedCategory
                  ? 'bg-orange-500 text-white border-orange-500'
                  : 'bg-white text-gray-600 border-gray-300 hover:border-orange-400'
              }`}
            >
              전체
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id === selectedCategory ? null : cat.id)}
                className={`px-3 py-1.5 text-xs rounded-full whitespace-nowrap border transition-colors ${
                  selectedCategory === cat.id
                    ? 'bg-orange-500 text-white border-orange-500'
                    : 'bg-white text-gray-600 border-gray-300 hover:border-orange-400'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* 거래 가능만 */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-700">
              &apos;{searchQuery}&apos; 검색 결과
            </span>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={onlySale}
                onChange={(e) => setOnlySale(e.target.checked)}
                className="w-4 h-4 text-orange-500 border-gray-300 rounded focus:ring-orange-500"
              />
              <span className="text-xs text-gray-600">거래 가능만</span>
            </label>
          </div>
        </div>
      )}

      {/* 로딩 */}
      {loading && (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="text-gray-400 text-sm">검색 중...</div>
        </div>
      )}

      {/* 검색 결과 */}
      {!loading && searched && products.length > 0 && (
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

          {nextCursor && (
            <div ref={observerRef} className="py-4 text-center">
              {loadingMore && <span className="text-gray-400 text-sm">더 불러오는 중...</span>}
            </div>
          )}
        </div>
      )}

      {/* 빈 결과 */}
      {!loading && searched && products.length === 0 && (
        <div className="flex flex-col items-center justify-center min-h-[40vh]">
          <span className="text-4xl mb-3">🔍</span>
          <p className="text-gray-400 text-sm">
            &apos;{searchQuery}&apos;에 대한 검색 결과가 없어요.
          </p>
          <p className="text-gray-300 text-xs mt-1">다른 키워드로 검색해보세요.</p>
        </div>
      )}

      {/* 검색 전 */}
      {!searched && !loading && (
        <div className="flex flex-col items-center justify-center min-h-[40vh]">
          <span className="text-4xl mb-3">🥕</span>
          <p className="text-gray-400 text-sm">찾고 싶은 물건을 검색해보세요!</p>
        </div>
      )}
    </div>
  );
}

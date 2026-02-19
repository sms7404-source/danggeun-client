import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import type { Category } from '../types';

export default function ProductNewPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 폼 상태
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [isFree, setIsFree] = useState(false);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [locationText, setLocationText] = useState('');
  const [allowOffer, setAllowOffer] = useState(true);

  // 이미지 상태
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  // 카테고리
  const [categories, setCategories] = useState<Category[]>([]);

  // 로딩/에러
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 카테고리 로드
  useEffect(() => {
    api.get<Category[]>('/categories').then(({ data }) => {
      setCategories(data);
    }).catch(() => {});
  }, []);

  // 이미지 선택
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (imageFiles.length + files.length > 10) {
      alert('이미지는 최대 10장까지 등록할 수 있습니다.');
      return;
    }

    const newFiles = [...imageFiles, ...files];
    setImageFiles(newFiles);

    // 미리보기 생성
    const newPreviews = files.map((file) => URL.createObjectURL(file));
    setImagePreviews([...imagePreviews, ...newPreviews]);

    // input 초기화
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // 이미지 삭제
  const handleImageRemove = (index: number) => {
    URL.revokeObjectURL(imagePreviews[index]);
    setImageFiles(imageFiles.filter((_, i) => i !== index));
    setImagePreviews(imagePreviews.filter((_, i) => i !== index));
  };

  // 가격 입력 처리
  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    setPrice(value);
  };

  // 나눔 토글
  const handleFreeToggle = () => {
    setIsFree(!isFree);
    if (!isFree) setPrice('');
  };

  // 제출
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('제목을 입력하세요.');
      return;
    }

    setLoading(true);

    try {
      // 1. 이미지 업로드
      let imageUrls: string[] = [];
      if (imageFiles.length > 0) {
        const formData = new FormData();
        imageFiles.forEach((file) => formData.append('images', file));

        const { data } = await api.post<{ urls: string[] }>('/upload/images', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        imageUrls = data.urls;
      }

      // 2. 상품 등록
      const { data: product } = await api.post('/products', {
        title: title.trim(),
        description: description.trim() || undefined,
        price: isFree ? 0 : (price ? parseInt(price) : null),
        isFree,
        categoryId,
        locationText: locationText.trim() || undefined,
        allowOffer,
        imageUrls,
      });

      navigate(`/products/${product.id}`);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || '상품 등록에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto">
      <h2 className="text-xl font-bold text-gray-800 mb-6">내 물건 팔기</h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 이미지 업로드 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            상품 이미지 ({imagePreviews.length}/10)
          </label>
          <div className="flex gap-2 flex-wrap">
            {/* 추가 버튼 */}
            {imagePreviews.length < 10 && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-20 h-20 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center text-gray-400 hover:border-orange-400 hover:text-orange-400 transition-colors"
              >
                <span className="text-2xl">+</span>
                <span className="text-[10px]">사진</span>
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageSelect}
              className="hidden"
            />

            {/* 미리보기 */}
            {imagePreviews.map((preview, index) => (
              <div key={index} className="relative w-20 h-20">
                <img
                  src={preview}
                  alt={`미리보기 ${index + 1}`}
                  className="w-20 h-20 object-cover rounded-lg border border-gray-200"
                />
                <button
                  type="button"
                  onClick={() => handleImageRemove(index)}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-gray-700 text-white rounded-full text-xs flex items-center justify-center hover:bg-red-500"
                >
                  ✕
                </button>
                {index === 0 && (
                  <span className="absolute bottom-0 left-0 right-0 bg-orange-500 text-white text-[10px] text-center rounded-b-lg py-0.5">
                    대표
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 제목 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">제목</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="상품 제목을 입력하세요"
            maxLength={100}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
            required
          />
        </div>

        {/* 카테고리 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">카테고리</label>
          <select
            value={categoryId || ''}
            onChange={(e) => setCategoryId(e.target.value ? parseInt(e.target.value) : null)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm bg-white"
          >
            <option value="">카테고리 선택</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>

        {/* 가격 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">가격</label>
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <input
                type="text"
                value={isFree ? '' : (price ? parseInt(price).toLocaleString('ko-KR') : '')}
                onChange={handlePriceChange}
                placeholder={isFree ? '나눔' : '가격을 입력하세요'}
                disabled={isFree}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm disabled:bg-gray-100 disabled:text-gray-400"
              />
              {!isFree && price && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">원</span>
              )}
            </div>
            <label className="flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
              <input
                type="checkbox"
                checked={isFree}
                onChange={handleFreeToggle}
                className="w-4 h-4 text-orange-500 border-gray-300 rounded focus:ring-orange-500"
              />
              <span className="text-sm text-gray-700">나눔</span>
            </label>
          </div>
        </div>

        {/* 상세 설명 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">자세한 설명</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="상품 상태, 구매 시기, 사용감 등을 적어주세요."
            rows={5}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm resize-none"
          />
        </div>

        {/* 거래 희망 장소 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">거래 희망 장소</label>
          <input
            type="text"
            value={locationText}
            onChange={(e) => setLocationText(e.target.value)}
            placeholder="예: 다산동 스타벅스 앞"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
          />
        </div>

        {/* 가격 제안 */}
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">가격 제안 받기</span>
          <button
            type="button"
            onClick={() => setAllowOffer(!allowOffer)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              allowOffer ? 'bg-orange-500' : 'bg-gray-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                allowOffer ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* 에러 메시지 */}
        {error && (
          <p className="text-sm text-red-500">{error}</p>
        )}

        {/* 등록 버튼 */}
        <button
          type="submit"
          disabled={loading || !title.trim()}
          className="w-full py-3 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? '등록 중...' : '등록하기'}
        </button>
      </form>
    </div>
  );
}

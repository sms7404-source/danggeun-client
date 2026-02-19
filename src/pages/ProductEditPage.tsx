import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../lib/api';
import type { Category } from '../types';
import { useUIStore } from '../stores/uiStore';

interface ProductImage {
  id: number;
  imageUrl: string;
  displayOrder: number;
}

interface ProductDetail {
  id: number;
  title: string;
  description: string | null;
  price: number | null;
  isFree: boolean;
  categoryId: number | null;
  status: string;
  locationText: string | null;
  allowOffer: boolean;
  images: ProductImage[];
}

export default function ProductEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const addToast = useUIStore((s) => s.addToast);

  // 폼 상태
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [isFree, setIsFree] = useState(false);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [locationText, setLocationText] = useState('');
  const [allowOffer, setAllowOffer] = useState(true);

  // 기존 이미지
  const [existingImages, setExistingImages] = useState<ProductImage[]>([]);
  // 새 이미지
  const [newImageFiles, setNewImageFiles] = useState<File[]>([]);
  const [newImagePreviews, setNewImagePreviews] = useState<string[]>([]);

  // 카테고리
  const [categories, setCategories] = useState<Category[]>([]);

  // 로딩/에러
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // 상품 데이터 + 카테고리 로드
  useEffect(() => {
    if (!id) return;

    Promise.all([
      api.get<ProductDetail>(`/products/${id}`),
      api.get<Category[]>('/categories'),
    ])
      .then(([productRes, categoryRes]) => {
        const p = productRes.data;
        setTitle(p.title);
        setDescription(p.description || '');
        setPrice(p.price ? String(p.price) : '');
        setIsFree(p.isFree);
        setCategoryId(p.categoryId);
        setLocationText(p.locationText || '');
        setAllowOffer(p.allowOffer);
        setExistingImages(p.images || []);
        setCategories(categoryRes.data);
      })
      .catch(() => {
        addToast('상품 정보를 불러올 수 없습니다.', 'error');
        navigate('/');
      })
      .finally(() => setLoading(false));
  }, [id]);

  // 새 이미지 선택
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const totalCount = existingImages.length + newImageFiles.length + files.length;
    if (totalCount > 10) {
      addToast('이미지는 최대 10장까지 등록할 수 있습니다.', 'error');
      return;
    }

    setNewImageFiles((prev) => [...prev, ...files]);
    setNewImagePreviews((prev) => [...prev, ...files.map((f) => URL.createObjectURL(f))]);

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // 기존 이미지 삭제
  const handleExistingImageRemove = (index: number) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  };

  // 새 이미지 삭제
  const handleNewImageRemove = (index: number) => {
    URL.revokeObjectURL(newImagePreviews[index]);
    setNewImageFiles((prev) => prev.filter((_, i) => i !== index));
    setNewImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  // 가격 입력
  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    setPrice(value);
  };

  // 나눔 토글
  const handleFreeToggle = () => {
    setIsFree(!isFree);
    if (!isFree) setPrice('');
  };

  // 저장
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('제목을 입력하세요.');
      return;
    }

    setSaving(true);

    try {
      // 새 이미지 업로드
      let newImageUrls: string[] = [];
      if (newImageFiles.length > 0) {
        const formData = new FormData();
        newImageFiles.forEach((file) => formData.append('images', file));
        const { data } = await api.post<{ urls: string[] }>('/upload/images', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        newImageUrls = data.urls;
      }

      // 기존 이미지 URL + 새 이미지 URL
      const allImageUrls = [
        ...existingImages.map((img) => img.imageUrl),
        ...newImageUrls,
      ];

      await api.put(`/products/${id}`, {
        title: title.trim(),
        description: description.trim() || undefined,
        price: isFree ? 0 : (price ? parseInt(price) : null),
        isFree,
        categoryId,
        locationText: locationText.trim() || undefined,
        allowOffer,
        imageUrls: allImageUrls,
      });

      addToast('상품이 수정되었습니다.');
      navigate(`/products/${id}`);
    } catch (err: any) {
      setError(err.response?.data?.error || '상품 수정에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-gray-400 text-sm">불러오는 중...</div>
      </div>
    );
  }

  const totalImages = existingImages.length + newImagePreviews.length;

  return (
    <div className="max-w-lg mx-auto">
      <h2 className="text-xl font-bold text-gray-800 mb-6">상품 수정</h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 이미지 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            상품 이미지 ({totalImages}/10)
          </label>
          <div className="flex gap-2 flex-wrap">
            {totalImages < 10 && (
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

            {/* 기존 이미지 */}
            {existingImages.map((img, index) => (
              <div key={`existing-${img.id}`} className="relative w-20 h-20">
                <img
                  src={img.imageUrl}
                  alt={`기존 ${index + 1}`}
                  className="w-20 h-20 object-cover rounded-lg border border-gray-200"
                />
                <button
                  type="button"
                  onClick={() => handleExistingImageRemove(index)}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-gray-700 text-white rounded-full text-xs flex items-center justify-center hover:bg-red-500"
                >
                  ✕
                </button>
                {index === 0 && newImagePreviews.length === 0 && (
                  <span className="absolute bottom-0 left-0 right-0 bg-orange-500 text-white text-[10px] text-center rounded-b-lg py-0.5">
                    대표
                  </span>
                )}
              </div>
            ))}

            {/* 새 이미지 */}
            {newImagePreviews.map((preview, index) => (
              <div key={`new-${index}`} className="relative w-20 h-20">
                <img
                  src={preview}
                  alt={`새 ${index + 1}`}
                  className="w-20 h-20 object-cover rounded-lg border border-blue-200"
                />
                <button
                  type="button"
                  onClick={() => handleNewImageRemove(index)}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-gray-700 text-white rounded-full text-xs flex items-center justify-center hover:bg-red-500"
                >
                  ✕
                </button>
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

        {/* 에러 */}
        {error && (
          <p className="text-sm text-red-500">{error}</p>
        )}

        {/* 버튼 */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex-1 py-3 border border-gray-300 text-gray-600 rounded-lg font-medium hover:bg-gray-50 transition-colors text-sm"
          >
            취소
          </button>
          <button
            type="submit"
            disabled={saving || !title.trim()}
            className="flex-1 py-3 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
          >
            {saving ? '수정 중...' : '수정 완료'}
          </button>
        </div>
      </form>
    </div>
  );
}

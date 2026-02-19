import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { useAuth } from '../hooks/useAuth';

export default function ProfileEditPage() {
  const { profile, fetchProfile } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [nickname, setNickname] = useState(profile?.nickname || '');
  const [profileImage] = useState<string | null>(profile?.profileImage || null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(profile?.profileImage || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!nickname.trim()) {
      setError('닉네임을 입력하세요.');
      return;
    }

    setLoading(true);

    try {
      let newProfileImage = profileImage;

      // 이미지 업로드
      if (imageFile) {
        const formData = new FormData();
        formData.append('images', imageFile);
        const { data } = await api.post<{ urls: string[] }>('/upload/images', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        newProfileImage = data.urls[0];
      }

      await api.put('/auth/profile', {
        nickname: nickname.trim(),
        profileImage: newProfileImage,
      });

      await fetchProfile();
      navigate('/profile');
    } catch (err: any) {
      setError(err.response?.data?.error || '프로필 수정에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <h2 className="text-xl font-bold text-gray-800 mb-6">프로필 수정</h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 프로필 이미지 */}
        <div className="flex flex-col items-center">
          <div
            onClick={() => fileInputRef.current?.click()}
            className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center text-gray-400 text-3xl overflow-hidden cursor-pointer hover:opacity-80 transition-opacity relative"
          >
            {imagePreview ? (
              <img src={imagePreview} alt="" className="w-full h-full object-cover" />
            ) : (
              '👤'
            )}
            <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
              <span className="text-white text-xs">변경</span>
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="text-xs text-orange-500 mt-2 hover:text-orange-600"
          >
            프로필 사진 변경
          </button>
        </div>

        {/* 닉네임 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">닉네임</label>
          <input
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="닉네임을 입력하세요"
            maxLength={20}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
          />
        </div>

        {error && (
          <p className="text-sm text-red-500">{error}</p>
        )}

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => navigate('/profile')}
            className="flex-1 py-3 border border-gray-300 text-gray-600 rounded-lg font-medium hover:bg-gray-50 transition-colors text-sm"
          >
            취소
          </button>
          <button
            type="submit"
            disabled={loading || !nickname.trim()}
            className="flex-1 py-3 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
          >
            {loading ? '저장 중...' : '저장'}
          </button>
        </div>
      </form>
    </div>
  );
}

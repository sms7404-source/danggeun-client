import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { useAuth } from '../hooks/useAuth';
import { useRegionStore } from '../stores/regionStore';
import type { Region } from '../types';

export default function RegionPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Region[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Region | null>(null);
  const [saving, setSaving] = useState(false);
  const { isAuthenticated, profile, fetchProfile } = useAuth();
  const { setCurrentRegion } = useRegionStore();
  const navigate = useNavigate();

  // 디바운스 검색
  useEffect(() => {
    if (query.trim().length === 0) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await api.get<Region[]>('/regions/search', {
          params: { q: query.trim() },
        });
        setResults(data);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = useCallback(async (region: Region) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setSelected(region);
    setSaving(true);

    try {
      await api.put('/auth/profile', { regionId: region.id });
      setCurrentRegion(region);
      await fetchProfile();
      navigate('/');
    } catch (err) {
      console.error('동네 설정 오류:', err);
      alert('동네 설정에 실패했습니다.');
    } finally {
      setSaving(false);
      setSelected(null);
    }
  }, [isAuthenticated, navigate, setCurrentRegion, fetchProfile]);

  return (
    <div className="min-h-[80vh] max-w-md mx-auto">
      <h2 className="text-xl font-bold text-gray-800 mb-4">동네 설정</h2>
      <p className="text-sm text-gray-500 mb-4">
        지역명을 검색해서 동네를 설정하세요.
      </p>

      {/* 검색 입력 */}
      <div className="relative mb-4">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="동네 이름으로 검색 (예: 다산동)"
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
          autoFocus
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        )}
      </div>

      {/* 현재 동네 */}
      {profile?.regionId && (
        <div className="mb-4 p-3 bg-orange-50 rounded-lg border border-orange-200">
          <p className="text-sm text-orange-700">
            현재 동네: <span className="font-medium">{useRegionStore.getState().currentRegion?.name || '설정됨'}</span>
          </p>
        </div>
      )}

      {/* 로딩 */}
      {loading && (
        <div className="text-center py-8 text-gray-400 text-sm">검색 중...</div>
      )}

      {/* 검색 결과 */}
      {!loading && results.length > 0 && (
        <ul className="divide-y divide-gray-100">
          {results.map((region) => (
            <li key={region.id}>
              <button
                onClick={() => handleSelect(region)}
                disabled={saving && selected?.id === region.id}
                className="w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                <p className="text-sm font-medium text-gray-800">{region.name}</p>
                <p className="text-xs text-gray-500 mt-0.5">{region.fullName}</p>
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* 검색 결과 없음 */}
      {!loading && query.trim().length > 0 && results.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-400 text-sm">검색 결과가 없습니다.</p>
          <p className="text-gray-300 text-xs mt-1">다른 검색어를 입력해보세요.</p>
        </div>
      )}

      {/* 안내 (검색 전) */}
      {!loading && query.trim().length === 0 && results.length === 0 && (
        <div className="text-center py-12">
          <span className="text-4xl mb-3 block">📍</span>
          <p className="text-gray-400 text-sm">동네 이름을 검색하면</p>
          <p className="text-gray-400 text-sm">검색 결과가 여기에 표시됩니다.</p>
        </div>
      )}
    </div>
  );
}

import { useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../stores/authStore';
import { useRegionStore } from '../stores/regionStore';
import api from '../lib/api';
import type { User, Region } from '../types';

// 전역 초기화 플래그 (한 번만 리스너 등록)
let initialized = false;

export function useAuthInit() {
  const { setSession, setSupabaseUser, setProfile, setLoading } = useAuthStore();
  const { setCurrentRegion } = useRegionStore();
  const mounted = useRef(true);

  const fetchProfile = async () => {
    try {
      const { data } = await api.get<User>('/auth/profile');
      if (mounted.current) {
        setProfile(data);
        // regionId가 있으면 지역 정보도 가져오기
        if (data.regionId) {
          try {
            const { data: region } = await api.get<Region>(`/regions/${data.regionId}`);
            setCurrentRegion(region);
          } catch {
            // 지역 정보 가져오기 실패해도 무시
          }
        }
      }
    } catch {
      if (mounted.current) setProfile(null);
    }
  };

  useEffect(() => {
    if (initialized) return;
    initialized = true;
    mounted.current = true;

    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setSession(session);
      setSupabaseUser(session?.user ?? null);

      if (session) {
        await fetchProfile();
      }
      setLoading(false);
    };

    init();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setSupabaseUser(session?.user ?? null);

      if (session) {
        fetchProfile();
      } else {
        setProfile(null);
      }
    });

    return () => {
      mounted.current = false;
      subscription.unsubscribe();
      initialized = false;
    };
  }, []);
}

export function useAuth() {
  const { session, supabaseUser, profile, isLoading, setProfile, reset } = useAuthStore();

  const fetchProfile = async () => {
    try {
      const { data } = await api.get<User>('/auth/profile');
      setProfile(data);
    } catch {
      setProfile(null);
    }
  };

  // 회원가입
  const signUp = async (email: string, password: string, nickname: string) => {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;

    if (data.session) {
      await api.post('/auth/profile', { nickname });
      await fetchProfile();
    }

    return data;
  };

  // 로그인
  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;

    await fetchProfile();
    return data;
  };

  // 로그아웃
  const signOut = async () => {
    await supabase.auth.signOut();
    reset();
  };

  return {
    session,
    supabaseUser,
    profile,
    isLoading,
    isAuthenticated: !!session,
    hasProfile: !!profile,
    signUp,
    signIn,
    signOut,
    fetchProfile,
  };
}

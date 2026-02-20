import { describe, it, expect, beforeEach } from 'vitest';
import { useAuthStore } from './authStore';

describe('authStore', () => {
  beforeEach(() => {
    useAuthStore.getState().reset();
  });

  it('초기 상태가 올바르다', () => {
    const state = useAuthStore.getState();
    expect(state.session).toBeNull();
    expect(state.supabaseUser).toBeNull();
    expect(state.profile).toBeNull();
    expect(state.isLoading).toBe(false); // reset 후
  });

  it('setSession으로 세션을 설정한다', () => {
    const mockSession = { access_token: 'token-123' } as any;
    useAuthStore.getState().setSession(mockSession);

    expect(useAuthStore.getState().session).toBe(mockSession);
  });

  it('setProfile로 프로필을 설정한다', () => {
    const mockProfile = {
      id: 'user-1',
      nickname: '테스트유저',
      profileImage: null,
      regionId: 1,
      mannerTemp: '36.5',
      createdAt: '2025-01-01',
    };
    useAuthStore.getState().setProfile(mockProfile);

    expect(useAuthStore.getState().profile).toEqual(mockProfile);
  });

  it('setLoading으로 로딩 상태를 변경한다', () => {
    useAuthStore.getState().setLoading(true);
    expect(useAuthStore.getState().isLoading).toBe(true);

    useAuthStore.getState().setLoading(false);
    expect(useAuthStore.getState().isLoading).toBe(false);
  });

  it('reset으로 모든 상태를 초기화한다', () => {
    // 상태를 설정
    useAuthStore.getState().setSession({ access_token: 'token' } as any);
    useAuthStore.getState().setProfile({ id: 'user-1', nickname: '유저' } as any);
    useAuthStore.getState().setLoading(true);

    // 리셋
    useAuthStore.getState().reset();

    const state = useAuthStore.getState();
    expect(state.session).toBeNull();
    expect(state.supabaseUser).toBeNull();
    expect(state.profile).toBeNull();
    expect(state.isLoading).toBe(false);
  });
});

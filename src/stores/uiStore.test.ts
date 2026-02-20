import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useUIStore } from './uiStore';

describe('uiStore', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // Zustand 스토어 상태 초기화
    useUIStore.setState({ toasts: [] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('addToast로 토스트를 추가한다', () => {
    useUIStore.getState().addToast('성공!', 'success');

    const toasts = useUIStore.getState().toasts;
    expect(toasts).toHaveLength(1);
    expect(toasts[0].message).toBe('성공!');
    expect(toasts[0].type).toBe('success');
  });

  it('기본 타입은 success이다', () => {
    useUIStore.getState().addToast('기본 타입');

    const toasts = useUIStore.getState().toasts;
    expect(toasts[0].type).toBe('success');
  });

  it('3초 후 토스트가 자동 제거된다', () => {
    useUIStore.getState().addToast('사라질 메시지');
    expect(useUIStore.getState().toasts).toHaveLength(1);

    vi.advanceTimersByTime(3000);
    expect(useUIStore.getState().toasts).toHaveLength(0);
  });

  it('removeToast로 즉시 제거한다', () => {
    useUIStore.getState().addToast('제거할 메시지');
    const id = useUIStore.getState().toasts[0].id;

    useUIStore.getState().removeToast(id);
    expect(useUIStore.getState().toasts).toHaveLength(0);
  });

  it('여러 토스트를 독립적으로 관리한다', () => {
    useUIStore.getState().addToast('첫 번째', 'success');
    useUIStore.getState().addToast('두 번째', 'error');

    expect(useUIStore.getState().toasts).toHaveLength(2);

    // 첫 번째만 3초 지남 (두 번째도 거의 동시에 추가됨)
    vi.advanceTimersByTime(3000);
    expect(useUIStore.getState().toasts).toHaveLength(0);
  });
});

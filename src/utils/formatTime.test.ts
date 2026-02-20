import { describe, it, expect, vi, afterEach } from 'vitest';
import { formatTime } from './formatTime';

describe('formatTime', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  function setNow(date: Date) {
    vi.useFakeTimers();
    vi.setSystemTime(date);
  }

  const BASE = new Date('2025-01-15T12:00:00Z');

  it('60초 미만이면 "방금 전"을 반환한다', () => {
    setNow(new Date(BASE.getTime() + 30 * 1000));
    expect(formatTime(BASE.toISOString())).toBe('방금 전');
  });

  it('분 단위를 반환한다', () => {
    setNow(new Date(BASE.getTime() + 5 * 60 * 1000));
    expect(formatTime(BASE.toISOString())).toBe('5분 전');
  });

  it('시간 단위를 반환한다', () => {
    setNow(new Date(BASE.getTime() + 3 * 60 * 60 * 1000));
    expect(formatTime(BASE.toISOString())).toBe('3시간 전');
  });

  it('일 단위를 반환한다', () => {
    setNow(new Date(BASE.getTime() + 7 * 24 * 60 * 60 * 1000));
    expect(formatTime(BASE.toISOString())).toBe('7일 전');
  });

  it('개월 단위를 반환한다', () => {
    setNow(new Date(BASE.getTime() + 90 * 24 * 60 * 60 * 1000));
    expect(formatTime(BASE.toISOString())).toBe('3개월 전');
  });

  it('년 단위를 반환한다', () => {
    setNow(new Date(BASE.getTime() + 400 * 24 * 60 * 60 * 1000));
    expect(formatTime(BASE.toISOString())).toBe('1년 전');
  });
});

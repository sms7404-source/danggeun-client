import { describe, it, expect } from 'vitest';
import { formatPrice } from './formatPrice';

describe('formatPrice', () => {
  it('null이면 "가격 미정"을 반환한다', () => {
    expect(formatPrice(null)).toBe('가격 미정');
  });

  it('undefined이면 "가격 미정"을 반환한다', () => {
    expect(formatPrice(undefined)).toBe('가격 미정');
  });

  it('0이면 "나눔"을 반환한다', () => {
    expect(formatPrice(0)).toBe('나눔');
  });

  it('양수면 천 단위 쉼표 + "원"을 반환한다', () => {
    expect(formatPrice(15000)).toBe('15,000원');
  });

  it('큰 금액도 올바르게 포맷한다', () => {
    expect(formatPrice(1234567)).toBe('1,234,567원');
  });

  it('천 미만 금액은 쉼표 없이 반환한다', () => {
    expect(formatPrice(500)).toBe('500원');
  });
});

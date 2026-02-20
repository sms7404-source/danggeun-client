import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ProductCard from './ProductCard';

function renderCard(overrides = {}) {
  const defaultProps = {
    id: 1,
    title: '아이폰 15 프로',
    price: 1200000,
    isFree: false,
    status: 'SALE',
    thumbnailUrl: null,
    regionName: '서초동',
    bumpedAt: new Date().toISOString(),
    likeCount: 0,
  };

  return render(
    <MemoryRouter>
      <ProductCard {...defaultProps} {...overrides} />
    </MemoryRouter>,
  );
}

describe('ProductCard', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('상품 제목을 표시한다', () => {
    renderCard();
    expect(screen.getByText('아이폰 15 프로')).toBeInTheDocument();
  });

  it('가격을 포맷하여 표시한다', () => {
    renderCard({ price: 1200000 });
    expect(screen.getByText('1,200,000원')).toBeInTheDocument();
  });

  it('나눔 상품이면 "나눔"을 표시한다', () => {
    renderCard({ isFree: true, price: 0 });
    expect(screen.getByText('나눔')).toBeInTheDocument();
  });

  it('예약중 뱃지를 표시한다', () => {
    renderCard({ status: 'RESERVED' });
    expect(screen.getByText('예약중')).toBeInTheDocument();
  });

  it('거래완료 뱃지를 표시한다', () => {
    renderCard({ status: 'SOLD' });
    expect(screen.getByText('거래완료')).toBeInTheDocument();
  });

  it('지역명을 표시한다', () => {
    renderCard({ regionName: '서초동' });
    expect(screen.getByText(/서초동/)).toBeInTheDocument();
  });

  it('상품 상세 링크를 렌더링한다', () => {
    renderCard({ id: 42 });
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/products/42');
  });

  it('관심 수가 0이면 표시하지 않는다', () => {
    renderCard({ likeCount: 0 });
    expect(screen.queryByText(/관심/)).not.toBeInTheDocument();
  });

  it('관심 수가 1 이상이면 표시한다', () => {
    renderCard({ likeCount: 5 });
    expect(screen.getByText('관심 5')).toBeInTheDocument();
  });
});

export function formatPrice(price: number | null | undefined): string {
  if (price === null || price === undefined) return '가격 미정';
  if (price === 0) return '나눔';
  return price.toLocaleString('ko-KR') + '원';
}

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ErrorState from './ErrorState';

describe('ErrorState', () => {
  it('기본 에러 메시지를 표시한다', () => {
    render(<ErrorState />);
    expect(screen.getByText('데이터를 불러오는데 실패했어요.')).toBeInTheDocument();
  });

  it('커스텀 에러 메시지를 표시한다', () => {
    render(<ErrorState message="네트워크 오류가 발생했습니다." />);
    expect(screen.getByText('네트워크 오류가 발생했습니다.')).toBeInTheDocument();
  });

  it('onRetry가 없으면 다시 시도 버튼이 없다', () => {
    render(<ErrorState />);
    expect(screen.queryByText('다시 시도')).not.toBeInTheDocument();
  });

  it('onRetry가 있으면 다시 시도 버튼을 표시한다', () => {
    render(<ErrorState onRetry={() => {}} />);
    expect(screen.getByText('다시 시도')).toBeInTheDocument();
  });

  it('다시 시도 버튼 클릭 시 onRetry를 호출한다', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    render(<ErrorState onRetry={onRetry} />);
    await user.click(screen.getByText('다시 시도'));

    expect(onRetry).toHaveBeenCalledOnce();
  });
});

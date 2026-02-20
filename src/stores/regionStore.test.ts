import { describe, it, expect, beforeEach } from 'vitest';
import { useRegionStore } from './regionStore';

describe('regionStore', () => {
  beforeEach(() => {
    useRegionStore.setState({ currentRegion: null });
  });

  it('초기 상태는 null이다', () => {
    expect(useRegionStore.getState().currentRegion).toBeNull();
  });

  it('setCurrentRegion으로 지역을 설정한다', () => {
    const region = { id: 1, name: '서초동', fullName: '서울특별시 서초구 서초동' };
    useRegionStore.getState().setCurrentRegion(region);

    expect(useRegionStore.getState().currentRegion).toEqual(region);
  });

  it('null로 지역을 초기화할 수 있다', () => {
    const region = { id: 1, name: '서초동', fullName: '서울특별시 서초구 서초동' };
    useRegionStore.getState().setCurrentRegion(region);
    useRegionStore.getState().setCurrentRegion(null);

    expect(useRegionStore.getState().currentRegion).toBeNull();
  });
});

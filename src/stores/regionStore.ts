import { create } from 'zustand';
import type { Region } from '../types';

interface RegionState {
  currentRegion: Region | null;
  setCurrentRegion: (region: Region | null) => void;
}

export const useRegionStore = create<RegionState>((set) => ({
  currentRegion: null,
  setCurrentRegion: (region) => set({ currentRegion: region }),
}));

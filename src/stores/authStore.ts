import { create } from 'zustand';
import type { User as AppUser } from '../types';
import type { Session, User } from '@supabase/supabase-js';

interface AuthState {
  session: Session | null;
  supabaseUser: User | null;
  profile: AppUser | null;
  isLoading: boolean;
  setSession: (session: Session | null) => void;
  setSupabaseUser: (user: User | null) => void;
  setProfile: (profile: AppUser | null) => void;
  setLoading: (loading: boolean) => void;
  reset: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  supabaseUser: null,
  profile: null,
  isLoading: true,
  setSession: (session) => set({ session }),
  setSupabaseUser: (supabaseUser) => set({ supabaseUser }),
  setProfile: (profile) => set({ profile }),
  setLoading: (isLoading) => set({ isLoading }),
  reset: () => set({ session: null, supabaseUser: null, profile: null, isLoading: false }),
}));

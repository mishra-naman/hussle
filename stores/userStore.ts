import { create } from 'zustand';
import type { UserProfile, UserBadge } from '@/lib/database.types';
import { getLevel } from '@/constants/badges';

interface UserStore {
  profile: UserProfile | null;
  earnedBadgeIds: string[];
  setProfile: (profile: UserProfile) => void;
  setEarnedBadges: (badges: UserBadge[]) => void;
  addXP: (amount: number) => void;
  extendStreak: () => void;
  resetStreak: () => void;
  addBadge: (badgeId: string) => void;
  getLevel: () => { level: number; progress: number; xpForNext: number };
}

export const useUserStore = create<UserStore>((set, get) => ({
  profile: null,
  earnedBadgeIds: [],

  setProfile: (profile) => set({ profile }),

  setEarnedBadges: (badges) =>
    set({ earnedBadgeIds: badges.map((b) => b.badge_id) }),

  addXP: (amount) =>
    set((state) => ({
      profile: state.profile
        ? { ...state.profile, xp_total: state.profile.xp_total + amount }
        : null,
    })),

  extendStreak: () =>
    set((state) => {
      if (!state.profile) return state;
      const newStreak = state.profile.streak_current + 1;
      return {
        profile: {
          ...state.profile,
          streak_current: newStreak,
          streak_best: Math.max(newStreak, state.profile.streak_best),
          last_read_date: new Date().toISOString().split('T')[0],
        },
      };
    }),

  resetStreak: () =>
    set((state) => ({
      profile: state.profile ? { ...state.profile, streak_current: 0 } : null,
    })),

  addBadge: (badgeId) =>
    set((state) => ({
      earnedBadgeIds: [...new Set([...state.earnedBadgeIds, badgeId])],
    })),

  getLevel: () => {
    const xp = get().profile?.xp_total ?? 0;
    return getLevel(xp);
  },
}));

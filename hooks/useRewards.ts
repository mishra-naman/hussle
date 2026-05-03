import { useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useUserStore } from '@/stores/userStore';
import { BADGES, XP_REWARDS } from '@/constants/badges';
import type { UserProfile } from '@/lib/database.types';

export function useProfile(userId: string | undefined) {
  const setProfile = useUserStore((s) => s.setProfile);
  const setEarnedBadges = useUserStore((s) => s.setEarnedBadges);

  useEffect(() => {
    if (!userId) return;

    async function load() {
      const [profileResult, badgesResult] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', userId!).single(),
        supabase.from('user_badges').select('*').eq('user_id', userId!),
      ]);

      if (profileResult.data) {
        setProfile(profileResult.data as UserProfile);
        checkAndUpdateStreak(profileResult.data as UserProfile);
      }
      if (badgesResult.data) {
        setEarnedBadges(badgesResult.data);
      }
    }

    load();
  }, [userId]);
}

async function checkAndUpdateStreak(profile: UserProfile) {
  const today = new Date().toISOString().split('T')[0];
  if (profile.last_read_date === today) return;

  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  const isConsecutive = profile.last_read_date === yesterday;

  if (!isConsecutive && profile.streak_current > 0) {
    await supabase
      .from('profiles')
      .update({ streak_current: 0 })
      .eq('id', profile.id);
    useUserStore.getState().resetStreak();
  }
}

export async function checkBadges(userId: string, earnedBadgeIds: string[]) {
  const [savedResult, readResult, profileResult] = await Promise.all([
    supabase.from('posts').select('id', { count: 'exact' }).eq('user_id', userId),
    supabase
      .from('posts')
      .select('id', { count: 'exact' })
      .eq('user_id', userId)
      .eq('status', 'read'),
    supabase.from('profiles').select('streak_current').eq('id', userId).single(),
  ]);

  const postsSaved = savedResult.count ?? 0;
  const postsRead = readResult.count ?? 0;
  const streak = profileResult.data?.streak_current ?? 0;

  const today = new Date().toISOString().split('T')[0];
  const readTodayResult = await supabase
    .from('posts')
    .select('id', { count: 'exact' })
    .eq('user_id', userId)
    .eq('status', 'read')
    .gte('read_at', today);
  const readToday = readTodayResult.count ?? 0;

  for (const badge of BADGES) {
    if (earnedBadgeIds.includes(badge.id)) continue;

    let earned = false;
    if (badge.conditionType === 'posts_saved' && postsSaved >= badge.conditionValue) earned = true;
    if (badge.conditionType === 'posts_read' && postsRead >= badge.conditionValue) earned = true;
    if (badge.conditionType === 'streak_days' && streak >= badge.conditionValue) earned = true;
    if (badge.conditionType === 'posts_read_in_day' && readToday >= badge.conditionValue) earned = true;

    if (earned) {
      await supabase.from('user_badges').insert({ user_id: userId, badge_id: badge.id, earned_at: new Date().toISOString() });
      await supabase.from('activity_log').insert({ user_id: userId, action: 'badge_earned', xp_gained: badge.xpReward });
      useUserStore.getState().addBadge(badge.id);
      useUserStore.getState().addXP(badge.xpReward);
    }
  }
}

export async function recordReadAndStreak(userId: string) {
  const today = new Date().toISOString().split('T')[0];
  const profile = useUserStore.getState().profile;
  if (!profile) return;

  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  const alreadyReadToday = profile.last_read_date === today;

  if (!alreadyReadToday) {
    const isConsecutive = profile.last_read_date === yesterday;
    const newStreak = isConsecutive ? profile.streak_current + 1 : 1;
    const newBest = Math.max(newStreak, profile.streak_best);

    await supabase.from('profiles').update({
      streak_current: newStreak,
      streak_best: newBest,
      last_read_date: today,
      xp_total: profile.xp_total + XP_REWARDS.streak_daily,
    }).eq('id', userId);

    useUserStore.getState().extendStreak();
    useUserStore.getState().addXP(XP_REWARDS.streak_daily);

    await supabase.from('activity_log').insert({
      user_id: userId,
      action: 'streak_extended',
      xp_gained: XP_REWARDS.streak_daily,
    });
  }
}

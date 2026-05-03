export type BadgeConditionType =
  | 'posts_saved'
  | 'posts_read'
  | 'streak_days'
  | 'posts_read_in_day'
  | 'categories_used';

export interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
  emoji: string;
  conditionType: BadgeConditionType;
  conditionValue: number;
  xpReward: number;
}

export const BADGES: BadgeDefinition[] = [
  {
    id: 'first_save',
    name: 'First Save',
    description: 'Save your first post',
    emoji: '🌱',
    conditionType: 'posts_saved',
    conditionValue: 1,
    xpReward: 100,
  },
  {
    id: 'collector',
    name: 'Collector',
    description: 'Save 25 posts',
    emoji: '📚',
    conditionType: 'posts_saved',
    conditionValue: 25,
    xpReward: 200,
  },
  {
    id: 'hoarder',
    name: 'Hoarder',
    description: 'Save 100 posts',
    emoji: '🗄️',
    conditionType: 'posts_saved',
    conditionValue: 100,
    xpReward: 500,
  },
  {
    id: 'first_read',
    name: 'First Read',
    description: 'Read your first saved post',
    emoji: '👀',
    conditionType: 'posts_read',
    conditionValue: 1,
    xpReward: 150,
  },
  {
    id: 'bookworm',
    name: 'Bookworm',
    description: 'Read 10 posts',
    emoji: '🐛',
    conditionType: 'posts_read',
    conditionValue: 10,
    xpReward: 300,
  },
  {
    id: 'scholar',
    name: 'Scholar',
    description: 'Read 50 posts',
    emoji: '🎓',
    conditionType: 'posts_read',
    conditionValue: 50,
    xpReward: 750,
  },
  {
    id: 'on_fire',
    name: 'On Fire',
    description: '7-day reading streak',
    emoji: '🔥',
    conditionType: 'streak_days',
    conditionValue: 7,
    xpReward: 500,
  },
  {
    id: 'unstoppable',
    name: 'Unstoppable',
    description: '30-day reading streak',
    emoji: '⚡',
    conditionType: 'streak_days',
    conditionValue: 30,
    xpReward: 2000,
  },
  {
    id: 'speed_reader',
    name: 'Speed Reader',
    description: 'Read 5 posts in one day',
    emoji: '💨',
    conditionType: 'posts_read_in_day',
    conditionValue: 5,
    xpReward: 400,
  },
];

export const XP_REWARDS = {
  save_post: 10,
  read_post: 50,
  daily_bonus_5: 100,
  streak_daily: 25,
  badge_earned: 200,
};

export function getLevel(xp: number): { level: number; progress: number; xpForNext: number } {
  const xpPerLevel = 500;
  const level = Math.floor(xp / xpPerLevel) + 1;
  const progress = (xp % xpPerLevel) / xpPerLevel;
  const xpForNext = xpPerLevel - (xp % xpPerLevel);
  return { level, progress, xpForNext };
}

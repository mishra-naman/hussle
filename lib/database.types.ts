export type Platform =
  | 'instagram'
  | 'linkedin'
  | 'medium'
  | 'x'
  | 'youtube'
  | 'github'
  | 'reddit'
  | 'substack'
  | 'other';

export type PostStatus = 'unread' | 'reading' | 'read' | 'archived';
export type PostPriority = 'urgent' | 'later' | 'someday';

export interface Post {
  id: string;
  user_id: string;
  url: string;
  platform: Platform;
  title: string | null;
  description: string | null;
  image_url: string | null;
  author: string | null;
  status: PostStatus;
  priority: PostPriority;
  read_at: string | null;
  created_at: string;
}

export interface Category {
  id: string;
  user_id: string;
  name: string;
  color: string;
  emoji: string;
}

export interface PostCategory {
  post_id: string;
  category_id: string;
}

export interface UserProfile {
  id: string;
  username: string | null;
  avatar_url: string | null;
  xp_total: number;
  streak_current: number;
  streak_best: number;
  last_read_date: string | null;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  condition_type: string;
  condition_value: number;
}

export interface UserBadge {
  user_id: string;
  badge_id: string;
  earned_at: string;
}

export interface ActivityLog {
  id: string;
  user_id: string;
  action: 'saved' | 'read' | 'streak_extended' | 'badge_earned';
  xp_gained: number;
  created_at: string;
}

export interface Database {
  public: {
    Tables: {
      profiles: { Row: UserProfile; Insert: Partial<UserProfile>; Update: Partial<UserProfile> };
      posts: { Row: Post; Insert: Omit<Post, 'id' | 'created_at'>; Update: Partial<Post> };
      categories: { Row: Category; Insert: Omit<Category, 'id'>; Update: Partial<Category> };
      post_categories: { Row: PostCategory; Insert: PostCategory; Update: PostCategory };
      user_badges: { Row: UserBadge; Insert: UserBadge; Update: UserBadge };
      activity_log: { Row: ActivityLog; Insert: Omit<ActivityLog, 'id' | 'created_at'>; Update: Partial<ActivityLog> };
    };
  };
}

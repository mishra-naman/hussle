import { create } from 'zustand';
import type { Post, PostStatus, PostPriority, Platform } from '@/lib/database.types';

interface PostFilters {
  status: PostStatus | 'all';
  platform: Platform | 'all';
  categoryId: string | null;
  search: string;
}

interface PostStore {
  posts: Post[];
  filters: PostFilters;
  setPosts: (posts: Post[]) => void;
  addPost: (post: Post) => void;
  updatePost: (id: string, updates: Partial<Post>) => void;
  removePost: (id: string) => void;
  setFilter: (key: keyof PostFilters, value: string | null) => void;
  resetFilters: () => void;
  getFilteredPosts: () => Post[];
  getUnreadCount: () => number;
  getTodaysPicks: () => Post[];
}

const defaultFilters: PostFilters = {
  status: 'all',
  platform: 'all',
  categoryId: null,
  search: '',
};

export const usePostStore = create<PostStore>((set, get) => ({
  posts: [],
  filters: defaultFilters,

  setPosts: (posts) => set({ posts }),

  addPost: (post) =>
    set((state) => ({ posts: [post, ...state.posts] })),

  updatePost: (id, updates) =>
    set((state) => ({
      posts: state.posts.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    })),

  removePost: (id) =>
    set((state) => ({ posts: state.posts.filter((p) => p.id !== id) })),

  setFilter: (key, value) =>
    set((state) => ({ filters: { ...state.filters, [key]: value } })),

  resetFilters: () => set({ filters: defaultFilters }),

  getFilteredPosts: () => {
    const { posts, filters } = get();
    return posts.filter((post) => {
      if (filters.status !== 'all' && post.status !== filters.status) return false;
      if (filters.platform !== 'all' && post.platform !== filters.platform) return false;
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const matches =
          post.title?.toLowerCase().includes(q) ||
          post.description?.toLowerCase().includes(q) ||
          post.url.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  },

  getUnreadCount: () => {
    return get().posts.filter((p) => p.status === 'unread').length;
  },

  getTodaysPicks: () => {
    const { posts } = get();
    const unread = posts.filter((p) => p.status === 'unread');
    const urgent = unread.filter((p) => p.priority === 'urgent').slice(0, 3);
    if (urgent.length >= 3) return urgent;
    const later = unread.filter((p) => p.priority === 'later').slice(0, 3 - urgent.length);
    return [...urgent, ...later];
  },
}));

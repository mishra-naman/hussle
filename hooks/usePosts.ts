import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { usePostStore } from '@/stores/postStore';
import { useUserStore } from '@/stores/userStore';
import { XP_REWARDS } from '@/constants/badges';
import type { Post, PostStatus, PostPriority, Platform } from '@/lib/database.types';

export function usePosts(userId: string | undefined) {
  const setPosts = usePostStore((s) => s.setPosts);

  return useQuery({
    queryKey: ['posts', userId],
    queryFn: async () => {
      if (!userId) return [];
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      setPosts(data ?? []);
      return data ?? [];
    },
    enabled: !!userId,
  });
}

export function useSavePost() {
  const queryClient = useQueryClient();
  const addPost = usePostStore((s) => s.addPost);
  const addXP = useUserStore((s) => s.addXP);

  return useMutation({
    mutationFn: async (input: {
      user_id: string;
      url: string;
      platform: Platform;
      title: string | null;
      description: string | null;
      image_url: string | null;
      author: string | null;
      priority: PostPriority;
    }) => {
      const { data, error } = await supabase
        .from('posts')
        .insert({ ...input, status: 'unread' })
        .select()
        .single();
      if (error) throw error;
      return data as Post;
    },
    onSuccess: async (post) => {
      addPost(post);
      addXP(XP_REWARDS.save_post);
      await Promise.all([
        supabase.from('activity_log').insert({
          user_id: post.user_id,
          action: 'saved',
          xp_gained: XP_REWARDS.save_post,
        }),
        supabase.rpc('increment_xp', { uid: post.user_id, amount: XP_REWARDS.save_post }),
      ]);
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });
}

export function useMarkAsRead() {
  const queryClient = useQueryClient();
  const updatePost = usePostStore((s) => s.updatePost);
  const addXP = useUserStore((s) => s.addXP);

  return useMutation({
    mutationFn: async ({ postId, userId }: { postId: string; userId: string }) => {
      const { data, error } = await supabase
        .from('posts')
        .update({ status: 'read', read_at: new Date().toISOString() })
        .eq('id', postId)
        .select()
        .single();
      if (error) throw error;
      return { post: data as Post, userId };
    },
    onSuccess: async ({ post, userId }) => {
      updatePost(post.id, { status: 'read', read_at: post.read_at });
      addXP(XP_REWARDS.read_post);
      await Promise.all([
        supabase.from('activity_log').insert({
          user_id: userId,
          action: 'read',
          xp_gained: XP_REWARDS.read_post,
        }),
        supabase.rpc('increment_xp', { uid: userId, amount: XP_REWARDS.read_post }),
      ]);
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });
}

export function useUpdatePostStatus() {
  const updatePost = usePostStore((s) => s.updatePost);

  return useMutation({
    mutationFn: async ({ postId, status }: { postId: string; status: PostStatus }) => {
      const { data, error } = await supabase
        .from('posts')
        .update({ status, ...(status === 'read' ? { read_at: new Date().toISOString() } : {}) })
        .eq('id', postId)
        .select()
        .single();
      if (error) throw error;
      return data as Post;
    },
    onSuccess: (post) => {
      updatePost(post.id, { status: post.status, read_at: post.read_at });
    },
  });
}

export function useDeletePost() {
  const queryClient = useQueryClient();
  const removePost = usePostStore((s) => s.removePost);

  return useMutation({
    mutationFn: async (postId: string) => {
      const { error } = await supabase.from('posts').delete().eq('id', postId);
      if (error) throw error;
      return postId;
    },
    onSuccess: (postId) => {
      removePost(postId);
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });
}

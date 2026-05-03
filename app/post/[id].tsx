import React from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  Pressable,
  Alert,
  Linking,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, Typography, Radius } from '@/constants/theme';
import { usePostStore } from '@/stores/postStore';
import { useUserStore } from '@/stores/userStore';
import { useUpdatePostStatus, useDeletePost, useMarkAsRead } from '@/hooks/usePosts';
import { checkBadges, recordReadAndStreak } from '@/hooks/useRewards';
import { getPlatformInfo } from '@/constants/platforms';
import { supabase } from '@/lib/supabase';
import type { PostStatus, PostPriority } from '@/lib/database.types';

const PRIORITY_LABELS: Record<PostPriority, string> = {
  urgent: '🔴 Urgent',
  later: '🟡 Later',
  someday: '🟢 Someday',
};

export default function PostDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [userId, setUserId] = React.useState<string | undefined>();

  React.useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id));
  }, []);

  const post = usePostStore((s) => s.posts.find((p) => p.id === id));
  const earnedBadgeIds = useUserStore((s) => s.earnedBadgeIds);
  const updateStatus = useUpdatePostStatus();
  const deletePost = useDeletePost();
  const markAsRead = useMarkAsRead();

  if (!post) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Post not found</Text>
          <Pressable onPress={() => router.back()}>
            <Text style={styles.backLink}>← Go back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const platform = getPlatformInfo(post.platform);

  async function handleMarkRead() {
    if (!userId) return;
    await markAsRead.mutateAsync({ postId: post!.id, userId });
    await recordReadAndStreak(userId);
    await checkBadges(userId, earnedBadgeIds);
  }

  async function handleStatusChange(status: PostStatus) {
    await updateStatus.mutateAsync({ postId: post!.id, status });
  }

  function handleDelete() {
    Alert.alert('Delete Post', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deletePost.mutateAsync(post!.id);
          router.back();
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>
        <Pressable onPress={handleDelete} style={styles.deleteBtn}>
          <Text style={styles.deleteBtnText}>Delete</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {post.image_url ? (
          <Image source={{ uri: post.image_url }} style={styles.hero} />
        ) : null}

        <View style={styles.meta}>
          <View style={[styles.platformBadge, { backgroundColor: platform.color + '22' }]}>
            <Text>{platform.emoji}</Text>
            <Text style={[styles.platformText, { color: platform.color }]}>{platform.label}</Text>
          </View>
          <Text style={styles.priorityText}>{PRIORITY_LABELS[post.priority]}</Text>
          {post.status === 'read' && <Text style={styles.readBadge}>✓ Read</Text>}
        </View>

        <Text style={styles.title}>{post.title ?? 'Untitled'}</Text>
        {post.description ? (
          <Text style={styles.description}>{post.description}</Text>
        ) : null}

        <Text style={styles.url} numberOfLines={2}>{post.url}</Text>

        {/* Actions */}
        <View style={styles.actions}>
          <Pressable
            style={styles.openBtn}
            onPress={() => Linking.openURL(post.url)}
          >
            <Text style={styles.openBtnText}>Open in Browser ↗</Text>
          </Pressable>

          {post.status !== 'read' && (
            <Pressable style={styles.readBtn} onPress={handleMarkRead}>
              <Text style={styles.readBtnText}>Mark as Read +50 XP ✨</Text>
            </Pressable>
          )}

          {post.status === 'read' && (
            <Pressable
              style={styles.unreadBtn}
              onPress={() => handleStatusChange('unread')}
            >
              <Text style={styles.unreadBtnText}>Mark as Unread</Text>
            </Pressable>
          )}

          {post.status !== 'archived' && (
            <Pressable
              style={styles.archiveBtn}
              onPress={() => handleStatusChange('archived')}
            >
              <Text style={styles.archiveBtnText}>Archive</Text>
            </Pressable>
          )}
        </View>

        {post.read_at && (
          <Text style={styles.readAt}>
            Read on {new Date(post.read_at).toLocaleDateString()}
          </Text>
        )}

        <Text style={styles.savedAt}>
          Saved on {new Date(post.created_at).toLocaleDateString()}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  backBtn: { padding: Spacing.xs },
  backText: { ...Typography.body, color: Colors.primaryLight },
  deleteBtn: { padding: Spacing.xs },
  deleteBtnText: { ...Typography.body, color: Colors.error },
  content: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  hero: { width: '100%', height: 200, borderRadius: Radius.md, marginBottom: Spacing.md },
  meta: { flexDirection: 'row', gap: Spacing.sm, alignItems: 'center', marginBottom: Spacing.sm, flexWrap: 'wrap' },
  platformBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  platformText: { ...Typography.caption, fontWeight: '600' },
  priorityText: { ...Typography.caption, color: Colors.textSecondary },
  readBadge: { ...Typography.caption, color: Colors.success, fontWeight: '700' },
  title: { ...Typography.h2, color: Colors.text, marginBottom: Spacing.sm },
  description: { ...Typography.body, color: Colors.textSecondary, marginBottom: Spacing.sm },
  url: { ...Typography.caption, color: Colors.textMuted, marginBottom: Spacing.lg },
  actions: { gap: Spacing.sm, marginBottom: Spacing.md },
  openBtn: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  openBtnText: { ...Typography.body, color: Colors.text, fontWeight: '600' },
  readBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    padding: Spacing.md,
    alignItems: 'center',
  },
  readBtnText: { ...Typography.body, color: '#fff', fontWeight: '700' },
  unreadBtn: {
    backgroundColor: Colors.surface2,
    borderRadius: Radius.md,
    padding: Spacing.md,
    alignItems: 'center',
  },
  unreadBtnText: { ...Typography.body, color: Colors.textSecondary },
  archiveBtn: {
    backgroundColor: Colors.surface2,
    borderRadius: Radius.md,
    padding: Spacing.md,
    alignItems: 'center',
  },
  archiveBtnText: { ...Typography.body, color: Colors.textMuted },
  readAt: { ...Typography.caption, color: Colors.success, marginBottom: 4 },
  savedAt: { ...Typography.caption, color: Colors.textMuted },
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.md },
  notFoundText: { ...Typography.h3, color: Colors.textSecondary },
  backLink: { ...Typography.body, color: Colors.primaryLight },
});

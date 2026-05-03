import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, Typography, Radius } from '@/constants/theme';
import { StreakWidget } from '@/components/StreakWidget';
import { XPBar } from '@/components/XPBar';
import { PostCard } from '@/components/PostCard';
import { usePostStore } from '@/stores/postStore';
import { useUserStore } from '@/stores/userStore';
import { usePosts, useMarkAsRead } from '@/hooks/usePosts';
import { useProfile, checkBadges, recordReadAndStreak } from '@/hooks/useRewards';
import { supabase } from '@/lib/supabase';

export default function HomeScreen() {
  const [userId, setUserId] = React.useState<string | undefined>();

  React.useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id));
  }, []);

  useProfile(userId);
  const { isLoading } = usePosts(userId);

  const profile = useUserStore((s) => s.profile);
  const earnedBadgeIds = useUserStore((s) => s.earnedBadgeIds);
  const posts = usePostStore((s) => s.posts);

  const unreadCount = React.useMemo(
    () => posts.filter((p) => p.status === 'unread').length,
    [posts]
  );

  const todaysPicks = React.useMemo(() => {
    const unread = posts.filter((p) => p.status === 'unread');
    const urgent = unread.filter((p) => p.priority === 'urgent').slice(0, 3);
    if (urgent.length >= 3) return urgent;
    const later = unread.filter((p) => p.priority === 'later').slice(0, 3 - urgent.length);
    return [...urgent, ...later];
  }, [posts]);

  const recentSaves = React.useMemo(() => posts.slice(0, 5), [posts]);

  const markAsRead = useMarkAsRead();

  async function handleMarkRead(postId: string) {
    if (!userId) return;
    await markAsRead.mutateAsync({ postId, userId });
    await recordReadAndStreak(userId);
    await checkBadges(userId, earnedBadgeIds);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good day 👋</Text>
            <Text style={styles.subtitle}>
              {unreadCount > 0
                ? `${unreadCount} posts waiting for you`
                : "You're all caught up!"}
            </Text>
          </View>
          {profile && <StreakWidget streak={profile.streak_current} compact />}
        </View>

        {profile && (
          <View style={styles.xpSection}>
            <XPBar xp={profile.xp_total} />
          </View>
        )}

        {todaysPicks.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Today's Queue</Text>
              <Text style={styles.sectionCount}>{todaysPicks.length} picks</Text>
            </View>
            {isLoading ? (
              <ActivityIndicator color={Colors.primary} />
            ) : (
              todaysPicks.map((post) => (
                <PostCard key={post.id} post={post} onMarkRead={handleMarkRead} />
              ))
            )}
          </View>
        )}

        {!isLoading && todaysPicks.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🎉</Text>
            <Text style={styles.emptyTitle}>Queue is empty!</Text>
            <Text style={styles.emptyText}>
              Add posts from the + tab to start building your reading queue.
            </Text>
            <Pressable style={styles.addBtn} onPress={() => router.push('/(tabs)/add')}>
              <Text style={styles.addBtnText}>Add your first post</Text>
            </Pressable>
          </View>
        )}

        {recentSaves.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recently Saved</Text>
              <Pressable onPress={() => router.push('/(tabs)/library')}>
                <Text style={styles.seeAll}>See all →</Text>
              </Pressable>
            </View>
            {recentSaves.map((post) => (
              <PostCard key={post.id} post={post} onMarkRead={handleMarkRead} />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  content: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  greeting: { ...Typography.h2, color: Colors.text },
  subtitle: { ...Typography.bodySmall, color: Colors.textSecondary, marginTop: 2 },
  xpSection: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  section: { marginBottom: Spacing.lg },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  sectionTitle: { ...Typography.h3, color: Colors.text },
  sectionCount: { ...Typography.caption, color: Colors.textSecondary },
  seeAll: { ...Typography.bodySmall, color: Colors.primaryLight },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    gap: Spacing.sm,
  },
  emptyEmoji: { fontSize: 48 },
  emptyTitle: { ...Typography.h3, color: Colors.text },
  emptyText: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    textAlign: 'center',
    maxWidth: 260,
  },
  addBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    marginTop: Spacing.sm,
  },
  addBtnText: { ...Typography.body, color: '#fff', fontWeight: '700' },
});

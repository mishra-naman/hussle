import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  StyleSheet,
  Pressable,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, Typography, Radius } from '@/constants/theme';
import { PostCard } from '@/components/PostCard';
import { usePostStore } from '@/stores/postStore';
import { useMarkAsRead } from '@/hooks/usePosts';
import { useUserStore } from '@/stores/userStore';
import { checkBadges, recordReadAndStreak } from '@/hooks/useRewards';
import { supabase } from '@/lib/supabase';
import type { PostStatus } from '@/lib/database.types';

const STATUS_FILTERS: Array<{ label: string; value: PostStatus | 'all' }> = [
  { label: 'All', value: 'all' },
  { label: 'Unread', value: 'unread' },
  { label: 'Reading', value: 'reading' },
  { label: 'Read', value: 'read' },
  { label: 'Archived', value: 'archived' },
];

export default function LibraryScreen() {
  const [userId, setUserId] = React.useState<string | undefined>();
  const [search, setSearch] = useState('');

  React.useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id));
  }, []);

  const filters = usePostStore((s) => s.filters);
  const setFilter = usePostStore((s) => s.setFilter);
  const posts = usePostStore((s) => s.posts);
  const earnedBadgeIds = useUserStore((s) => s.earnedBadgeIds);
  const markAsRead = useMarkAsRead();

  React.useEffect(() => {
    setFilter('search', search);
  }, [search]);

  const filtered = React.useMemo(() => {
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
  }, [posts, filters]);

  async function handleMarkRead(postId: string) {
    if (!userId) return;
    await markAsRead.mutateAsync({ postId, userId });
    await recordReadAndStreak(userId);
    await checkBadges(userId, earnedBadgeIds);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Library</Text>
        <Text style={styles.count}>{filtered.length} posts</Text>
      </View>

      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search posts..."
          placeholderTextColor={Colors.textMuted}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterContent}
      >
        {STATUS_FILTERS.map((f) => (
          <Pressable
            key={f.value}
            style={[styles.filterChip, filters.status === f.value && styles.filterChipActive]}
            onPress={() => setFilter('status', f.value)}
          >
            <Text
              style={[
                styles.filterChipText,
                filters.status === f.value && styles.filterChipTextActive,
              ]}
            >
              {f.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PostCard post={item} onMarkRead={handleMarkRead} showStatus />
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>📭</Text>
            <Text style={styles.emptyText}>No posts found</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xs,
  },
  title: { ...Typography.h2, color: Colors.text },
  count: { ...Typography.bodySmall, color: Colors.textSecondary },
  searchRow: { paddingHorizontal: Spacing.md, marginBottom: Spacing.sm },
  searchInput: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    color: Colors.text,
    ...Typography.body,
  },
  filterScroll: { maxHeight: 44 },
  filterContent: {
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
    alignItems: 'center',
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterChipText: { ...Typography.label, color: Colors.textSecondary },
  filterChipTextActive: { color: '#fff' },
  list: { padding: Spacing.md },
  empty: { alignItems: 'center', paddingVertical: Spacing.xxl, gap: Spacing.sm },
  emptyEmoji: { fontSize: 40 },
  emptyText: { ...Typography.body, color: Colors.textSecondary },
});

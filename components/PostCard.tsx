import React from 'react';
import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { getPlatformInfo } from '@/constants/platforms';
import type { Post } from '@/lib/database.types';

interface Props {
  post: Post;
  onMarkRead?: (id: string) => void;
  showStatus?: boolean;
}

const PRIORITY_COLORS = {
  urgent: Colors.error,
  later: Colors.warning,
  someday: Colors.textMuted,
};

export function PostCard({ post, onMarkRead, showStatus = true }: Props) {
  const platform = getPlatformInfo(post.platform);
  const isRead = post.status === 'read';

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={() => router.push(`/post/${post.id}`)}
    >
      <View style={styles.row}>
        {post.image_url ? (
          <Image source={{ uri: post.image_url }} style={styles.thumb} />
        ) : (
          <View style={[styles.thumb, styles.thumbPlaceholder]}>
            <Text style={styles.thumbEmoji}>{platform.emoji}</Text>
          </View>
        )}
        <View style={styles.content}>
          <View style={styles.metaRow}>
            <View style={[styles.platformDot, { backgroundColor: platform.color }]} />
            <Text style={styles.platformLabel}>{platform.label}</Text>
            {showStatus && post.priority !== 'someday' && (
              <View style={[styles.priorityDot, { backgroundColor: PRIORITY_COLORS[post.priority] }]} />
            )}
            {isRead && <Text style={styles.readLabel}>✓ Read</Text>}
          </View>
          <Text style={[styles.title, isRead && styles.titleRead]} numberOfLines={2}>
            {post.title ?? new URL(post.url).hostname}
          </Text>
          {post.description ? (
            <Text style={styles.description} numberOfLines={2}>
              {post.description}
            </Text>
          ) : null}
          <View style={styles.footer}>
            <Text style={styles.time}>{formatTime(post.created_at)}</Text>
            {onMarkRead && !isRead && (
              <Pressable
                style={styles.readBtn}
                onPress={(e) => { e.stopPropagation?.(); onMarkRead(post.id); }}
              >
                <Text style={styles.readBtnText}>Mark read</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>
    </Pressable>
  );
}

function formatTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  pressed: { opacity: 0.85 },
  row: { flexDirection: 'row', gap: Spacing.md },
  thumb: {
    width: 72,
    height: 72,
    borderRadius: Radius.sm,
    flexShrink: 0,
  },
  thumbPlaceholder: {
    backgroundColor: Colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbEmoji: { fontSize: 28 },
  content: { flex: 1, gap: 4 },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  platformDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  platformLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  priorityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginLeft: Spacing.xs,
  },
  readLabel: {
    ...Typography.caption,
    color: Colors.success,
    marginLeft: Spacing.xs,
  },
  title: {
    ...Typography.body,
    color: Colors.text,
    fontWeight: '600',
  },
  titleRead: { opacity: 0.5 },
  description: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  time: {
    ...Typography.caption,
    color: Colors.textMuted,
  },
  readBtn: {
    backgroundColor: Colors.primary + '22',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  readBtnText: {
    ...Typography.caption,
    color: Colors.primaryLight,
    fontWeight: '600',
  },
});

import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, Typography, Radius } from '@/constants/theme';
import { XPBar } from '@/components/XPBar';
import { StreakWidget } from '@/components/StreakWidget';
import { useUserStore } from '@/stores/userStore';
import { usePostStore } from '@/stores/postStore';
import { BADGES } from '@/constants/badges';

export default function ProgressScreen() {
  const profile = useUserStore((s) => s.profile);
  const earnedBadgeIds = useUserStore((s) => s.earnedBadgeIds);
  const allPosts = usePostStore((s) => s.posts);

  const totalSaved = allPosts.length;
  const totalRead = allPosts.filter((p) => p.status === 'read').length;
  const readRate = totalSaved > 0 ? Math.round((totalRead / totalSaved) * 100) : 0;

  const earnedBadges = BADGES.filter((b) => earnedBadgeIds.includes(b.id));
  const lockedBadges = BADGES.filter((b) => !earnedBadgeIds.includes(b.id));

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Progress</Text>

        {/* Streak + XP */}
        {profile ? (
          <>
            <View style={styles.streakRow}>
              <StreakWidget streak={profile.streak_current} />
              <View style={styles.bestStreak}>
                <Text style={styles.bestNum}>{profile.streak_best}</Text>
                <Text style={styles.bestLabel}>best streak</Text>
              </View>
            </View>

            <View style={styles.card}>
              <XPBar xp={profile.xp_total} />
            </View>
          </>
        ) : null}

        {/* Stats */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{totalSaved}</Text>
            <Text style={styles.statLabel}>Saved</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{totalRead}</Text>
            <Text style={styles.statLabel}>Read</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNum, { color: Colors.success }]}>{readRate}%</Text>
            <Text style={styles.statLabel}>Read Rate</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNum, { color: Colors.accent }]}>{earnedBadges.length}</Text>
            <Text style={styles.statLabel}>Badges</Text>
          </View>
        </View>

        {/* Badges Earned */}
        {earnedBadges.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Badges Earned 🏆</Text>
            <View style={styles.badgesGrid}>
              {earnedBadges.map((badge) => (
                <View key={badge.id} style={[styles.badgeCard, styles.badgeEarned]}>
                  <Text style={styles.badgeEmoji}>{badge.emoji}</Text>
                  <Text style={styles.badgeName}>{badge.name}</Text>
                  <Text style={styles.badgeDesc}>{badge.description}</Text>
                  <Text style={styles.badgeXP}>+{badge.xpReward} XP</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Badges Locked */}
        {lockedBadges.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Locked 🔒</Text>
            <View style={styles.badgesGrid}>
              {lockedBadges.map((badge) => (
                <View key={badge.id} style={[styles.badgeCard, styles.badgeLocked]}>
                  <Text style={[styles.badgeEmoji, { opacity: 0.3 }]}>{badge.emoji}</Text>
                  <Text style={[styles.badgeName, { opacity: 0.5 }]}>{badge.name}</Text>
                  <Text style={[styles.badgeDesc, { opacity: 0.4 }]}>{badge.description}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  title: { ...Typography.h2, color: Colors.text, marginBottom: Spacing.md },
  streakRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  bestStreak: { alignItems: 'flex-end' },
  bestNum: { ...Typography.h2, color: Colors.textSecondary },
  bestLabel: { ...Typography.caption, color: Colors.textMuted },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.sm,
    alignItems: 'center',
    gap: 4,
  },
  statNum: { ...Typography.h2, color: Colors.text },
  statLabel: { ...Typography.caption, color: Colors.textSecondary, textAlign: 'center' },
  section: { marginBottom: Spacing.lg },
  sectionTitle: { ...Typography.h3, color: Colors.text, marginBottom: Spacing.sm },
  badgesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  badgeCard: {
    width: '47%',
    borderRadius: Radius.md,
    padding: Spacing.md,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
  },
  badgeEarned: {
    backgroundColor: Colors.surface,
    borderColor: Colors.primary + '44',
  },
  badgeLocked: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
  },
  badgeEmoji: { fontSize: 32 },
  badgeName: { ...Typography.label, color: Colors.text, textAlign: 'center' },
  badgeDesc: { ...Typography.caption, color: Colors.textSecondary, textAlign: 'center' },
  badgeXP: { ...Typography.caption, color: Colors.primaryLight, fontWeight: '700' },
});

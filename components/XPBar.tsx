import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { getLevel } from '@/constants/badges';

interface Props {
  xp: number;
  compact?: boolean;
}

export function XPBar({ xp, compact = false }: Props) {
  const { level, progress, xpForNext } = getLevel(xp);

  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <Text style={styles.compactLevel}>Lv{level}</Text>
        <View style={styles.compactBarBg}>
          <View style={[styles.compactBarFill, { width: `${progress * 100}%` }]} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.levelBadge}>
          <Text style={styles.levelText}>Level {level}</Text>
        </View>
        <Text style={styles.xpText}>{xp} XP</Text>
      </View>
      <View style={styles.barBg}>
        <View style={[styles.barFill, { width: `${progress * 100}%` }]} />
      </View>
      <Text style={styles.nextLevel}>{xpForNext} XP to next level</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.xs,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  levelBadge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  levelText: {
    ...Typography.label,
    color: '#fff',
  },
  xpText: {
    ...Typography.label,
    color: Colors.primaryLight,
  },
  barBg: {
    height: 8,
    backgroundColor: Colors.surface2,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
  },
  nextLevel: {
    ...Typography.caption,
    color: Colors.textMuted,
  },
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  compactLevel: {
    ...Typography.caption,
    color: Colors.primaryLight,
    width: 28,
  },
  compactBarBg: {
    flex: 1,
    height: 4,
    backgroundColor: Colors.surface2,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  compactBarFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
  },
});

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';

interface Props {
  streak: number;
  compact?: boolean;
}

export function StreakWidget({ streak, compact = false }: Props) {
  if (compact) {
    return (
      <View style={styles.compact}>
        <Text style={styles.fireSmall}>🔥</Text>
        <Text style={styles.streakNumSmall}>{streak}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.fire}>🔥</Text>
      <View>
        <Text style={styles.streakNum}>{streak}</Text>
        <Text style={styles.label}>day streak</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface2,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    gap: Spacing.sm,
  },
  fire: { fontSize: 24 },
  streakNum: {
    ...Typography.h3,
    color: Colors.streak,
  },
  label: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  compact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  fireSmall: { fontSize: 14 },
  streakNumSmall: {
    ...Typography.label,
    color: Colors.streak,
  },
});

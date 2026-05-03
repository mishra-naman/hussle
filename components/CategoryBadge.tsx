import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Radius, Typography } from '@/constants/theme';

interface Props {
  name: string;
  color: string;
  emoji?: string;
}

export function CategoryBadge({ name, color, emoji }: Props) {
  return (
    <View style={[styles.badge, { backgroundColor: color + '22', borderColor: color + '55' }]}>
      {emoji ? <Text style={styles.emoji}>{emoji}</Text> : null}
      <Text style={[styles.label, { color }]}>{name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  emoji: { fontSize: 10 },
  label: {
    ...Typography.caption,
    fontWeight: '600',
  },
});

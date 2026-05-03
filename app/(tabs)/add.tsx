import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  Image,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import { Colors, Spacing, Typography, Radius } from '@/constants/theme';
import { useSavePost } from '@/hooks/usePosts';
import { detectPlatform, getPlatformInfo } from '@/constants/platforms';
import { isValidUrl, normalizeUrl } from '@/lib/metadata';
import { supabase } from '@/lib/supabase';
import type { PostPriority } from '@/lib/database.types';

const EDGE_FN_URL = process.env.EXPO_PUBLIC_SUPABASE_URL
  ? `${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/fetch-metadata`
  : '';

const PRIORITIES: Array<{ value: PostPriority; label: string; emoji: string; desc: string }> = [
  { value: 'urgent', label: 'Urgent', emoji: '🔴', desc: 'Read today' },
  { value: 'later', label: 'Later', emoji: '🟡', desc: 'Read this week' },
  { value: 'someday', label: 'Someday', emoji: '🟢', desc: 'No rush' },
];

interface Metadata {
  title: string;
  description: string;
  image_url: string | null;
}

export default function AddScreen() {
  const [url, setUrl] = useState('');
  const [metadata, setMetadata] = useState<Metadata | null>(null);
  const [fetchingMeta, setFetchingMeta] = useState(false);
  const [priority, setPriority] = useState<PostPriority>('later');
  const [userId, setUserId] = React.useState<string | undefined>();

  React.useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id));
  }, []);

  const savePost = useSavePost();
  const platform = url ? getPlatformInfo(detectPlatform(url)) : null;

  const handleUrlChange = useCallback(
    async (text: string) => {
      setUrl(text);
      setMetadata(null);
      const normalized = normalizeUrl(text);
      if (!isValidUrl(normalized) || !EDGE_FN_URL) return;

      setFetchingMeta(true);
      try {
        const res = await fetch(EDGE_FN_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: normalized }),
        });
        if (res.ok) {
          const data = await res.json();
          setMetadata(data);
        }
      } catch {
        // silently fail — user can still save without metadata
      } finally {
        setFetchingMeta(false);
      }
    },
    []
  );

  async function handlePaste() {
    const text = await Clipboard.getStringAsync();
    if (text) handleUrlChange(text);
  }

  async function handleSave() {
    if (!userId) return Alert.alert('Not logged in', 'Please log in first.');
    const normalized = normalizeUrl(url);
    if (!isValidUrl(normalized)) return Alert.alert('Invalid URL', 'Please enter a valid URL.');

    await savePost.mutateAsync({
      user_id: userId,
      url: normalized,
      platform: detectPlatform(normalized),
      title: metadata?.title ?? null,
      description: metadata?.description ?? null,
      image_url: metadata?.image_url ?? null,
      author: null,
      priority,
    });

    setUrl('');
    setMetadata(null);
    setPriority('later');
    Alert.alert('Saved! +10 XP ✨', 'Post added to your library.');
  }

  const canSave = isValidUrl(normalizeUrl(url)) && !savePost.isPending;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Save a Post</Text>
        <Text style={styles.subtitle}>Paste any URL to add it to your library</Text>

        {/* URL Input */}
        <View style={styles.urlRow}>
          <TextInput
            style={styles.urlInput}
            placeholder="https://..."
            placeholderTextColor={Colors.textMuted}
            value={url}
            onChangeText={handleUrlChange}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
          />
          <Pressable style={styles.pasteBtn} onPress={handlePaste}>
            <Text style={styles.pasteBtnText}>Paste</Text>
          </Pressable>
        </View>

        {/* Platform badge */}
        {platform && url.length > 5 && (
          <View style={styles.platformRow}>
            <View style={[styles.platformBadge, { backgroundColor: platform.color + '22' }]}>
              <Text>{platform.emoji}</Text>
              <Text style={[styles.platformText, { color: platform.color }]}>{platform.label}</Text>
            </View>
          </View>
        )}

        {/* Metadata Preview */}
        {fetchingMeta && (
          <View style={styles.previewLoading}>
            <ActivityIndicator color={Colors.primary} size="small" />
            <Text style={styles.fetchingText}>Fetching preview...</Text>
          </View>
        )}

        {metadata && !fetchingMeta && (
          <View style={styles.preview}>
            {metadata.image_url && (
              <Image source={{ uri: metadata.image_url }} style={styles.previewImage} />
            )}
            <View style={styles.previewInfo}>
              <Text style={styles.previewTitle} numberOfLines={2}>{metadata.title}</Text>
              {metadata.description ? (
                <Text style={styles.previewDesc} numberOfLines={2}>{metadata.description}</Text>
              ) : null}
            </View>
          </View>
        )}

        {/* Priority */}
        <Text style={styles.label}>Priority</Text>
        <View style={styles.priorityRow}>
          {PRIORITIES.map((p) => (
            <Pressable
              key={p.value}
              style={[styles.priorityBtn, priority === p.value && styles.priorityBtnActive]}
              onPress={() => setPriority(p.value)}
            >
              <Text style={styles.priorityEmoji}>{p.emoji}</Text>
              <Text style={[styles.priorityLabel, priority === p.value && styles.priorityLabelActive]}>
                {p.label}
              </Text>
              <Text style={styles.priorityDesc}>{p.desc}</Text>
            </Pressable>
          ))}
        </View>

        {/* Save */}
        <Pressable
          style={[styles.saveBtn, !canSave && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={!canSave}
        >
          {savePost.isPending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveBtnText}>Save Post +10 XP</Text>
          )}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  title: { ...Typography.h2, color: Colors.text, marginBottom: 4 },
  subtitle: { ...Typography.bodySmall, color: Colors.textSecondary, marginBottom: Spacing.lg },
  urlRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.sm },
  urlInput: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    color: Colors.text,
    ...Typography.body,
  },
  pasteBtn: {
    backgroundColor: Colors.surface2,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pasteBtnText: { ...Typography.label, color: Colors.primaryLight },
  platformRow: { marginBottom: Spacing.sm },
  platformBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  platformText: { ...Typography.label },
  previewLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    marginBottom: Spacing.md,
  },
  fetchingText: { ...Typography.bodySmall, color: Colors.textSecondary },
  preview: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  previewImage: { width: '100%', height: 160 },
  previewInfo: { padding: Spacing.md, gap: 4 },
  previewTitle: { ...Typography.body, color: Colors.text, fontWeight: '600' },
  previewDesc: { ...Typography.bodySmall, color: Colors.textSecondary },
  label: { ...Typography.label, color: Colors.textSecondary, marginBottom: Spacing.sm, marginTop: Spacing.md },
  priorityRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.lg },
  priorityBtn: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.sm,
    alignItems: 'center',
    gap: 4,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  priorityBtnActive: { borderColor: Colors.primary },
  priorityEmoji: { fontSize: 20 },
  priorityLabel: { ...Typography.label, color: Colors.textSecondary },
  priorityLabelActive: { color: Colors.primaryLight },
  priorityDesc: { ...Typography.caption, color: Colors.textMuted, textAlign: 'center' },
  saveBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    padding: Spacing.md,
    alignItems: 'center',
  },
  saveBtnDisabled: { opacity: 0.4 },
  saveBtnText: { ...Typography.body, color: '#fff', fontWeight: '700' },
});

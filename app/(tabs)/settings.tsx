import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
  ScrollView,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, Typography, Radius } from '@/constants/theme';
import { supabase } from '@/lib/supabase';
import { router } from 'expo-router';

const CATEGORY_COLORS = ['#7C3AED', '#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#EF4444', '#8B5CF6', '#06B6D4'];
const CATEGORY_EMOJIS = ['💡', '💼', '🎨', '💻', '📊', '🌍', '🏋️', '🎵', '📚', '🍕'];

export default function SettingsScreen() {
  const [categories, setCategories] = useState<Array<{ id: string; name: string; color: string; emoji: string }>>([]);
  const [newCatName, setNewCatName] = useState('');
  const [selectedColor, setSelectedColor] = useState(CATEGORY_COLORS[0]);
  const [selectedEmoji, setSelectedEmoji] = useState(CATEGORY_EMOJIS[0]);
  const [userId, setUserId] = React.useState<string | undefined>();
  const [userEmail, setUserEmail] = React.useState<string>('');

  React.useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserId(data.user?.id);
      setUserEmail(data.user?.email ?? '');
    });
  }, []);

  React.useEffect(() => {
    if (!userId) return;
    supabase
      .from('categories')
      .select('*')
      .eq('user_id', userId)
      .then(({ data }) => setCategories(data ?? []));
  }, [userId]);

  async function addCategory() {
    if (!newCatName.trim() || !userId) return;
    const { data, error } = await supabase
      .from('categories')
      .insert({ user_id: userId, name: newCatName.trim(), color: selectedColor, emoji: selectedEmoji })
      .select()
      .single();
    if (!error && data) {
      setCategories((prev) => [...prev, data]);
      setNewCatName('');
    }
  }

  async function deleteCategory(id: string) {
    await supabase.from('categories').delete().eq('id', id);
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }

  async function handleSignOut() {
    Alert.alert('Sign Out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await supabase.auth.signOut();
          router.replace('/(auth)/login');
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Settings</Text>

        {/* Account */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.card}>
            <Text style={styles.email}>{userEmail || 'Not logged in'}</Text>
            <Pressable style={styles.signOutBtn} onPress={handleSignOut}>
              <Text style={styles.signOutText}>Sign Out</Text>
            </Pressable>
          </View>
        </View>

        {/* Categories */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Categories</Text>
          <View style={styles.card}>
            <View style={styles.addCatRow}>
              <TextInput
                style={styles.catInput}
                placeholder="New category name..."
                placeholderTextColor={Colors.textMuted}
                value={newCatName}
                onChangeText={setNewCatName}
              />
            </View>
            <View style={styles.colorRow}>
              {CATEGORY_COLORS.map((c) => (
                <Pressable
                  key={c}
                  style={[styles.colorDot, { backgroundColor: c }, selectedColor === c && styles.colorDotSelected]}
                  onPress={() => setSelectedColor(c)}
                />
              ))}
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.emojiScroll}>
              {CATEGORY_EMOJIS.map((e) => (
                <Pressable
                  key={e}
                  style={[styles.emojiBtn, selectedEmoji === e && styles.emojiBtnSelected]}
                  onPress={() => setSelectedEmoji(e)}
                >
                  <Text style={styles.emojiText}>{e}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <Pressable style={styles.addCatBtn} onPress={addCategory} disabled={!newCatName.trim()}>
              <Text style={styles.addCatBtnText}>+ Add Category</Text>
            </Pressable>
          </View>

          {categories.map((cat) => (
            <View key={cat.id} style={styles.catItem}>
              <View style={[styles.catColorDot, { backgroundColor: cat.color }]} />
              <Text style={styles.catEmoji}>{cat.emoji}</Text>
              <Text style={styles.catName}>{cat.name}</Text>
              <Pressable onPress={() => deleteCategory(cat.id)} style={styles.deleteBtn}>
                <Text style={styles.deleteBtnText}>✕</Text>
              </Pressable>
            </View>
          ))}
        </View>

        {/* App info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <View style={styles.card}>
            <Text style={styles.aboutText}>Hussle v1.0.0</Text>
            <Text style={styles.aboutSubText}>Never let a saved post go unread.</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingBottom: Spacing.xxl },
  title: { ...Typography.h2, color: Colors.text, marginBottom: Spacing.md },
  section: { marginBottom: Spacing.lg },
  sectionTitle: { ...Typography.h3, color: Colors.text, marginBottom: Spacing.sm },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  email: { ...Typography.body, color: Colors.text },
  signOutBtn: {
    backgroundColor: Colors.error + '22',
    borderRadius: Radius.sm,
    padding: Spacing.sm,
    alignItems: 'center',
  },
  signOutText: { ...Typography.label, color: Colors.error },
  addCatRow: { flexDirection: 'row', gap: Spacing.sm },
  catInput: {
    flex: 1,
    backgroundColor: Colors.surface2,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 8,
    color: Colors.text,
    ...Typography.body,
  },
  colorRow: { flexDirection: 'row', gap: Spacing.sm, flexWrap: 'wrap' },
  colorDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  colorDotSelected: { borderWidth: 3, borderColor: '#fff' },
  emojiScroll: { maxHeight: 44 },
  emojiBtn: {
    padding: 6,
    borderRadius: Radius.sm,
    marginRight: Spacing.xs,
  },
  emojiBtnSelected: { backgroundColor: Colors.primary + '33' },
  emojiText: { fontSize: 20 },
  addCatBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.sm,
    padding: Spacing.sm,
    alignItems: 'center',
  },
  addCatBtnText: { ...Typography.label, color: '#fff' },
  catItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.sm,
    padding: Spacing.sm,
    marginTop: Spacing.xs,
    gap: Spacing.sm,
  },
  catColorDot: { width: 10, height: 10, borderRadius: 5 },
  catEmoji: { fontSize: 16 },
  catName: { ...Typography.body, color: Colors.text, flex: 1 },
  deleteBtn: { padding: 4 },
  deleteBtnText: { color: Colors.error, fontWeight: '700' },
  aboutText: { ...Typography.body, color: Colors.text },
  aboutSubText: { ...Typography.bodySmall, color: Colors.textSecondary },
});

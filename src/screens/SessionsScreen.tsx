import React, { useCallback, useMemo } from 'react';
import {
  FlatList,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SessionCard } from '@/components/SessionCard';
import { StatusView } from '@/components/StatusView';
import { useBookings } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';
import { RootStackParamList } from '@/navigation/types';
import { useFilterStore } from '@/store/useFilterStore';
import { Category, TutorSession } from '@/types/tutoring';
import { filterSessions } from '@/utils/filterSessions';
import { hasConflict } from '@/utils/hasConflict';

const CATEGORIES: (Category | 'All')[] = [
  'All',
  'Programming',
  'Math',
  'Science',
  'Languages',
  'Business',
];

export function SessionsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { data: sessions = [], isLoading, isRefetching, error, refetch } = useSessions();
  const { data: bookings = [] } = useBookings();

  const query = useFilterStore((s) => s.query);
  const category = useFilterStore((s) => s.category);
  const setQuery = useFilterStore((s) => s.setQuery);
  const setCategory = useFilterStore((s) => s.setCategory);
  const clear = useFilterStore((s) => s.clear);

  const bookedIds = useMemo(() => new Set(bookings.map((b) => b.session_id)), [bookings]);

  const bookedSessions = useMemo(
    () => sessions.filter((s) => bookedIds.has(s.id)),
    [sessions, bookedIds]
  );

  const filtered = useMemo(
    () => filterSessions(sessions, query, category),
    [sessions, query, category]
  );

  const handlePress = useCallback(
    (sessionId: number) => {
      navigation.navigate('SessionDetails', { sessionId });
    },
    [navigation]
  );

  const renderItem = useCallback(
    ({ item }: { item: TutorSession }) => {
      const booked = bookedIds.has(item.id);
      const conflict = !booked && hasConflict(item, bookedSessions) !== null;
      return (
        <SessionCard
          session={item}
          booked={booked}
          hasConflict={conflict}
          onPress={() => handlePress(item.id)}
        />
      );
    },
    [bookedIds, bookedSessions, handlePress]
  );

  const hasFilter = query.trim().length > 0 || category !== 'All';

  if (isLoading) return <StatusView loading />;
  if (error) return <StatusView error={error.message} onRetry={() => refetch()} />;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.searchRow}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search subject or tutor..."
            placeholderTextColor="#9CA3AF"
            value={query}
            onChangeText={setQuery}
          />
          {hasFilter && (
            <Pressable style={styles.clearButton} onPress={clear}>
              <Text style={styles.clearText}>Clear</Text>
            </Pressable>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {CATEGORIES.map((item) => {
            const active = category === item;
            return (
              <Pressable
                key={item}
                onPress={() => setCategory(item)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        refreshing={isRefetching}
        onRefresh={refetch}
        ListHeaderComponent={
          <Text style={styles.count}>
            {filtered.length} session{filtered.length === 1 ? '' : 's'} this week
          </Text>
        }
        ListEmptyComponent={
          <Text style={styles.empty}>No sessions match your search.</Text>
        }
        renderItem={renderItem}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  header: { backgroundColor: '#1E1B4B', padding: 16, paddingTop: 12 },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  searchInput: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: '#111827',
  },
  clearButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
  },
  clearText: { color: '#FFFFFF', fontWeight: '600', fontSize: 13 },
  chipRow: { gap: 8, marginTop: 12, paddingRight: 8 },
  chip: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },
  chipActive: { backgroundColor: '#FACC15' },
  chipText: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: '#1E1B4B' },
  list: { padding: 16 },
  count: { fontSize: 13, color: '#6B7280', marginBottom: 12 },
  empty: { textAlign: 'center', color: '#6B7280', marginTop: 40, fontSize: 15 },
});
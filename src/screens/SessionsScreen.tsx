import React, { useMemo, useState } from 'react';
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
import { SAMPLE_SESSIONS } from '@/data/sessions';
import { RootStackParamList } from '@/navigation/types';
import { Category } from '@/types/tutoring';
import { filterSessions } from '@/utils/filterSessions';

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
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | 'All'>('All');

  const filtered = useMemo(
    () => filterSessions(SAMPLE_SESSIONS, query, category),
    [query, category]
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search subject or tutor..."
          placeholderTextColor="#9CA3AF"
          value={query}
          onChangeText={setQuery}
        />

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
        ListHeaderComponent={
          <Text style={styles.count}>
            {filtered.length} session{filtered.length === 1 ? '' : 's'} this week
          </Text>
        }
        ListEmptyComponent={
          <Text style={styles.empty}>No sessions match your search.</Text>
        }
        renderItem={({ item }) => (
          <SessionCard
            session={item}
            booked={false}
            onPress={() =>
              navigation.navigate('SessionDetails', { sessionId: item.id })
            }
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  header: { backgroundColor: '#1E1B4B', padding: 16, paddingTop: 12 },
  searchInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: '#111827',
  },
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
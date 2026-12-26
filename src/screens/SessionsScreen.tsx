import React, { useMemo, useState } from 'react';
import {
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SessionCard } from '@/components/SessionCard';
import { SAMPLE_SESSIONS } from '@/data/sessions';
import { Category } from '@/types/tutoring';
import { filterSessions } from '@/utils/filterSessions';

export function SessionsScreen() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | 'All'>('All');

  const filtered = useMemo(
    () => filterSessions(SAMPLE_SESSIONS, query, category),
    [query, category]
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>TutorHub</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search subject or tutor..."
          value={query}
          onChangeText={setQuery}
        />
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
            onPress={() => console.log('Selected:', item.subject)}
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  header: { backgroundColor: '#1E1B4B', padding: 16, paddingTop: 48 },
  title: { color: '#FFFFFF', fontSize: 22, fontWeight: '700', marginBottom: 12 },
  searchInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
  },
  list: { padding: 16 },
  count: { fontSize: 13, color: '#6B7280', marginBottom: 12 },
  empty: { textAlign: 'center', color: '#6B7280', marginTop: 40, fontSize: 15 },
});
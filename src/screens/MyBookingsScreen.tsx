import React, { useMemo } from 'react';
import { SafeAreaView, SectionList, StyleSheet, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SessionCard } from '@/components/SessionCard';
import { StatusView } from '@/components/StatusView';
import { useBookings } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';
import { RootStackParamList } from '@/navigation/types';
import { Day, TutorSession } from '@/types/tutoring';

const DAY_ORDER: Day[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function MyBookingsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { data: sessions = [], isLoading: loadingSessions } = useSessions();
  const { data: bookings = [], isLoading, isRefetching, error, refetch } = useBookings();

  const sections = useMemo(() => {
    const bookedSessions = bookings
      .map((b) => sessions.find((s) => s.id === b.session_id))
      .filter((s): s is TutorSession => Boolean(s));

    return DAY_ORDER.map((day) => ({
      title: day,
      data: bookedSessions.filter((s) => s.day === day),
    })).filter((section) => section.data.length > 0);
  }, [bookings, sessions]);

  if (isLoading || loadingSessions) return <StatusView loading />;
  if (error) return <StatusView error={error.message} onRetry={() => refetch()} />;

  return (
    <SafeAreaView style={styles.container}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        refreshing={isRefetching}
        onRefresh={refetch}
        renderSectionHeader={({ section: { title } }) => (
          <Text style={styles.sectionHeader}>{title}</Text>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>You have not booked any sessions yet.</Text>
        }
        renderItem={({ item }) => (
          <SessionCard
            session={item}
            booked
            onPress={() => navigation.navigate('SessionDetails', { sessionId: item.id })}
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  list: { padding: 16 },
  sectionHeader: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E1B4B',
    marginTop: 8,
    marginBottom: 8,
  },
  empty: { textAlign: 'center', color: '#6B7280', marginTop: 40, fontSize: 15 },
});
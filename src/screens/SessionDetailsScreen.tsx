import React from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSessions } from '@/hooks/useSessions';
import { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'SessionDetails'>;

export function SessionDetailsScreen({ route, navigation }: Props) {
  const { sessionId } = route.params;
  const { data: sessions = [] } = useSessions();
  const session = sessions.find((s) => s.id === sessionId);

  if (!session) {
    return (
      <SafeAreaView style={styles.center}>
        <Text>Session not found.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={[styles.banner, { backgroundColor: session.color }]}>
        <Text style={styles.bannerInitial}>
          {session.subject.charAt(0).toUpperCase()}
        </Text>
      </View>

      <View style={styles.body}>
        <Text style={styles.title}>{session.subject}</Text>
        <Text style={styles.meta}>
          {session.category} • {session.seats} seats
        </Text>
        <Text style={styles.description}>{session.description}</Text>

        <View style={styles.infoBox}>
          <Text style={styles.label}>Tutor</Text>
          <Text style={styles.value}>{session.tutor}</Text>
          <Text style={styles.label}>When</Text>
          <Text style={styles.value}>
            {session.day}, {session.start_time} – {session.end_time}
          </Text>
          <Text style={styles.label}>Where</Text>
          <Text style={styles.value}>{session.room}</Text>
        </View>

        <Pressable
          style={styles.bookButton}
          onPress={() => navigation.navigate('BookSession', { sessionId: session.id })}
        >
          <Text style={styles.bookButtonText}>Book this session</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  banner: { height: 140, justifyContent: 'center', alignItems: 'center' },
  bannerInitial: { color: '#FFFFFF', fontSize: 56, fontWeight: '800' },
  body: { padding: 16 },
  title: { fontSize: 24, fontWeight: '700', color: '#111827' },
  meta: { fontSize: 14, color: '#6B7280', marginTop: 4, marginBottom: 12 },
  description: { fontSize: 15, color: '#374151', lineHeight: 22, marginBottom: 16 },
  infoBox: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 14, marginBottom: 20 },
  label: { fontSize: 12, color: '#6B7280', marginTop: 8 },
  value: { fontSize: 15, fontWeight: '600', color: '#111827' },
  bookButton: {
    backgroundColor: '#1E1B4B',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  bookButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
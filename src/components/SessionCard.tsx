import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { TutorSession } from '@/types/tutoring';

type Props = {
  session: TutorSession;
  booked: boolean;
  hasConflict?: boolean;
  onPress: () => void;
};

function SessionCardComponent({ session, booked, hasConflict = false, onPress }: Props) {
  const initial = session.subject.charAt(0).toUpperCase();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={[styles.avatar, { backgroundColor: session.color }]}>
        <Text style={styles.initial}>{initial}</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.subject} numberOfLines={1}>
            {session.subject}
          </Text>
          {booked && (
            <View style={styles.bookedBadge}>
              <Text style={styles.bookedText}>Booked</Text>
            </View>
          )}
          {!booked && hasConflict && (
            <View style={styles.conflictBadge}>
              <Text style={styles.conflictText}>Conflict</Text>
            </View>
          )}
        </View>

        <Text style={styles.meta}>
          {session.category} • {session.day} {session.start_time}–{session.end_time}
        </Text>
        <Text style={styles.description} numberOfLines={2}>
          {session.description}
        </Text>
      </View>
    </Pressable>
  );
}

export const SessionCard = React.memo(SessionCardComponent);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    alignItems: 'center',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } },
      android: { elevation: 3 },
    }),
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  initial: { color: '#FFFFFF', fontSize: 20, fontWeight: '700' },
  content: { flex: 1 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 },
  subject: { fontSize: 16, fontWeight: '700', color: '#111827', flexShrink: 1 },
  bookedBadge: { backgroundColor: '#FACC15', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 },
  bookedText: { fontSize: 11, fontWeight: '700', color: '#1E1B4B' },
  conflictBadge: { backgroundColor: '#FEE2E2', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 },
  conflictText: { fontSize: 11, fontWeight: '700', color: '#B91C1C' },
  meta: { fontSize: 12, color: '#6B7280', marginBottom: 4 },
  description: { fontSize: 13, color: '#374151', lineHeight: 18 },
});
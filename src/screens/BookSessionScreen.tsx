import React, { useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useBookings, useBookSession } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';
import { RootStackParamList } from '@/navigation/types';
import { hasConflict } from '@/utils/hasConflict';

type Props = NativeStackScreenProps<RootStackParamList, 'BookSession'>;

export function BookSessionScreen({ route, navigation }: Props) {
  const { sessionId } = route.params;
  const { data: sessions = [] } = useSessions();
  const { data: bookings = [] } = useBookings();
  const bookMutation = useBookSession();

  const [studentId, setStudentId] = useState('');
  const [topic, setTopic] = useState('');
  const [idError, setIdError] = useState('');
  const [topicError, setTopicError] = useState('');

  const candidate = sessions.find((s) => s.id === sessionId);

  const conflict = useMemo(() => {
    if (!candidate) return null;
    const bookedSessions = bookings
      .map((b) => sessions.find((s) => s.id === b.session_id))
      .filter((s): s is NonNullable<typeof s> => Boolean(s));
    return hasConflict(candidate, bookedSessions);
  }, [candidate, bookings, sessions]);

  const handleSubmit = async () => {
    const trimmedId = studentId.trim();
    const trimmedTopic = topic.trim();
    let valid = true;

    if (!/^\d{10}$/.test(trimmedId)) {
      setIdError('A student ID has 10 digits.');
      valid = false;
    } else {
      setIdError('');
    }

    if (trimmedTopic.length < 5) {
      setTopicError('Describe the topic in at least 5 characters.');
      valid = false;
    } else {
      setTopicError('');
    }

    if (!valid) return;

    try {
      await bookMutation.mutateAsync({
        session_id: sessionId,
        student_id: trimmedId,
        topic: trimmedTopic,
      });
      navigation.goBack();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not save booking.';
      Alert.alert('Booking failed', msg);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        {conflict && (
          <View style={styles.conflictBox}>
            <Text style={styles.conflictTitle}>Schedule conflict</Text>
            <Text style={styles.conflictText}>
              You already booked {conflict.subject} on {conflict.day}{' '}
              {conflict.start_time} – {conflict.end_time}.
            </Text>
          </View>
        )}

        <Text style={styles.label}>Student ID</Text>
        <TextInput
          style={[styles.input, idError && styles.inputError]}
          keyboardType="number-pad"
          maxLength={10}
          placeholder="2023301234"
          value={studentId}
          onChangeText={setStudentId}
        />
        {!!idError && <Text style={styles.error}>{idError}</Text>}

        <Text style={styles.label}>What do you need help with?</Text>
        <TextInput
          style={[styles.input, styles.textArea, topicError && styles.inputError]}
          multiline
          placeholder="Describe your question or topic..."
          value={topic}
          onChangeText={setTopic}
        />
        {!!topicError && <Text style={styles.error}>{topicError}</Text>}

        <Pressable
          style={[styles.button, bookMutation.isPending && styles.disabled]}
          onPress={handleSubmit}
          disabled={bookMutation.isPending}
        >
          <Text style={styles.buttonText}>
            {bookMutation.isPending
              ? 'Booking...'
              : conflict
              ? 'Book anyway'
              : 'Confirm booking'}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  form: { padding: 16 },
  conflictBox: {
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
  },
  conflictTitle: { fontSize: 14, fontWeight: '700', color: '#92400E' },
  conflictText: { fontSize: 13, color: '#92400E', marginTop: 2 },
  label: { fontSize: 14, fontWeight: '600', color: '#111827', marginTop: 12, marginBottom: 6 },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
  },
  textArea: { height: 100, textAlignVertical: 'top' },
  inputError: { borderColor: '#DC2626' },
  error: { color: '#DC2626', fontSize: 12, marginTop: 4 },
  button: {
    backgroundColor: '#1E1B4B',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 24,
  },
  disabled: { opacity: 0.6 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
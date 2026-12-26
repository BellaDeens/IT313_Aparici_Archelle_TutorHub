import React, { useState } from 'react';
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
import { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'BookSession'>;

export function BookSessionScreen({ navigation }: Props) {
  const [studentId, setStudentId] = useState('');
  const [topic, setTopic] = useState('');
  const [idError, setIdError] = useState('');
  const [topicError, setTopicError] = useState('');

  const handleSubmit = () => {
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

    Alert.alert('Booked!', `Request saved for Student ID ${trimmedId}.`, [
      { text: 'OK', onPress: () => navigation.goBack() },
    ]);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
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

        <Pressable style={styles.button} onPress={handleSubmit}>
          <Text style={styles.buttonText}>Confirm booking</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  form: { padding: 16 },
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
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
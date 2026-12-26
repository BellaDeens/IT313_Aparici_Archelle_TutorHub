import React, { useState } from 'react';
import {
  Alert,
  Linking,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { useBookings, useCancelBooking, useCheckIn } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';
import { RootStackParamList } from '@/navigation/types';
import { distanceM } from '@/utils/distance';

type Props = NativeStackScreenProps<RootStackParamList, 'SessionDetails'>;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export function SessionDetailsScreen({ route, navigation }: Props) {
  const { sessionId } = route.params;
  const { data: sessions = [] } = useSessions();
  const { data: bookings = [] } = useBookings();
  const checkInMutation = useCheckIn();
  const cancelMutation = useCancelBooking();

  const [checkInMsg, setCheckInMsg] = useState('');
  const [reminderId, setReminderId] = useState<string | null>(null);

  const session = sessions.find((s) => s.id === sessionId);
  const booking = bookings.find((b) => b.session_id === sessionId);

  if (!session) {
    return (
      <SafeAreaView style={styles.center}>
        <Text>Session not found.</Text>
      </SafeAreaView>
    );
  }

  const handleCheckIn = async () => {
    if (!booking) return;
    const perm = await Location.requestForegroundPermissionsAsync();
    if (!perm.granted) {
      if (!perm.canAskAgain) {
        Alert.alert('Location blocked', 'Enable location in Settings to check in.', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() },
        ]);
      } else {
        setCheckInMsg('Location permission is required to check in.');
      }
      return;
    }

    const pos = await Location.getCurrentPositionAsync({});
    const dist = Math.round(
      distanceM(pos.coords.latitude, pos.coords.longitude, session.lat, session.lng)
    );

    if (dist > 200) {
      setCheckInMsg(`You are ${dist} m away. Move within 200 m of the room to check in.`);
      return;
    }

    try {
      await checkInMutation.mutateAsync(booking.id);
      setCheckInMsg(`Checked in successfully! (${dist} m from room)`);
    } catch (err) {
      setCheckInMsg(err instanceof Error ? err.message : 'Check-in failed.');
    }
  };

  const handleToggleReminder = async () => {
    if (reminderId) {
      await Notifications.cancelScheduledNotificationAsync(reminderId);
      setReminderId(null);
      Alert.alert('Reminder canceled');
      return;
    }

    const perm = await Notifications.requestPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Notifications denied', 'Allow notifications to set a reminder.');
      return;
    }

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: `Upcoming: ${session.subject}`,
        body: `Head to ${session.room} (${session.day} ${session.start_time}).`,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 5,
      },
    });
    setReminderId(id);
    Alert.alert('Reminder set', 'You will get a test notification in 5 seconds.');
  };

  const handleCancel = () => {
    if (!booking) return;
    Alert.alert('Cancel booking?', `Remove your spot in ${session.subject}?`, [
      { text: 'Keep it', style: 'cancel' },
      {
        text: 'Cancel booking',
        style: 'destructive',
        onPress: async () => {
          await cancelMutation.mutateAsync(booking.id);
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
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

          {booking ? (
            <>
              <Text style={styles.bookedLabel}>
                {booking.checked_in ? 'Checked in ✓' : 'You booked this session.'}
              </Text>

              <View style={styles.actionRow}>
                {!booking.checked_in && (
                  <Pressable
                    style={styles.checkInBtn}
                    onPress={handleCheckIn}
                    disabled={checkInMutation.isPending}
                  >
                    <Text style={styles.checkInText}>
                      {checkInMutation.isPending ? 'Checking...' : 'Check in'}
                    </Text>
                  </Pressable>
                )}

                <Pressable style={styles.remindBtn} onPress={handleToggleReminder}>
                  <Text style={styles.remindText}>
                    {reminderId ? 'Cancel reminder' : 'Remind me'}
                  </Text>
                </Pressable>
              </View>

              {!!checkInMsg && (
                <View style={styles.msgBox}>
                  <Text style={styles.msgText}>{checkInMsg}</Text>
                </View>
              )}

              <Pressable
                style={styles.cancelBtn}
                onPress={handleCancel}
                disabled={cancelMutation.isPending}
              >
                <Text style={styles.cancelText}>
                  {cancelMutation.isPending ? 'Canceling...' : 'Cancel booking'}
                </Text>
              </Pressable>
            </>
          ) : (
            <Pressable
              style={styles.bookButton}
              onPress={() => navigation.navigate('BookSession', { sessionId: session.id })}
            >
              <Text style={styles.bookButtonText}>Book this session</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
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
  infoBox: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 14, marginBottom: 16 },
  label: { fontSize: 12, color: '#6B7280', marginTop: 8 },
  value: { fontSize: 15, fontWeight: '600', color: '#111827' },
  bookedLabel: {
    textAlign: 'center',
    color: '#15803D',
    fontWeight: '700',
    fontSize: 15,
    marginBottom: 12,
  },
  actionRow: { flexDirection: 'row', gap: 10 },
  checkInBtn: {
    flex: 1,
    backgroundColor: '#1E1B4B',
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
  },
  checkInText: { color: '#FFFFFF', fontWeight: '700' },
  remindBtn: {
    flex: 1,
    backgroundColor: '#FACC15',
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
  },
  remindText: { color: '#1E1B4B', fontWeight: '700' },
  msgBox: {
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
    padding: 10,
    marginTop: 12,
  },
  msgText: { color: '#92400E', fontSize: 13, textAlign: 'center' },
  cancelBtn: {
    marginTop: 14,
    borderWidth: 1.5,
    borderColor: '#DC2626',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelText: { color: '#DC2626', fontWeight: '700' },
  bookButton: {
    backgroundColor: '#1E1B4B',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  bookButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
import React, { useEffect, useState } from 'react';
import { Alert, Image, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';

export function ProfileScreen() {
  const { user, signOut } = useAuth();
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  const storageKey = user?.id ? `tutorhub:pfp:${user.id}` : null;

  useEffect(() => {
    if (!storageKey) return;
    let active = true;
    AsyncStorage.getItem(storageKey)
      .then((saved) => {
        if (active && saved) setPhotoUri(saved);
      })
      .catch((err) => console.warn('Failed to load profile photo:', err));
    return () => {
      active = false;
    };
  }, [storageKey]);

  const pickImage = async (useCamera: boolean) => {
    const permission = useCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert('Permission needed', 'Allow access to update your profile photo.');
      return;
    }

    const options: ImagePicker.ImagePickerOptions = {
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.4, // keeps the base64 string small for AsyncStorage
      base64: true,
    };

    const result = useCamera
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync(options);

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      const dataUri = asset.base64
        ? `data:image/jpeg;base64,${asset.base64}`
        : asset.uri;

      setPhotoUri(dataUri);

      if (storageKey) {
        try {
          await AsyncStorage.setItem(storageKey, dataUri);
        } catch (err) {
          Alert.alert('Save failed', 'Could not save your profile photo locally.');
          console.warn('Failed to save profile photo:', err);
        }
      }
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to sign out.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Ionicons name="person" size={44} color="#FFFFFF" />
          </View>
        )}

        <Text style={styles.email}>{user?.email ?? 'Signed in user'}</Text>

        <View style={styles.photoButtons}>
          <Pressable style={styles.secondaryButton} onPress={() => pickImage(true)}>
            <Text style={styles.secondaryText}>Take Photo</Text>
          </Pressable>
          <Pressable style={styles.secondaryButton} onPress={() => pickImage(false)}>
            <Text style={styles.secondaryText}>Choose Photo</Text>
          </Pressable>
        </View>

        <Pressable style={styles.signOutButton} onPress={handleSignOut}>
          <Text style={styles.signOutText}>Sign Out</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6', padding: 16 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginTop: 12,
  },
  avatar: { width: 96, height: 96, borderRadius: 48, marginBottom: 12 },
  avatarPlaceholder: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#1E1B4B',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  email: { fontSize: 16, fontWeight: '600', color: '#111827', marginBottom: 16 },
  photoButtons: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  secondaryButton: {
    backgroundColor: '#E0E7FF',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  secondaryText: { color: '#1E1B4B', fontWeight: '600', fontSize: 13 },
  signOutButton: {
    width: '100%',
    backgroundColor: '#DC2626',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  signOutText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
});
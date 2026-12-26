import React from 'react';
import { Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { SAMPLE_SESSIONS } from '@/data/sessions';
import { AppTabsParamList, RootStackParamList } from '@/navigation/types';
import { BookSessionScreen } from '@/screens/BookSessionScreen';
import { SessionDetailsScreen } from '@/screens/SessionDetailsScreen';
import { SessionsScreen } from '@/screens/SessionsScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<AppTabsParamList>();

function PlaceholderScreen({ title }: { title: string }) {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>{title} (coming soon)</Text>
    </View>
  );
}

function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: '#1E1B4B' },
        headerTintColor: '#FFFFFF',
        tabBarActiveTintColor: '#1E1B4B',
        tabBarIcon: ({ color, size }) => {
          const icon =
            route.name === 'Sessions'
              ? 'people'
              : route.name === 'MyBookings'
              ? 'checkmark-circle'
              : 'person';
          return <Ionicons name={icon} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Sessions" component={SessionsScreen} options={{ title: 'TutorHub' }} />
      <Tab.Screen name="MyBookings" options={{ title: 'My Bookings' }}>
        {() => <PlaceholderScreen title="My Bookings" />}
      </Tab.Screen>
      <Tab.Screen name="Profile" options={{ title: 'Profile' }}>
        {() => <PlaceholderScreen title="Profile" />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#1E1B4B' },
          headerTintColor: '#FFFFFF',
        }}
      >
        <Stack.Screen name="Tabs" component={AppTabs} options={{ headerShown: false }} />
        <Stack.Screen
          name="SessionDetails"
          component={SessionDetailsScreen}
          options={({ route }) => {
            const match = SAMPLE_SESSIONS.find((s) => s.id === route.params.sessionId);
            return { title: match?.subject ?? 'Details' };
          }}
        />
        <Stack.Screen
          name="BookSession"
          component={BookSessionScreen}
          options={{ presentation: 'modal', title: 'Book Session' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
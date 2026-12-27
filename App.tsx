import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { useBookings } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';
import { AppTabsParamList, AuthStackParamList, RootStackParamList } from '@/navigation/types';
import { BookSessionScreen } from '@/screens/BookSessionScreen';
import { LoginScreen } from '@/screens/LoginScreen';
import { MyBookingsScreen } from '@/screens/MyBookingsScreen';
import { ProfileScreen } from '@/screens/ProfileScreen';
import { RegisterScreen } from '@/screens/RegisterScreen';
import { SessionDetailsScreen } from '@/screens/SessionDetailsScreen';
import { SessionsScreen } from '@/screens/SessionsScreen';

const queryClient = new QueryClient();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const RootStack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<AppTabsParamList>();

function AppTabs() {
  const { data: bookings = [] } = useBookings();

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
      <Tab.Screen
        name="MyBookings"
        component={MyBookingsScreen}
        options={{
          title: 'My Bookings',
          tabBarBadge: bookings.length > 0 ? bookings.length : undefined,
        }}
      />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  const { session, loading } = useAuth();
  const { data: sessions = [] } = useSessions();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#1E1B4B' }}>
        <ActivityIndicator size="large" color="#FACC15" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {session ? (
        <RootStack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: '#1E1B4B' },
            headerTintColor: '#FFFFFF',
          }}
        >
          <RootStack.Screen name="Tabs" component={AppTabs} options={{ headerShown: false }} />
          <RootStack.Screen
            name="SessionDetails"
            component={SessionDetailsScreen}
            options={({ route }) => {
              const match = sessions.find((s) => s.id === route.params.sessionId);
              return { title: match?.subject ?? 'Details' };
            }}
          />
          <RootStack.Screen
            name="BookSession"
            component={BookSessionScreen}
            options={{ presentation: 'modal', title: 'Book Session' }}
          />
        </RootStack.Navigator>
      ) : (
        <AuthStack.Navigator screenOptions={{ headerShown: false }}>
          <AuthStack.Screen name="Login" component={LoginScreen} />
          <AuthStack.Screen name="Register" component={RegisterScreen} />
        </AuthStack.Navigator>
      )}
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <RootNavigator />
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
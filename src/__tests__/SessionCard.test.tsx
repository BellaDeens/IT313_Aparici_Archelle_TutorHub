import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionsScreen } from '@/screens/SessionsScreen';
import * as sessionsApi from '@/services/sessionsApi';
import * as bookingsApi from '@/services/bookingsApi';

jest.mock('@/services/sessionsApi');
jest.mock('@/services/bookingsApi');

function renderWithProviders() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <NavigationContainer>
        <SessionsScreen />
      </NavigationContainer>
    </QueryClientProvider>
  );
}

describe('SessionsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (bookingsApi.fetchBookings as jest.Mock).mockResolvedValue([]);
  });

  it('shows sessions when service resolves', async () => {
    (sessionsApi.fetchSessions as jest.Mock).mockResolvedValue([
      {
        id: 1,
        subject: 'Data Structures',
        tutor: 'Ana Cruz',
        category: 'Programming',
        description: 'Trees',
        day: 'Mon',
        start_time: '15:00',
        end_time: '16:30',
        room: 'Lab 2',
        lat: 8.4542,
        lng: 124.6319,
        seats: 5,
        color: '#2563EB',
      },
    ]);

    const { getByText } = renderWithProviders();
    await waitFor(() => {
      expect(getByText('Data Structures')).toBeTruthy();
    });
  });

  it('shows error view when service rejects', async () => {
    (sessionsApi.fetchSessions as jest.Mock).mockRejectedValue(
      new Error('Network error')
    );

    const { getByText } = renderWithProviders();
    await waitFor(() => {
      expect(getByText('Could not load data')).toBeTruthy();
      expect(getByText('Retry')).toBeTruthy();
    });
  });
});
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { SessionCard } from '@/components/SessionCard';
import { TutorSession } from '@/types/tutoring';

const sampleSession: TutorSession = {
  id: 1,
  subject: 'Data Structures',
  tutor: 'Ana Cruz, BSIT 4',
  category: 'Programming',
  description: 'Linked lists, stacks, queues, and trees.',
  day: 'Mon',
  start_time: '15:00',
  end_time: '16:30',
  room: 'ICT Building, Lab 2',
  lat: 8.4542,
  lng: 124.6319,
  seats: 5,
  color: '#2563EB',
};

describe('SessionCard', () => {
  it('renders subject and Booked badge when booked', async () => {
    await render(<SessionCard session={sampleSession} booked onPress={jest.fn()} />);
    expect(screen.getByText('Data Structures')).toBeTruthy();
    expect(screen.getByText('Booked')).toBeTruthy();
  });

  it('calls onPress when tapped', async () => {
    const onPress = jest.fn();
    await render(
      <SessionCard session={sampleSession} booked={false} onPress={onPress} />
    );
    fireEvent.press(screen.getByText('Data Structures'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
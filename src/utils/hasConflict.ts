import { TutorSession } from '@/types/tutoring';

function toMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

export function hasConflict(
  candidate: TutorSession,
  bookedSessions: TutorSession[]
): TutorSession | null {
  const candStart = toMinutes(candidate.start_time);
  const candEnd = toMinutes(candidate.end_time);

  for (const booked of bookedSessions) {
    if (booked.id === candidate.id) continue;
    if (booked.day !== candidate.day) continue;

    const bookStart = toMinutes(booked.start_time);
    const bookEnd = toMinutes(booked.end_time);

    if (candStart < bookEnd && candEnd > bookStart) {
      return booked;
    }
  }
  return null;
}
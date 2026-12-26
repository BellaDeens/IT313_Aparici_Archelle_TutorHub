import { useEffect, useState } from 'react';
import { fetchSessions } from '@/services/sessionsApi';
import { TutorSession } from '@/types/tutoring';

export function useSessions() {
  const [sessions, setSessions] = useState<TutorSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSessions()
      .then(setSessions)
      .finally(() => setLoading(false));
  }, []);

  return { sessions, loading };
}
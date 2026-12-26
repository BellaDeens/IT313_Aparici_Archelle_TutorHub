import { Category, TutorSession } from '@/types/tutoring';

export function filterSessions(
  sessions: TutorSession[],
  query: string,
  category: Category | 'All'
): TutorSession[] {
  const normalized = query.trim().toLowerCase();
  return sessions.filter((session) => {
    const matchesCategory = category === 'All' || session.category === category;
    const matchesQuery =
      !normalized ||
      session.subject.toLowerCase().includes(normalized) ||
      session.tutor.toLowerCase().includes(normalized);
    return matchesCategory && matchesQuery;
  });
}
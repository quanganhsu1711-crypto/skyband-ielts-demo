import type { Metadata } from 'next';
import { StudentDashboardView } from '@/components/views/student';

export const metadata: Metadata = { title: 'Học tập' };

export default function Page() {
  return <StudentDashboardView />;
}

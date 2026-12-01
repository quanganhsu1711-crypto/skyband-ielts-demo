import type { Metadata } from 'next';
import { CoursesView } from '@/components/views/public';

export const metadata: Metadata = { title: 'Khóa học IELTS' };

export default function Page() {
  return <CoursesView />;
}

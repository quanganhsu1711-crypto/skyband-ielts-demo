import type { Metadata } from 'next';
import { CourseDetailView } from '@/components/views/public';

export const metadata: Metadata = { title: 'Chi tiết khóa học' };

export default function Page() {
  return <CourseDetailView />;
}

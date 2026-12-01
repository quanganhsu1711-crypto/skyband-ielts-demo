import type { Metadata } from 'next';
import { MySubmissionsView } from '@/components/views/student';

export const metadata: Metadata = { title: 'Bài tập và phản hồi' };

export default function Page() {
  return <MySubmissionsView />;
}

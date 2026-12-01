import type { Metadata } from 'next';
import { TeachersView } from '@/components/views/public';

export const metadata: Metadata = { title: 'Đội ngũ giáo viên' };

export default function Page() {
  return <TeachersView />;
}

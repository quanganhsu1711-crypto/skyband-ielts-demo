import type { Metadata } from 'next';
import { PolicyView } from '@/components/views/public';

export const metadata: Metadata = { title: 'Chính sách và điều khoản' };

export default function Page() {
  return <PolicyView />;
}

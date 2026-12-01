import type { Metadata } from 'next';
import { NotificationsView } from '@/components/views/account';

export const metadata: Metadata = { title: 'Thông báo' };

export default function Page() {
  return <NotificationsView />;
}

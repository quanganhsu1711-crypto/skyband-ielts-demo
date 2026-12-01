import type { Metadata } from 'next';
import { RegisterView } from '@/components/views/account';

export const metadata: Metadata = { title: 'Đăng ký' };

export default function Page() {
  return <RegisterView />;
}

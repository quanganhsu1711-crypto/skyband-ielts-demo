import { Suspense } from 'react';
import type { Metadata } from 'next';
import { LoginView } from '@/components/views/account';

export const metadata: Metadata = { title: 'Đăng nhập' };

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <LoginView />
    </Suspense>
  );
}

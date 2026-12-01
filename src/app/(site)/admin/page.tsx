import { Suspense } from 'react';
import type { Metadata } from 'next';
import { AdminView } from '@/components/views/admin';

export const metadata: Metadata = { title: 'Trang quản trị' };

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <AdminView />
    </Suspense>
  );
}

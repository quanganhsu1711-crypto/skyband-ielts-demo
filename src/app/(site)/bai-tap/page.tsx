import type { Metadata } from 'next';
import { Suspense } from 'react';
import { MySubmissionsView } from '@/components/views/student';

export const metadata: Metadata = { title: 'Bài tập và phản hồi' };

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-[50vh]" />}>
      <MySubmissionsView />
    </Suspense>
  );
}

import { Suspense } from 'react';
import type { Metadata } from 'next';
import { LearnView } from '@/components/views/student';

export const metadata: Metadata = { title: 'Học bài' };

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <LearnView />
    </Suspense>
  );
}

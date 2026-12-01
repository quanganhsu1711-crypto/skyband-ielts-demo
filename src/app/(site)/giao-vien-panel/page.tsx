import { Suspense } from 'react';
import type { Metadata } from 'next';
import { TeacherView } from '@/components/views/teacher';

export const metadata: Metadata = { title: 'Khu vực giáo viên' };

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <TeacherView />
    </Suspense>
  );
}

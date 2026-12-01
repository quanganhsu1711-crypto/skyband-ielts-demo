import { Suspense } from 'react';
import type { Metadata } from 'next';
import { createSeed } from '@/lib/seed';
import { LearnView } from '@/components/views/student';

/** Xuất sẵn một trang cho mỗi khóa học trong dữ liệu mẫu */
export const dynamicParams = false;
export function generateStaticParams() {
  return createSeed().courses.map((c) => ({ slug: c.slug }));
}

export const metadata: Metadata = { title: 'Học bài' };

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <LearnView />
    </Suspense>
  );
}

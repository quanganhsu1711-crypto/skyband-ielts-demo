import type { Metadata } from 'next';
import { createSeed } from '@/lib/seed';
import { CourseDetailView } from '@/components/views/public';

/** Xuất sẵn một trang cho mỗi khóa học trong dữ liệu mẫu */
export const dynamicParams = false;
export function generateStaticParams() {
  return createSeed().courses.map((c) => ({ slug: c.slug }));
}

export const metadata: Metadata = { title: 'Chi tiết khóa học' };

export default function Page() {
  return <CourseDetailView />;
}

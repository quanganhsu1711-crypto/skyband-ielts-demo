import type { Metadata } from 'next';
import { PlacementView } from '@/components/views/placement';

export const metadata: Metadata = { title: 'Bài test đầu vào' };

export default function Page() {
  return <PlacementView />;
}

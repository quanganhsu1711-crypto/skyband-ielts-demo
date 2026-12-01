import type { Metadata } from 'next';
import { PermissionsView } from '@/components/views/permissions';

export const metadata: Metadata = { title: 'Phân quyền hệ thống' };

export default function Page() {
  return <PermissionsView />;
}

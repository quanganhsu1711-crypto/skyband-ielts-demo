import type { Metadata } from 'next';
import { CartView } from '@/components/views/account';

export const metadata: Metadata = { title: 'Giỏ hàng' };

export default function Page() {
  return <CartView />;
}

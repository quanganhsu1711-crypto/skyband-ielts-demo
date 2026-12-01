import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { EmptyArt } from '@/components/site/art';

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center gap-2 px-4 text-center">
      <EmptyArt />
      <h1 className="mt-2 text-2xl">Không tìm thấy trang</h1>
      <p className="text-muted-foreground">Đường dẫn có thể đã thay đổi hoặc trang không còn tồn tại.</p>
      <Button asChild className="mt-2">
        <Link href="/">Về trang chủ</Link>
      </Button>
    </main>
  );
}

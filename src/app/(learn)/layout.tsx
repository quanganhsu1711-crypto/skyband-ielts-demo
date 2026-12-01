import { DemoBar } from '@/components/site/chrome';

/** Trang học: toàn màn hình, không có header và footer để học viên tập trung */
export default function LearnLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <DemoBar />
      <main>{children}</main>
    </>
  );
}

import { DemoBar, Header } from '@/components/site/chrome';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <DemoBar />
      <Header />
      <main>{children}</main>
    </>
  );
}

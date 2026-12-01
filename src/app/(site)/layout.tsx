import { DemoBar, Footer, Header } from '@/components/site/chrome';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <DemoBar />
      <Header />
      <main className="min-h-[70vh]">{children}</main>
      <Footer />
    </>
  );
}

import type { Metadata } from 'next';
import '@fontsource/lexend/latin-400.css';
import '@fontsource/lexend/vietnamese-400.css';
import '@fontsource/lexend/latin-500.css';
import '@fontsource/lexend/vietnamese-500.css';
import '@fontsource/lexend/latin-600.css';
import '@fontsource/lexend/vietnamese-600.css';
import '@fontsource/literata/latin-400.css';
import '@fontsource/literata/vietnamese-400.css';
import '@fontsource/literata/latin-400-italic.css';
import '@fontsource/literata/vietnamese-400-italic.css';
import '@fontsource/patrick-hand/latin-400.css';
import '@fontsource/patrick-hand/vietnamese-400.css';
import './globals.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: { default: 'SkyBand IELTS – Học IELTS online có giáo viên chữa bài', template: '%s | SkyBand IELTS' },
  description: 'Bài giảng video theo lộ trình, hỏi đáp trực tiếp với giáo viên, chấm chữa Writing và Speaking theo 4 tiêu chí IELTS.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

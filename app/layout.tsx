import type { Metadata, Viewport } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: 'Derry Parmanto | Multiversal Portfolio',
  description: 'Portofolio Semester 1 Derry Parmanto — Millennia World School. Sosial media, scope, highlights, dan gallery.',
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: '#080b12', colorScheme: 'dark' };
export default function RootLayout({children}: Readonly<{children: React.ReactNode}>) {
  return <html lang="id"><body>{children}</body></html>;
}

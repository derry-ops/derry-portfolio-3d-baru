import type { Metadata, Viewport } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: 'Derry Parmanto | Multiversal Portfolio',
  description: 'Derry Parmanto’s Semester 1 portfolio at Millennia World School, covering social media, scope of work, highlights, and photography.',
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: '#080b12', colorScheme: 'dark' };
export default function RootLayout({children}: Readonly<{children: React.ReactNode}>) {
  return <html lang="en"><body>{children}</body></html>;
}

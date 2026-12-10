import type { Metadata } from 'next';
import '../index.css';

export const metadata: Metadata = {
  title: 'Beacon Trust Banking',
  description: 'Secure, reliable digital banking for everyone.',
  icons: { icon: '/favicon.svg' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

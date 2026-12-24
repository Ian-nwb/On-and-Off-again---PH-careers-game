import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '../ui/styles.css';

const title = 'Off & On Again';
const description = 'An IT help desk simulator. Real tickets, a new week whenever you finish one, no account needed.';

export const metadata: Metadata = {
  title,
  description,
  applicationName: title,
  appleWebApp: { capable: true, title: 'Off & On', statusBarStyle: 'black-translucent' },
  openGraph: { title, description, type: 'website' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
  themeColor: '#ffd9c4',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

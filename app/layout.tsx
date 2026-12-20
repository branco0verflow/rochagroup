import type { Metadata } from 'next';
import './globals.css';

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const siteUrl = process.env.SITE_URL || (host ? `https://${host}` : 'http://localhost:3000');

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Rocha Group Automóviles | Encontrá tu próximo auto',
  description: 'Explorá nuestro catálogo de vehículos 0 km y usados. Conocé Rocha Group Automóviles.',
  icons: { icon: '/favicon.svg' },
  openGraph: {
    siteName: 'Rocha Group Automóviles',
    locale: 'es_UY',
    type: 'website',
    images: [{
      url: '/og-image.jpg',
      width: 1200,
      height: 630,
      type: 'image/jpeg',
      alt: 'Rocha Group Automóviles',
    }],
  },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es-UY"><body>{children}</body></html>;
}

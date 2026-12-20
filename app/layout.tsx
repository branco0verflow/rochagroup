import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: 'Rocha Group Automóviles | Encontrá tu próximo auto',
  description: 'Explorá nuestro catálogo de vehículos 0 km y usados. Conocé Rocha Group Automóviles.',
  icons: { icon: '/favicon.svg' },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es-UY"><body>{children}</body></html>;
}

import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/demo-admin';
import Statistics from './Statistics';

export const metadata = { title: 'Estadísticas y Ventas | Rocha Group', robots: { index: false } };

export default async function StatisticsPage() {
  const admin = await getAdminSession();
  if (!admin) redirect('/Lorem-adminRG');
  if (!admin.permisosEstadistica) redirect('/Lorem-adminRG-panel');
  return (
    <main className="mx-auto min-h-dvh max-w-7xl px-4 py-7 sm:px-8 print:min-h-0 print:p-0">
      <Link href="/Lorem-adminRG-panel" className="text-sm font-semibold text-blue-700 print:hidden">← Panel de control</Link>
      <Statistics />
    </main>
  );
}

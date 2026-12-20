import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/demo-admin';
import Sheet from './Sheet';
import { demoRows } from './vehicles';

export const metadata = { title: 'Control de Stock | Rocha Group', robots: { index: false } };

export default async function Stock() {
  if (!await getAdminSession()) redirect('/Lorem-adminRG');
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Montevideo' }).format(new Date());
  return (
    <main className="mx-auto max-w-[1600px] px-4 py-8 sm:px-8 print:p-0">
      <div className="mb-7 print:hidden">
        <Link href="/Lorem-adminRG-panel" className="text-sm font-semibold text-blue-700">← Panel de control</Link>
        <h1 className="mt-4 text-3xl font-bold">Control de Stock</h1>
        <p className="mt-2 text-sm text-slate-600">Demo · Datos ficticios. Los cambios se guardan solo en este navegador.</p>
      </div>
      {(['new', 'used'] as const).map(kind => (
        <Sheet key={kind} kind={kind} today={today} initial={demoRows(kind, today)} />
      ))}
    </main>
  );
}

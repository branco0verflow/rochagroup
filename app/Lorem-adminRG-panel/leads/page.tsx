import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/demo-admin';
import Leads from './Leads';
import { readInquiries } from '@/lib/inquiries';
import { browserDemo } from '@/lib/browser-demo';

export const metadata = { title: 'Gestión de Leads | Rocha Group', robots: { index: false } };

export default async function LeadsPage() {
  if (!await getAdminSession()) redirect('/Lorem-adminRG');
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
      <Link href="/Lorem-adminRG-panel" className="text-sm font-semibold text-blue-700">← Panel de control</Link>
      <h1 className="mt-4 text-3xl font-bold">Gestión de Leads</h1>
      <p className="mt-2 text-sm text-slate-600">{browserDemo ? 'Demo · Las consultas y el seguimiento se guardan solo en este navegador.' : 'Las consultas del catálogo se guardan en el servidor. Los cambios de seguimiento se guardan en este navegador.'}</p>
      <Leads received={readInquiries()} />
    </main>
  );
}

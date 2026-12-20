import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/demo-admin';
import Catalog from './Catalog';

export const metadata = { title: 'Gestión de Catálogo Web | Rocha Group', robots: { index: false } };

export default async function CatalogPage() {
  const admin = await getAdminSession();
  if (!admin) redirect('/Lorem-adminRG');
  if (!admin.permisoEditarWeb) redirect('/Lorem-adminRG-panel');
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Montevideo' }).format(new Date());
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
      <Link href="/Lorem-adminRG-panel" className="text-sm font-semibold text-blue-700">← Panel de control</Link>
      <h1 className="mt-4 text-3xl font-bold">Gestión de Catálogo Web</h1>
      <p className="mt-2 text-sm text-slate-600">Demo · Las publicaciones se guardan en este navegador y no aparecen en el sitio público.</p>
      <Catalog today={today} />
    </main>
  );
}

import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/demo-admin';
import Sheet from '../stock/Sheet';
import NewBrand from './NewBrand';
import { demoRows, prices } from '../stock/vehicles';

export const metadata = { title: 'Lista de Precios | Rocha Group', robots: { index: false } };

export default async function Prices() {
  if (!await getAdminSession()) redirect('/Lorem-adminRG');
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Montevideo' }).format(new Date());
  return (
    <main className="mx-auto max-w-[1600px] px-4 py-8 sm:px-8 print:p-0">
      <div className="mb-7 print:hidden">
        <Link href="/Lorem-adminRG-panel" className="text-sm font-semibold text-blue-700">← Panel de control</Link>
        <h1 className="mt-4 text-3xl font-bold">Lista de Precios</h1>
        <p className="mt-2 text-sm text-slate-600">Demo · Precios y autonomías ficticios. Los cambios se guardan solo en este navegador.</p>
        <NewBrand today={today} />
      </div>
      <Sheet kind="prices" today={today} initial={prices} />
      <p className="mb-3 text-sm text-slate-600 print:hidden">Los usados se comparten con Control de Stock. Al agregar, modificar o eliminar una unidad, el cambio se aplica en ambas secciones.</p>
      <Sheet kind="used" title="Precios de usados" today={today} initial={demoRows('used', today)} />
    </main>
  );
}

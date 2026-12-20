import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/demo-admin';
import { accounts } from '@/lib/admin-store';
import Customers from './Customers';

export const metadata = { title: 'Gestión de Ventas | Rocha Group', robots: { index: false } };

export default async function ClientsPage() {
  const admin = await getAdminSession();
  if (!admin) redirect('/Lorem-adminRG');
  if (!admin.permisosCliente) redirect('/Lorem-adminRG-panel');
  const sellers = accounts().filter(a => !a.suspendido).map(a => ({ id: a.id, name: a.nombre + ' ' + a.apellido }));
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
      <Customers sellers={sellers} actor={admin.id}/>
    </main>
  );
}

import Link from 'next/link';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { getAdminSession } from '@/lib/demo-admin';
import { accounts, profile, saveAccount } from '@/lib/admin-store';
import Managers from './Managers';
import { browserDemo } from '@/lib/browser-demo';

export const metadata = { title: 'Usuarios y Permisos | Rocha Group', robots: { index: false } };

async function authorize() {
  const admin = await getAdminSession();
  if (!admin) redirect('/Lorem-adminRG');
  if (!admin.permisoEditarAdmin) redirect('/Lorem-adminRG-panel');
  return admin;
}

async function save(_: string, form: FormData) {
  'use server';
  const admin = await authorize();
  if (browserDemo) return 'La demo no modifica las cuentas reales.';
  try {
    const error = saveAccount(admin.id, form);
    if (error) return error;
  } catch {
    return 'No se pudo guardar la cuenta en el servidor. Intentá nuevamente.';
  }
  revalidatePath('/Lorem-adminRG-panel', 'layout');
  return '';
}

export default async function Users() {
  const admin = await authorize();
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
      <Link className="text-sm font-semibold text-blue-700" href="/Lorem-adminRG-panel">← Panel de control</Link>
      <Managers people={accounts().map(profile)} actor={admin.id} save={save} />
    </main>
  );
}

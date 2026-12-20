import Link from 'next/link';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { getAdminSession } from '@/lib/demo-admin';
import { currentMonth, expenses, saveExpense } from './store';
import Register from './Register';

export const metadata = { title: 'Registro de Gastos | Rocha Group', robots: { index: false } };

async function save(data: FormData) {
  'use server';
  if (!await getAdminSession()) redirect('/Lorem-adminRG');
  const error = saveExpense(data);
  if (!error) revalidatePath('/Lorem-adminRG-panel/gastos');
  return error;
}

export default async function ExpensesPage() {
  if (!await getAdminSession()) redirect('/Lorem-adminRG');
  return <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
    <Link href="/Lorem-adminRG-panel" className="text-sm font-semibold text-blue-700 print:hidden">← Panel de control</Link>
    <Register current={currentMonth()} rows={expenses()} save={save} />
  </main>;
}

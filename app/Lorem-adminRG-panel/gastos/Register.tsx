'use client';

import { useState, type FormEvent } from 'react';
import { Car, CarFront, Pencil, Printer, ReceiptText } from 'lucide-react';
import styles from '../estadisticas/report.module.css';
import type { Expense } from './store';
import { useDemoRows } from '@/components/useDemoRows';
import { browserDemo, readDemo, writeDemo } from '@/lib/browser-demo';
import { updateExpense } from './updateExpense';

const expenseKey = 'rocha.demo.expenses.v1';

const categories = [
  ['general', 'Gastos Generales', ReceiptText],
  ['new', 'Gastos 0km', CarFront],
  ['used', 'Gastos Usados', Car],
] as const;
const field = 'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base font-normal focus:outline-blue-600';
const money = (cents: number, currency: Expense['currency']) =>
  (currency === 'UYU' ? '$ UY ' : 'U$S ') + (cents / 100).toLocaleString('es-UY', { minimumFractionDigits: cents % 100 ? 2 : 0 });

type Props = { current: string; rows: Expense[]; save: (data: FormData) => Promise<string | null> };

const currencies = ['UYU', 'USD'] as const;
function total(rows: Expense[], currency: Expense['currency']) {
  return money(rows.reduce((sum, row) => row.currency === currency ? sum + row.cents : sum, 0), currency);
}

function ExpenseReport({ entries, period }: { entries: Expense[]; period: string }) {
  return <article className={styles.report}>
    <div className={styles.heading}><strong>Rocha Group Automóviles</strong><span>{period}</span></div>
    <h1>Reporte de Gastos</h1>
    <dl>
      <div><dt>Gastos registrados</dt><dd>{entries.length}</dd></div>
      <div><dt>Total en pesos uruguayos</dt><dd>{total(entries, 'UYU')}</dd></div>
      <div><dt>Total en dólares</dt><dd>{total(entries, 'USD')}</dd></div>
    </dl>
    {!entries.length && <p>No hay gastos registrados en este mes.</p>}
    {categories.map(([category, title]) => {
      const items = entries.filter(row => row.category === category);
      if (!items.length) return null;
      return <section key={category}>
        <h2>{title}</h2>
        <table aria-label={title}>
          <thead><tr><th>N.º</th><th>Motivo</th><th>Pesos (UYU)</th><th>Dólares (USD)</th></tr></thead>
          <tbody>
            {items.map((row, index) => <tr key={row.id}>
              <td>{index + 1}</td><td>{row.reason}</td>
              {currencies.map(currency => <td key={currency} className="whitespace-nowrap">
                {row.currency === currency ? money(row.cents, currency) : '—'}
              </td>)}
            </tr>)}
            <tr className="font-bold"><td></td><td>Subtotal</td>
              {currencies.map(currency => <td key={currency} className="whitespace-nowrap text-right">{total(items, currency)}</td>)}
            </tr>
          </tbody>
        </table>
      </section>;
    })}
  </article>;
}

export default function Register({ current, rows: initial, save }: Props) {
  const rows = useDemoRows(expenseKey, initial);
  async function saveLocal(data: FormData) {
    const list = [...readDemo(expenseKey, initial)];
    const error = updateExpense(data, list, current);
    if (!error) writeDemo(expenseKey, list);
    return error;
  }
  const [month, setMonth] = useState(current);
  const [busy, setBusy] = useState(false);
  const entries = rows.filter(row => row.month === month);
  const period = new Intl.DateTimeFormat('es-UY', { month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(month + '-01'));
  return <>
    <ExpenseReport entries={entries} period={period} />
    <div className="my-6 flex flex-wrap items-end justify-between gap-4 print:hidden">
      <h1 className="text-3xl font-semibold tracking-tight">Registro de Gastos</h1>
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm font-medium">Mes de registro
          <input type="month" className={field} value={month} max={current} disabled={busy}
            onChange={e => { if (e.target.value && e.target.validity.valid) setMonth(e.target.value); }} />
        </label>
        {month !== current && <button className="py-2 text-sm text-blue-700" disabled={busy}
          onClick={() => setMonth(current)}>Mes actual</button>}
        <button type="button" disabled={busy} onClick={() => window.print()}
          className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-50">
          <Printer size={17} aria-hidden /> Imprimir reporte de gastos
        </button>
      </div>
    </div>
    <div className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl bg-slate-900 px-5 py-4 text-white print:hidden">
      <h2 className="mr-auto font-medium">Total de {period}</h2>
      {currencies.map(currency => <strong key={currency} className="text-lg font-semibold">
        {total(entries, currency)}
      </strong>)}
    </div>
    <div className="grid gap-5 lg:grid-cols-3 print:hidden">
      {categories.map(([category, title, Icon]) => (
        <section key={month + category} className="min-w-0 rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="mb-5 flex items-center gap-3 text-lg font-semibold"><Icon size={21} className="text-orange-600" />{title}</h2>
          <ExpenseForm category={category} month={month} save={browserDemo ? saveLocal : save} busy={busy} setBusy={setBusy}
            rows={entries.filter(row => row.category === category)} />
        </section>
      ))}
    </div>
  </>;
}

function ExpenseForm({ category, month, rows, save, busy, setBusy }: Pick<Props, 'rows' | 'save'> & {
  category: Expense['category']; month: string; busy: boolean; setBusy: (value: boolean) => void;
}) {
  const [editing, setEditing] = useState<Expense>();
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [pending, setPending] = useState(false);
  const remaining = 50 - Array.from(reason).length;

  function start(row?: Expense) {
    setEditing(row);
    setReason(row?.reason ?? '');
    setError('');
    setNotice('');
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || remaining < 0) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    setPending(true);
    setError('');
    setNotice('');
    try {
      const problem = await save(data);
      if (problem) return setError(problem);
      form.reset();
      start();
      setNotice(editing ? 'Gasto actualizado.' : 'Gasto registrado.');
    } catch {
      setError('No se pudo confirmar el registro. Actualizá la página antes de reintentar.');
    } finally {
      setPending(false);
      setBusy(false);
    }
  }

  return <>
    <form key={editing?.id ?? 'new'} onSubmit={submit}>
      <fieldset disabled={busy} className="grid min-w-0 gap-4 text-sm font-medium">
        <input type="hidden" name="month" value={month} />
        <input type="hidden" name="category" value={category} />
        <input type="hidden" name="id" value={editing?.id ?? ''} />
        <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-3">
          <label>Moneda
            <select name="currency" className={field} defaultValue={editing?.currency ?? 'UYU'}>
              <option value="UYU">$ UY</option><option value="USD">U$S</option>
            </select>
          </label>
          <label>Monto
            <input className={field} name="amount" inputMode="decimal" placeholder="0,00" required
              defaultValue={editing ? (editing.cents / 100).toFixed(2).replace('.', ',') : ''} />
          </label>
        </div>
        <label>Motivo
          <input name="reason" required value={reason} onChange={e => setReason(e.target.value)}
            aria-invalid={remaining < 0} aria-describedby={category + '-count'} placeholder="Detalle del gasto"
            className={field + (remaining < 0 ? ' border-red-600 text-red-700 focus:outline-red-600' : '')} />
          <span id={category + '-count'} className={'mt-1 block text-right text-xs ' + (remaining < 0 ? 'text-red-700' : 'text-slate-500')}>
            {remaining < 0 ? 'Excediste el límite por ' + -remaining : remaining + ' de 50 disponibles'}
          </span>
        </label>
        <div className="flex gap-3">
          <button disabled={remaining < 0} className="flex-1 rounded-lg bg-blue-700 px-3 py-2.5 text-white hover:bg-blue-800 disabled:opacity-50">
            {pending ? 'Guardando…' : editing ? 'Guardar cambios' : 'Registrar'}
          </button>
          {editing && <button type="button" onClick={() => start()}>Cancelar</button>}
        </div>
      </fieldset>
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
      <p role="status" className="mt-2 text-sm text-emerald-700">{notice}</p>
    </form>
    <h3 className="mt-6 border-b border-slate-200 pb-2 text-sm font-semibold">Gastos del mes ({rows.length})</h3>
    {!rows.length && <p className="pt-4 text-sm text-slate-500">Sin gastos registrados.</p>}
    <ul className="divide-y divide-slate-100">
      {rows.map(row => <li key={row.id} className="flex items-center justify-between gap-2 py-3">
        <div className="min-w-0 break-words">
          <strong className="font-semibold">{money(row.cents, row.currency)}</strong>
          <p className="text-sm text-slate-600">{row.reason}</p>
        </div>
        <button disabled={busy} aria-label={'Editar ' + row.reason} onClick={() => start(row)}
          className="flex shrink-0 items-center gap-1 rounded-md p-2 text-sm text-blue-700 hover:bg-blue-50">
          <Pencil size={14} /> Editar
        </button>
      </li>)}
    </ul>
  </>;
}

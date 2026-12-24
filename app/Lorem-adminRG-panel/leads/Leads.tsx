'use client';

import { useEffect, useState } from 'react';
import { Pencil } from 'lucide-react';
import { inquiryKey } from '@/lib/browser-demo';
import { useDemoRows } from '@/components/useDemoRows';
import { group, inquiries, results, states, type Tracking } from './data';

const currentMonth = () => new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/Montevideo', year: 'numeric', month: '2-digit',
}).format(new Date());
const tabs = [
  ['Pendiente', 'Pendientes', 'bg-amber-100 text-amber-900'],
  ['En proceso', 'En proceso', 'bg-blue-100 text-blue-800'],
  ['Respondido', 'Respondidos', 'bg-violet-100 text-violet-800'],
  ['Concluido', 'Concluidos', 'bg-emerald-100 text-emerald-800'],
  ['Todos', 'Todos', 'bg-slate-100 text-slate-800'],
];
const field = 'mt-1 block w-full rounded-lg border border-slate-300 bg-white p-2 font-normal';

export default function Leads({ received: initial }: { received: typeof inquiries }) {
  const received = useDemoRows(inquiryKey, initial);
  const [current, setCurrent] = useState(currentMonth);
  const [period, setPeriod] = useState('');
  const month = period || current;
  const monthName = new Intl.DateTimeFormat('es-UY', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(month + '-01'));
  useEffect(() => {
    const refresh = () => setCurrent(currentMonth());
    const timer = window.setInterval(refresh, 30000);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, []);
  return <>
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <h2 className="mr-auto text-xl font-semibold first-letter:uppercase">{monthName}</h2>
      <input type="month" aria-label="Mes de consulta" value={month} max={current}
        className="rounded-xl border border-slate-300 bg-white p-3"
        onChange={event => {
          const value = event.target.value;
          if (/^\d{4}-(0[1-9]|1[0-2])$/.test(value) && value <= current) setPeriod(value === current ? '' : value);
        }}/>
      {period && <button className="text-sm font-semibold text-blue-700" onClick={() => setPeriod('')}>Mes actual</button>}
    </div>
    <MonthlyLeads key={month} month={month} monthName={monthName} received={received}/>
  </>;
}

function MonthlyLeads({ month, monthName, received }: { month: string; monthName: string; received: typeof inquiries }) {
  // GET /leads por mes. PATCH /leads/{id} solo modifica teléfono, estado, vendedor y resultado.
  const storage = `rocha.demo.leads.${month}.v1`;
  const [changes, setChanges] = useState<Record<string, Tracking>>({});
  const [filter, setFilter] = useState('Pendiente');
  const [draft, setDraft] = useState<(Tracking & { id: string }) | null>(null);
  const [warning, setWarning] = useState(false);
  useEffect(() => {
    try { setChanges(JSON.parse(localStorage.getItem(storage) || '{}') ?? {}); }
    catch { setWarning(true); }
  }, [storage]);
  const examples = inquiries.map(item => ({ ...item, name: item.name + ' (demo)' }));
  const rows = [...received, ...examples].filter(item => item.month === month)
    .map(item => ({ ...item, tracking: changes[item.id] ?? item.tracking }));
  const selected = rows.find(row => row.id === draft?.id);
  const matching = (key: string) => rows.filter(row => key === 'Todos' || group(row.tracking) === key);
  const visible = matching(filter);

  function save({ id, phone, state, seller, result }: Tracking & { id: string }) {
    const answered = state === 'Respondido';
    const updated = { phone: phone.trim(), state, seller: answered ? seller.trim() : '', result: answered ? result : '' };
    const next = { ...changes, [id]: updated };
    setChanges(next);
    try {
      localStorage.setItem(storage, JSON.stringify(next));
      setWarning(false);
    } catch { setWarning(true); }
    if (filter !== 'Todos') setFilter(group(updated));
    setDraft(null);
  }

  return (
    <>
      <div className="my-6 flex flex-wrap gap-2" role="group" aria-label="Filtrar por estado">
        {tabs.map(([key, label, color]) => (
          <button key={key} aria-pressed={key === filter} onClick={() => setFilter(key)}
            className={`rounded-xl border px-3 py-2 text-sm font-semibold ${filter === key ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 hover:bg-slate-50'}`}>
            {label} <span className={`ml-1 rounded-full px-2 py-0.5 ${color}`}>{matching(key).length}</span>
          </button>
        ))}
      </div>
      {warning && <p role="alert">Almacenamiento local no disponible. Los cambios pueden perderse al recargar.</p>}
      {!visible.length && <p role="status" className="rounded-xl bg-slate-50 p-8 text-center">
        {rows.length ? 'No hay consultas en este estado.' : `No hay consultas registradas en ${monthName}.`}
      </p>}
      <ul className="grid gap-3 text-sm">
        {visible.map(({ id, date, name, brand, model, version, price, message, tracking }) => {
          const status = group(tracking);
          const color = tabs.find(tab => tab[0] === status)?.[2];
          return (
            <li key={id} className="grid items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.6fr_1fr_auto]">
              <div>
                <h2 className="text-base font-bold">{name}</h2>
                <p>{tracking.phone}</p>
                <p className="mt-1 text-xs text-slate-500">{date}</p>
              </div>
              <div>
                <p className="font-semibold">{brand} {model}</p>
                <p className="text-slate-600">{version}</p>
                <p className="font-semibold text-blue-800">{price ? 'US$ ' + price : 'A consultar'}</p>
              </div>
              <div>
                <p className="mb-1 text-xs font-semibold text-slate-500">Mensaje del cliente</p>
                <p>{message}</p>
              </div>
              <div className="space-y-1 break-words">
                <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${color}`}>{status}</span>
                {tracking.state === 'Respondido' && <>
                  <p>Respondió <b>{tracking.seller}</b></p>
                  <p>Concluido · {tracking.result || 'Sin cierre'}</p>
                </>}
              </div>
              <button aria-label={`Modificar consulta de ${name}`} className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 font-semibold hover:bg-blue-50" onClick={() => setDraft({ id, ...tracking })}>
                <Pencil size={14} aria-hidden /> Modificar
              </button>
            </li>
          );
        })}
      </ul>
      {draft && selected && (
        <dialog ref={el => { if (el && !el.open) el.showModal(); }} onCancel={() => setDraft(null)}
          aria-labelledby="lead-title" className="m-auto w-[min(94vw,480px)] rounded-2xl bg-white p-6 text-slate-900 shadow-xl backdrop:bg-slate-900/50">
          <h2 id="lead-title" className="text-xl font-bold">{selected.name}</h2>
          <p className="mt-1 text-sm">{selected.brand} {selected.model} {selected.version} · {selected.price ? 'US$ ' + selected.price : 'A consultar'}</p>
          <p className="my-4 rounded-lg bg-slate-50 p-3 text-sm">{selected.message}</p>
          <form className="grid gap-4 text-sm font-semibold" onSubmit={event => { event.preventDefault(); save(draft); }}>
            <label>Teléfono
              <input className={field} type="tel" required pattern=".*[0-9].*" value={draft.phone} onChange={e => setDraft({ ...draft, phone: e.target.value })} />
            </label>
            <label>Estado del lead
              <select className={field} value={draft.state} onChange={e => setDraft({ ...draft, state: e.target.value })}>
                {states.map(state => <option key={state}>{state}</option>)}
              </select>
            </label>
            {draft.state === 'Respondido' ? <>
              <label>Vendedor que respondió
                <input className={field} required pattern={'.*\\S.*'} value={draft.seller} onChange={e => setDraft({ ...draft, seller: e.target.value })} />
              </label>
              <label>Concluido
                <select className={field} value={draft.result} onChange={e => setDraft({ ...draft, result: e.target.value })}>
                  <option value="">Sin cierre</option>
                  {results.map(result => <option key={result}>{result}</option>)}
                </select>
              </label>
            </> : selected.tracking.seller && <p className="text-amber-800">Al guardar se quitarán el vendedor y el resultado de cierre.</p>}
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setDraft(null)}>Cancelar</button>
              <button className="rounded-lg bg-blue-700 px-4 py-2 text-white">Guardar cambios</button>
            </div>
          </form>
        </dialog>
      )}
    </>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { readSales, storage, today, type Sale } from './sales';

function minimumDate(sale: Sale) {
  const current = today();
  if (!sale.expectedDelivery || sale.expectedDelivery < current) return current;
  const next = new Date(sale.expectedDelivery);
  next.setUTCDate(next.getUTCDate() + 1);
  return next.toISOString().slice(0, 10);
}

const format = (date: string) => date.split('-').reverse().join('/');

export default function Deliveries() {
  const [sales, setSales] = useState<Sale[] | null>(null);
  const [editing, setEditing] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    function refresh() {
      try { setSales(readSales()); }
      catch { setError('No se pudieron cargar las entregas.'); }
    }
    refresh();
    window.addEventListener('storage', refresh);
    window.addEventListener('pageshow', refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('pageshow', refresh);
    };
  }, []);

  // PATCH /sales/{id}/delivery recibe el estado y la fecha prevista. Entregado limpia la fecha.
  function update(sale: Sale, date?: string) {
    setNotice('');
    setError('');
    if (date && date < minimumDate(sale)) {
      setError('La nueva fecha debe ser posterior a la prevista y no puede estar en el pasado.');
      return;
    }
    if (!date && !window.confirm(`¿Confirmás la entrega de ${sale.brand} ${sale.model} a ${sale.customer}?`)) return;
    try {
      const latest = readSales();
      const entry = latest.find(s => s.id === sale.id);
      if (!entry || entry.delivery !== 'Pendiente' || entry.expectedDelivery !== sale.expectedDelivery) {
        setSales(latest);
        setEditing('');
        setError('La venta cambió en otra pestaña. Revisá la lista actualizada.');
        return;
      }
      const changed: Sale = { ...entry, delivery: date ? 'Pendiente' : 'Entregado', expectedDelivery: date };
      const next = latest.map(row => row.id === sale.id ? changed : row);
      localStorage.setItem(storage, JSON.stringify(next));
      setSales(next);
      setEditing('');
      setNotice(date ? `Entrega de ${entry.customer} reprogramada para el ${format(date)}.` : `Entrega a ${entry.customer} confirmada.`);
    } catch { setError('No se pudo guardar el cambio. Revisá el almacenamiento del navegador.'); }
  }

  const pending = sales?.filter(s => s.delivery === 'Pendiente').sort((a, b) =>
    (a.expectedDelivery || '9999').localeCompare(b.expectedDelivery || '9999'));
  const unknown = sales?.filter(s => !s.delivery).length;
  return (
    <section className="mt-6" aria-labelledby="delivery-title">
      <h2 id="delivery-title" className="text-xl font-medium tracking-tight">Unidades vendidas pendientes de entrega</h2>
      <p className="mb-4 mt-1 text-sm text-slate-600">Marcá los vehículos como entregados o postergá la entrega cuando corresponda.</p>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50 p-5 text-amber-900">
        <div aria-live="polite" aria-atomic="true">
          <p className="font-semibold">Entregas pendientes</p>
          <p className="mt-1 text-4xl font-bold tabular-nums">{pending?.length ?? '…'}</p>
          <p className="mt-1 text-sm text-slate-700">Todos los meses</p>
        </div>
        {pending?.[0]?.expectedDelivery && <div className="sm:text-right">
          <p className="text-sm text-slate-700">{pending[0].expectedDelivery < today() ? 'Entrega vencida más antigua' : 'Próxima entrega'}</p>
          <time className="text-lg font-semibold" dateTime={pending[0].expectedDelivery}>
            {new Intl.DateTimeFormat('es-UY', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(pending[0].expectedDelivery))}
          </time>
        </div>}
      </div>
      {notice && <p role="status" className="mb-3 text-sm text-emerald-800">{notice}</p>}
      {error && <p role="alert" className="mb-3 text-sm text-red-700">{error}</p>}
      {pending?.length === 0 && <p className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">No hay entregas pendientes registradas.</p>}
      <ul className="divide-y divide-slate-200 text-sm">
        {pending?.map(s => (
          <li key={s.id} className="grid items-center gap-3 py-4 sm:grid-cols-2 xl:grid-cols-[1.2fr_1fr_1fr_auto]">
            <div><p className="font-semibold">{s.brand} {s.model} {s.version}</p>
              <p className="text-slate-500">{s.condition} · {s.year}</p>
            </div>
            <div><p>Cliente · <b>{s.customer}</b></p><p className="text-slate-600">Vendedor · {s.seller.name}</p></div>
            <div><p className="text-xs text-slate-500">Fecha prevista</p>
              <p className={s.expectedDelivery && s.expectedDelivery < today() ? 'font-semibold text-red-700' : 'font-medium'}>
                {s.expectedDelivery ? format(s.expectedDelivery) : 'Sin fecha'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button className="rounded-lg bg-emerald-700 px-3 py-2 font-medium text-white hover:bg-emerald-800" onClick={() => update(s)}>Entregado</button>
              <button className="rounded-lg border border-slate-300 px-3 py-2 hover:bg-slate-50" aria-expanded={editing === s.id}
                onClick={() => { setEditing(editing === s.id ? '' : s.id); setError(''); setNotice(''); }}>Postergar entrega</button>
            </div>
            {editing === s.id && <form className="col-span-full flex flex-wrap items-end gap-3 rounded-xl bg-slate-50 p-4" onSubmit={event => {
              event.preventDefault();
              const date = new FormData(event.currentTarget).get('date');
              if (typeof date === 'string' && date) update(s, date);
            }}>
              <label>Nueva fecha de entrega
                <input type="date" name="date" required min={minimumDate(s)} className="mt-1 block rounded-lg border border-slate-300 bg-white p-2"/>
              </label>
              <button className="rounded-lg bg-blue-700 px-3 py-2 text-white">Guardar fecha</button>
              <button type="button" className="p-2" onClick={() => setEditing('')}>Cancelar</button>
            </form>}
          </li>
        ))}
      </ul>
      {!!unknown && <p className="mt-2 text-xs text-slate-500">Ventas sin estado de entrega registrado · {unknown}</p>}
    </section>
  );
}

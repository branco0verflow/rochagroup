'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { customers, money, normalize, samples, storage, today, readSales, type Sale, type Seller } from './sales';
import SaleForm from './SaleForm';
import { cancelSale } from './stockSales';

export default function Customers({ sellers, actor }: { sellers: Seller[]; actor: number }) {
  const [sales, setSales] = useState(samples);
  const [current, setCurrent] = useState(() => today().slice(0, 7));
  const [period, setPeriod] = useState('');
  const month = period || current;
  const monthName = new Intl.DateTimeFormat('es-UY', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(month + '-01'));
  const [query, setQuery] = useState({ customer: '', phone: '', brand: '' });
  const [draft, setDraft] = useState<Partial<Sale> | null>(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    function read() {
      try { setSales(readSales()); }
      catch { setError('No se pudo leer el historial de este navegador.'); }
    }
    read();
    window.addEventListener('storage', read);
    const refresh = () => setCurrent(today().slice(0, 7));
    const timer = window.setInterval(refresh, 30000);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
      window.removeEventListener('storage', read);
    };
  }, []);

  function open(value: Partial<Sale> | null) {
    setDraft(value);
    setError('');
    setNotice('');
    window.scrollTo(0, 0);
  }

  function remove() {
    const saved = sales.find(s => s.id === draft?.id);
    if (!saved || JSON.stringify(saved) !== JSON.stringify(draft)) {
      setError('La venta cambió. Volvé al listado y abrila de nuevo.');
      return;
    }
    try {
      setSales(cancelSale(saved));
      open(null);
      setNotice(saved.reference ? 'Venta cancelada. El vehículo está disponible en Stock.' : 'Venta cancelada.');
    } catch (failure) {
      setError(failure instanceof Error && failure.constructor === Error ? failure.message : 'No se pudo cancelar la venta. Revisá el almacenamiento del navegador.');
    }
  }

  // POST /sales o PATCH /sales/{id} recibe sellerId y stockId o los datos manuales. Ver docs/BACKEND.md.
  function save(sale: Sale) {
    try {
      const previous = readSales();
      const next = draft?.id ? previous.map(item => item.id === sale.id ? { ...item, ...sale } : item) : [sale, ...previous];
      localStorage.setItem(storage, JSON.stringify(next));
      setSales(next);
      open(null);
      setNotice(`Venta de ${sale.brand} ${sale.model} ${draft?.id ? 'actualizada' : 'registrada'} para ${sale.customer} el ${sale.date.split('-').reverse().join('/')}. Vendedor · ${sale.seller.name}.`);
    } catch { setError('No se pudo guardar la venta. Revisá el almacenamiento del navegador y volvé a intentar.'); }
  }

  const scope = sales.filter(s => s.date.startsWith(month + '-'));
  const matches = scope.filter(s =>
    normalize(query.customer).split(' ').every(word => normalize(s.customer).includes(word)) &&
    s.phone.replace(/\D/g, '').includes(query.phone.replace(/\D/g, '')) &&
    normalize(s.brand).includes(normalize(query.brand)));
  const filtered = customers(matches);
  const back = 'text-sm font-semibold text-blue-700';
  return <>
    {draft ? <button className={back} onClick={() => open(null)}>← Volver a Gestión de Ventas</button>
      : <Link href="/Lorem-adminRG-panel" className={back}>← Panel de control</Link>}
    <div className="my-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold">Gestión de Ventas</h1>
        <p className="mt-2 text-sm text-slate-600">Demo · Datos de ejemplo. Las ventas se guardan solo en este navegador.</p>
      </div>
      {!draft && <button className="rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white shadow-sm hover:bg-blue-800" onClick={() => open({})}>+ Crear una venta</button>}
    </div>
    {draft ? <SaleForm sellers={sellers} actor={actor} customer={draft} save={save} remove={remove} cancel={() => open(null)} error={error}/> : <>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {notice && <p role="status" className="mb-5 rounded-xl bg-emerald-50 p-4 text-emerald-900">✓ {notice}</p>}
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <h2 className="mr-auto text-xl font-bold first-letter:uppercase">{monthName}</h2>
        <input aria-label="Mes de venta" type="month" max={current} value={month} onChange={e => {
          const value = e.target.value;
          if (/^\d{4}-(0[1-9]|1[0-2])$/.test(value) && value <= current) {
            setPeriod(value === current ? '' : value);
            setNotice('');
          }
        }} className="rounded-xl border border-slate-300 p-3"/>
        {period && <button className={back} onClick={() => setPeriod('')}>Mes actual</button>}
        <span className="rounded-xl bg-blue-50 px-4 py-3 font-semibold text-blue-800">{filtered.length} {filtered.length === 1 ? 'cliente' : 'clientes'}</span>
        <span className="rounded-xl bg-emerald-50 px-4 py-3 font-semibold text-emerald-800">{matches.length} {matches.length === 1 ? 'venta' : 'ventas'}</span>
      </div>
      <form className="mb-5 flex flex-wrap items-end gap-3 rounded-xl bg-slate-50 p-4" onSubmit={e => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        setQuery({ customer: String(data.get('customer')), phone: String(data.get('phone')), brand: String(data.get('brand')) });
      }}>
        {([['customer', 'Nombre y/o apellido'], ['phone', 'Teléfono'], ['brand', 'Marca']] as const).map(([key, label]) =>
          <label key={key} className="flex-1 basis-44 text-sm font-semibold">{label}
            <input type={key === 'phone' ? 'tel' : 'search'} name={key} defaultValue={query[key]} className="mt-1 block w-full rounded-lg border border-slate-300 bg-white p-2.5 font-normal"/>
          </label>)}
        <button className="rounded-lg bg-blue-700 px-5 py-2.5 font-semibold text-white">Buscar</button>
        <button type="button" className="p-2 text-sm font-semibold text-blue-700" onClick={e => {
          e.currentTarget.form?.querySelectorAll('input').forEach(input => { input.value = ''; });
          setQuery({ customer: '', phone: '', brand: '' });
        }}>Limpiar</button>
      </form>
      {!filtered.length && <p>No hay ventas para este período y los filtros seleccionados.</p>}
      <div className="grid gap-4">
        {filtered.map(group => {
          const client = group[0];
          return <article key={client.id} className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex flex-wrap items-center gap-3 bg-slate-50 p-4">
              <span aria-hidden className="grid size-11 place-items-center rounded-full bg-indigo-100 font-bold text-indigo-800">
                {client.customer.split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase()}
              </span>
              <div className="grow"><h2 className="font-bold">{client.customer}</h2><p className="text-sm text-slate-600">{client.phone}</p></div>
              <button className="rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50"
                onClick={() => open({ customer: client.customer, phone: client.phone })}>+ Nueva venta</button>
            </div>
            {group.map(s => <div key={s.id} className="grid items-center gap-3 border-t border-slate-100 p-4 text-sm sm:grid-cols-[2fr_1fr_1fr_auto]">
              <div><span className={`mr-2 rounded-full px-2 py-1 text-xs font-bold ${s.condition === '0 km' ? 'bg-cyan-50 text-cyan-800' : 'bg-violet-50 text-violet-800'}`}>{s.condition}</span>
                <b>{s.brand} {s.model} {s.version}</b> · {s.year}
                {s.reference && <p className="mt-1 text-slate-600">{s.reference}</p>}
              </div>
              <div><p>{s.seller.name}</p><p className="text-slate-600">{s.date.split('-').reverse().join('/')}</p></div>
              <div className="sm:text-right"><b className="text-emerald-800">{s.price ? money(s.price) : 'Sin precio registrado'}</b>
                {s.discount && <p>Descuento · {money(s.discount)}</p>}
                {s.discountReason && <p className="break-words text-xs text-slate-600">Motivo del descuento · {s.discountReason}</p>}
                {s.expenses && <p>Gastos · {money(s.expenses)}</p>}
                {s.expensesReason && <p className="break-words text-xs text-slate-600">Motivo de gastos · {s.expensesReason}</p>}
              </div>
              <button className="rounded-lg border border-slate-300 p-2 font-semibold text-blue-700" onClick={() => open(s)}>Editar venta</button>
            </div>)}
          </article>;
        })}
      </div>
    </>}
  </>;
}

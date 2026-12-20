'use client';

import { useEffect, useState } from 'react';
import { Printer } from 'lucide-react';
import MonthlyReport from './MonthlyReport';
import styles from './report.module.css';
import { Calculator, Car, ChartColumn, ChevronLeft, ChevronRight, CircleDollarSign, Wallet } from 'lucide-react';
import { today, type Sale } from '../clientes/sales';
import { readReportSales, saveReportSales } from './demo';
import { amounts, currency, inventory, label, offset, profit, report, type Amounts } from './report';

const card = 'min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm';
const button = 'rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold hover:bg-slate-50 disabled:opacity-40';
const vehicle = (sale: Sale) => [sale.brand, sale.model, sale.version].filter(Boolean).join(' ');
const missing = (sale: Amounts) => !sale.price && !sale.cost ? 'Faltan precio y costo' : !sale.price ? 'Falta el precio de venta' : 'Falta el costo';
const amountKeys = Object.keys(amounts) as (keyof Amounts)[];

export default function Statistics() {
  const [current, setCurrent] = useState(() => today().slice(0, 7));
  const [period, setPeriod] = useState('');
  const month = period || current;
  const [data, setData] = useState<{sales: Sale[]; stock: ReturnType<typeof inventory>}>();
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [draft, setDraft] = useState<Sale | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    function refresh() {
      try {
        const sales = readReportSales();
        setData({ sales, stock: inventory(sales) });
        setCurrent(today().slice(0, 7));
        setError('');
      } catch { setError('No se pudieron leer los datos de ventas o stock de este navegador.'); }
    }
    refresh();
    window.addEventListener('storage', refresh);
    window.addEventListener('focus', refresh);
    const timer = window.setInterval(() => setCurrent(today().slice(0, 7)), 30000);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('focus', refresh);
      window.clearInterval(timer);
    };
  }, []);

  function selectMonth(value: string) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(value) || value > current) return;
    setPeriod(value === current ? '' : value);
    setPending(false);
    setNotice('');
    setDraft(null);
  }

  // PATCH /sales/{id}/amounts. Actualizar solo los importes y conservar los datos comerciales y de entrega.
  function save(original: Sale, values: Amounts) {
    const sales = readReportSales();
    const index = sales.findIndex(s => s.id === original.id);
    if (index < 0 || amountKeys.some(key => sales[index][key] !== original[key])) {
      setData({ sales, stock: inventory(sales) });
      setDraft(null);
      setNotice('La venta cambió en otra pestaña. Revisá los datos actualizados antes de editar.');
      return;
    }
    sales[index] = { ...sales[index], ...values };
    const stock = inventory(sales);
    saveReportSales(sales, sales[index]);
    setData({ sales, stock });
    setDraft(null);
    const result = profit(values);
    setNotice(`${vehicle(original)} · Importes guardados. ${result === null ? missing(values) : 'Rentabilidad de la venta: ' + currency(result)}`);
    if (report(sales, month).incomplete === 0) setPending(false);
  }

  if (!data) return <p className="mt-8" role="status">{error || 'Cargando estadísticas…'}</p>;
  const { stock } = data;
  const summary = report(data.sales, month);
  const { rows, bars, difference, sellers, incomplete, missingPrice, revenue, discounts, gain } = summary;
  const peak = Math.max(1, ...bars.map(b => b.count));
  const visible = pending ? rows.filter(s => profit(s) === null) : rows;
  const priced = rows.length - missingPrice;
  const complete = rows.length - incomplete;
  const metrics = [
    { icon: ChartColumn, title: 'Vehículos vendidos', value: rows.length, tone: 'bg-blue-50 text-blue-800',
      detail: `${difference > 0 ? '+' : ''}${difference} frente a ${label(bars[4].key)}` },
    { icon: CircleDollarSign, title: missingPrice ? 'Ingresos brutos parciales' : 'Ingresos brutos',
      value: priced || !rows.length ? currency(revenue) : '—', tone: 'bg-indigo-50 text-indigo-800',
      detail: priced ? `${currency(revenue - discounts)} tras descuentos · ${priced} de ${rows.length} con precio` : rows.length ? 'Sin precios registrados' : 'Sin ventas' },
    { icon: Wallet, title: incomplete ? 'Rentabilidad parcial' : 'Rentabilidad', value: complete || !rows.length ? currency(gain) : '—',
      tone: gain < 0 ? 'bg-red-50 text-red-800' : 'bg-emerald-50 text-emerald-800',
      detail: `${complete} de ${rows.length} ventas con precio y costo` },
    { icon: Car, title: 'Stock disponible hoy', value: stock.fresh + stock.used, tone: 'bg-cyan-50 text-cyan-800',
      detail: `${stock.fresh} de 0 km · ${stock.used} usados · ${stock.upcoming} por ingresar` },
  ];
  return <>
    <MonthlyReport month={month} summary={summary}/>
    <div className={styles.screen}>
    <div className="my-6 flex flex-wrap items-center justify-between gap-4">
      <div><h1 className="text-3xl font-semibold tracking-tight">Estadísticas y Ventas</h1>
        <p className="mt-1 text-sm text-slate-600">Demo · Octubre y noviembre de 2026 incluyen ejemplos si no hay ventas registradas.</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {period && <button className={button} onClick={() => selectMonth(current)}>Mes actual</button>}
        <button aria-label="Mes anterior" className={button} onClick={() => selectMonth(offset(month, -1))}><ChevronLeft size={18}/></button>
        <input type="month" aria-label="Mes del informe" className="rounded-lg border border-slate-300 bg-white p-2 text-sm" max={current} value={month} onChange={e => selectMonth(e.target.value)}/>
        <button aria-label="Mes siguiente" className={button} disabled={month === current} onClick={() => selectMonth(offset(month, 1))}><ChevronRight size={18}/></button>
        <button className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700" onClick={() => {
          if (!draft || window.confirm('El reporte incluye los importes guardados de todo el mes. ¿Querés imprimir sin guardar los cambios del formulario?')) window.print();
        }}><Printer size={17} aria-hidden/> Imprimir reporte</button>
      </div>
    </div>
    {error && <p role="alert" className="mb-4 text-red-700">{error}</p>}
    <h2 className="mb-3 text-lg font-semibold first-letter:uppercase">{label(month)}</h2>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {metrics.map(({ icon: Icon, title, value, tone, detail }) => <article key={title} className={card}>
        <div className="flex items-center gap-2 text-sm font-semibold"><Icon aria-hidden size={32} className={`shrink-0 rounded-lg p-1.5 ${tone}`}/>{title}</div>
        <p className={`my-3 text-2xl font-bold tracking-tight ${title.startsWith('Rentabilidad') && gain < 0 ? 'text-red-700' : ''}`}>{value}</p>
        <p className="text-sm text-slate-600">{detail}</p>
      </article>)}
    </div>
    <div className="mt-5 grid gap-5 lg:grid-cols-[1.6fr_1fr]">
      <section className={card}>
        <h2 className="text-lg font-semibold">Ventas de los últimos 6 meses</h2>
        <p className="text-sm text-slate-500">Seleccioná una barra para consultar ese mes.</p>
        <div className="mt-5 grid grid-cols-6 gap-1 sm:gap-4">
          {bars.map(({ key, count }) => <button key={key} className="group rounded-lg pb-1 hover:bg-blue-50" aria-label={`${label(key)}, ${count} ventas`} aria-pressed={key === month} onClick={() => selectMonth(key)}>
            <span className="flex h-40 flex-col items-center justify-end border-b border-slate-200">
              <b className="mb-1 text-sm">{count}</b>
              <span className={`w-3/5 max-w-14 rounded-t-md transition-all group-hover:bg-blue-500 ${key === month ? 'bg-blue-600' : 'bg-blue-300'}`}
                style={{ height: count ? `${count / peak * 80}%` : 2 }}/>
            </span>
            <span className="mt-2 block text-xs font-medium capitalize text-slate-600">{label(key, true)}</span>
          </button>)}
        </div>
      </section>
      <section className={card}>
        <h2 className="text-lg font-semibold">Ventas por vendedor</h2>
        <p className="text-sm text-slate-500">Participación en las ventas del mes</p>
        {!rows.length && <p className="mt-8 text-slate-500">Sin ventas registradas.</p>}
        {sellers.map(({ name, count }, i) => <div key={i} className="mt-5">
          <div className="mb-2 flex justify-between gap-2 text-sm"><b>{name}</b><span>{count} · {Math.round(count / rows.length * 100)} %</span></div>
          <div className="h-2 rounded-full bg-slate-100"><div className={`h-full rounded-full ${['bg-indigo-500', 'bg-teal-500', 'bg-amber-500'][i % 3]}`} style={{ width: `${count / rows.length * 100}%` }}/></div>
        </div>)}
      </section>
    </div>
    <section className="mt-8">
      <h2 className="text-xl font-semibold">Administración de ventas</h2>
      <p className="mt-1 text-sm text-slate-600">Rentabilidad = precio de venta − gastos − descuentos − precio de costo. Los gastos y descuentos vacíos se toman como cero.</p>
      {incomplete > 0 && <div className="my-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-950">
        <div><b>{incomplete === 1 ? 'Queda 1 venta por completar' : `Quedan ${incomplete} ventas por completar`}</b>
          <p>Sin costo · {rows.filter(s => !s.cost).length} &nbsp; Sin precio de venta · {missingPrice}</p></div>
        <button className={button} aria-pressed={pending} onClick={() => { setPending(!pending); setDraft(null); }}>{pending ? 'Ver todas' : 'Ver pendientes'}</button>
      </div>}
      {notice && <p role="status" className="my-3 rounded-lg bg-blue-50 p-3 text-sm text-blue-900">{notice}</p>}
      {!rows.length && <p className="mt-5 rounded-xl bg-slate-50 p-6 text-center">No hay ventas registradas en {label(month)}.</p>}
      <div className="mt-4 grid gap-3">
        {visible.map(sale => {
          const result = profit(sale);
          return <article key={sale.id} className="rounded-xl border border-slate-200 p-4 text-sm">
            <div className="grid items-center gap-4 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_auto]">
              <div><h3 className="font-bold">{vehicle(sale)}</h3><p className="text-slate-600">{sale.condition} · {sale.date.split('-').reverse().join('/')}</p></div>
              <div><p className="text-xs text-slate-500">Vendedor</p>{sale.seller.name}</div>
              <div><p className="text-xs text-slate-500">Precio de venta</p>{sale.price ? currency(Number(sale.price) * 100) : 'Sin registrar'}</div>
              <div><p className="text-xs text-slate-500">Rentabilidad</p>
                <b className={result === null ? 'text-amber-800' : result < 0 ? 'text-red-700' : 'text-emerald-800'}>{result === null ? missing(sale) : currency(result)}</b>
              </div>
              <button className="flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 font-semibold text-white hover:bg-blue-800" aria-expanded={draft?.id === sale.id}
                onClick={() => { setNotice(''); setDraft(draft?.id === sale.id ? null : sale); }}>
                <Calculator size={16} aria-hidden/>{draft?.id === sale.id ? 'Cerrar' : 'Calcular rentabilidad'}
              </button>
            </div>
            {draft?.id === sale.id && <Calculation sale={draft} cancel={() => setDraft(null)} save={save}/>}
          </article>;
        })}
      </div>
    </section>
    </div>
  </>;
}

function Calculation({ sale, cancel, save }: { sale: Sale; cancel: () => void; save: (sale: Sale, values: Amounts) => void }) {
  const [values, setValues] = useState<Amounts>({ price: sale.price, discount: sale.discount, expenses: sale.expenses, cost: sale.cost });
  const [error, setError] = useState(false);
  const result = profit(values);
  return <form className="mt-4 rounded-xl bg-slate-50 p-4" onSubmit={e => {
    e.preventDefault();
    try { save(sale, values); } catch { setError(true); }
  }}>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {amountKeys.map(key => <label key={key} className="font-semibold">{amounts[key]} (U$S)
        <input className="mt-1 block w-full rounded-lg border border-slate-300 bg-white p-2 font-normal invalid:border-red-500" type="number" min="0" step="0.01" name={key}
          value={values[key] ?? ''} placeholder={key === 'cost' || key === 'price' ? 'Sin registrar' : '0,00'}
          onChange={e => setValues({ ...values, [key]: e.target.value })}/>
      </label>)}
    </div>
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <p aria-live="polite" className="mr-auto font-semibold">{result === null ? missing(values) : `Rentabilidad · ${currency(result)}`}</p>
      <button className={button} type="button" onClick={cancel}>Cancelar</button>
      <button className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white">Guardar cambios</button>
    </div>
    {error && <p role="alert" className="mt-2 text-red-700">No se pudieron guardar los importes en este navegador.</p>}
  </form>;
}

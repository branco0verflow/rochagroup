'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Car, Pencil, Plus, Printer, X } from 'lucide-react';
import { columns, days, incoming, locations, readVehicles, transmissions, type Kind, type Vehicle } from './vehicles';
import s from './stock.module.css';
import { listBrands } from './brands';
import { readSales, type Sale } from '../clientes/sales';
import { matchesUnit } from '../clientes/stockSales';

const entry = 'Fecha ingreso';
const number = new Intl.NumberFormat('es-UY');
const choices: Record<string, string[]> = {
  Trans: transmissions,
  Estado: ['Disponible', incoming],
  Ubicación: locations,
  Combustible: ['Sin especificar', 'Nafta', 'Híbrido', 'Diésel', 'Eléctrico'],
  Tipo: ['Eléctrico', 'Híbrido', 'Nafta', 'Diésel'],
};

function display(key: string, value: string) {
  if (key === 'Trans' && !value) return '—';
  if (key === entry) return value.split('-').reverse().join('/');
  if (key === 'Precio') return 'US$ ' + number.format(Number(value));
  if (key === 'Km') return number.format(Number(value));
  if (key === 'Autonomía') return number.format(Number(value)) + ' km';
  if (key === 'Detalle') return value ? <span className={s.detail}>{value}</span> : '—';
  if (key === 'Estado') return <span className={value === incoming ? s.pending : s.ready}>{value}</span>;
  return value;
}

export default function Sheet({ kind, today, initial, title }: { kind: Kind | 'prices'; today: string; initial: Vehicle[]; title?: string }) {
  const pricing = kind === 'prices';
  title ??= pricing ? 'Precios 0 km' : kind === 'new' ? 'Stock 0 km' : 'Stock de usados';
  const storage = 'rocha.demo.stock.v1.' + kind;
  const [rows, setRows] = useState(initial);
  const [sales, setSales] = useState<Sale[]>([]);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Vehicle | null>(null);
  const [availableBrands, setAvailableBrands] = useState<string[]>([]);
  function openForm(row: Vehicle) {
    try {
      setAvailableBrands(listBrands(today, row.fields.Marca));
    } catch {
      setWarning(true);
      setAvailableBrands([...new Set(rows.map(item => item.fields.Marca))]);
    }
    setDraft(row);
  }
  const [warning, setWarning] = useState(false);
  const [brand, setBrand] = useState('');
  const [motor, setMotor] = useState('');
  const canFilterBrand = kind === 'new' || pricing;
  const brands = canFilterBrand
    ? Array.from(new Set(rows.map(row => row.fields.Marca.toUpperCase()))).sort((a, b) => a.localeCompare(b, 'es'))
    : [];
  const filtered = canFilterBrand && Boolean(brand || (pricing && motor));
  const visible = filtered ? rows.filter(({ fields }) =>
    (!brand || fields.Marca.toUpperCase() === brand) && (!pricing || !motor || fields.Tipo === motor)
  ) : rows;
  const keys = columns[kind];
  const inputs = kind === 'used' ? [...keys, entry] : keys;

  useEffect(() => {
    function refresh() {
      try {
        setRows(readVehicles(storage, initial));
        if (!pricing) setSales(readSales());
      } catch { setWarning(true); }
    }
    refresh();
    window.addEventListener('storage', refresh);
    return () => window.removeEventListener('storage', refresh);
  }, [storage, initial, pricing]);

  function status(row: Vehicle) {
    if (kind !== 'prices' && sales.some(sale => matchesUnit(sale, kind, row))) {
      return <span className={s.pending}>Vendido</span>;
    }
    return display('Estado', row.fields.Estado || 'Disponible');
  }

  // Con la API, enviar solo el registro afectado a /stock o /prices y conservar el ID devuelto.
  function update(next: Vehicle[]) {
    if (brand && !next.some(row => row.fields.Marca.toUpperCase() === brand)) setBrand('');
    setRows(next);
    try {
      localStorage.setItem(storage, JSON.stringify(next));
      setWarning(false);
    } catch { setWarning(true); }
    setDraft(null);
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    const form = new FormData(event.currentTarget);
    const fields = Object.fromEntries(inputs.map(key => [key, String(form.get(key)).trim()]));
    if (draft.id) {
      update(rows.map(row => row.id === draft.id ? { ...row, fields } : row));
    } else {
      update([{ id: Math.max(0, ...rows.map(row => row.id)) + 1, uid: crypto.getRandomValues(new Uint32Array(4)).join('-'), fields }, ...rows]);
    }
  }

  function printSheet() {
    document.body.dataset.stockPrint = kind;
    try { window.print(); }
    finally { delete document.body.dataset.stockPrint; }
  }

  return (
    <section aria-label={title} className={s.sheet} data-kind={kind}>
      <div className={s.bar}>
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <Car size={22} aria-hidden className={kind === 'used' ? 'text-teal-700' : 'text-blue-700'} />
          {title} <span aria-live="polite" className="rounded-full bg-slate-100 px-3 py-1 text-sm">
            {filtered ? `${visible.length} de ${rows.length}` : rows.length}
          </span>
        </h2>
        <div className={s.actions}>
          <button className={s.primary} onClick={() => openForm({ id: 0, fields: { [entry]: today } })}><Plus size={16}/> Nuevo</button>
          <button aria-pressed={editing} onClick={() => setEditing(!editing)}><Pencil size={15}/> {editing ? 'Finalizar edición' : 'Editar'}</button>
          <button onClick={printSheet}><Printer size={16}/> Imprimir planilla</button>
        </div>
      </div>
      {warning && <p role="alert" className="p-3 text-amber-800">El almacenamiento local no está disponible. Los cambios pueden perderse al recargar.</p>}
      {canFilterBrand && (
        <div className={s.filters} role="group" aria-label={`Filtrar ${title}`}>
          <label>Marca
            <select value={brand} onChange={event => setBrand(event.target.value)}>
              <option value="">Todas las marcas</option>
              {brands.map(name => <option key={name}>{name}</option>)}
            </select>
          </label>
          {pricing && <label>Tipo
            <select value={motor} onChange={event => setMotor(event.target.value)}>
              <option value="">Todos los tipos</option>
              {choices.Tipo.map(type => <option key={type}>{type}</option>)}
            </select>
          </label>}
          {filtered && <button type="button" onClick={() => { setBrand(''); setMotor(''); }}>
            <X size={14} aria-hidden /> Limpiar filtros
          </button>}
        </div>
      )}
      <div className={s.scroll} tabIndex={0} role="region" aria-label={title}>
        <table aria-label={title}>
          <thead><tr>
            {editing && <th className={s.modify}>Acción</th>}
            {!pricing && <th>N°</th>}{keys.map(key => <th key={key}>{key}</th>)}{kind === 'used' && <th>Estado</th>}{!pricing && <th>Días</th>}
          </tr></thead>
          <tbody>{visible.map(row => (
            <tr key={row.id}>
              {editing && <td className={s.modify}><button onClick={() => openForm(row)}>Modificar</button></td>}
              {!pricing && <td>{row.id}</td>}
              {keys.map(key => <td key={key}>{key === 'Estado' ? status(row) : display(key, row.fields[key])}</td>)}
              {kind === 'used' && <td>{status(row)}</td>}
              {!pricing && <td>{row.fields.Estado === incoming ? '—' : days(today, row.fields[entry])}</td>}
            </tr>
          ))}</tbody>
        </table>
        {!visible.length && <p className="p-6 text-center">
          {filtered ? 'No hay vehículos que coincidan con los filtros seleccionados.' : 'Sin unidades registradas.'}
        </p>}
      </div>
      {draft && (
        <dialog className={s.modal} aria-labelledby={kind + '-title'} ref={el => { if (el && !el.open) el.showModal(); }} onCancel={() => setDraft(null)}>
          <div className="mb-5 flex items-center justify-between gap-3">
            <h3 id={kind + '-title'} className="text-lg font-bold">{draft.id ? 'Modificar unidad' : 'Nueva unidad'} · {title}</h3>
            <button aria-label="Cerrar" onClick={() => setDraft(null)}><X size={18}/></button>
          </div>
          <form onSubmit={save}>
            <div className="grid gap-4 sm:grid-cols-2">
              {inputs.map(key => {
                const numeric = ['Año', 'Km', 'Precio', 'Autonomía'].includes(key);
                return <label key={key} className={key === 'Detalle' ? 'sm:col-span-2' : undefined}>
                  {key === 'Precio' ? 'Precio (US$)' : key === 'Autonomía' ? 'Autonomía (km)' : key}
                  {key === 'Detalle' ? (
                    <textarea name={key} rows={2} placeholder="Bono U$S 500 todo Diciembre" defaultValue={draft.fields[key]} />
                  ) : key === 'Marca' ? (
                    <select name={key} required defaultValue={draft.fields.Marca || ''}>
                      <option value="" disabled>Seleccionar marca</option>
                      {availableBrands.map(name => <option key={name}>{name}</option>)}
                    </select>
                  ) : choices[key] ? (
                    <select name={key} defaultValue={draft.fields[key]} required={key === 'Trans'}>
                      {key === 'Trans' && <option value="" disabled>Seleccionar transmisión</option>}
                      {choices[key].map(option => (
                        <option key={option}>{option}</option>
                      ))}
                      {key === 'Ubicación' && draft.fields[key] && !locations.includes(draft.fields[key]) && (
                        <option>{draft.fields[key]}</option>
                      )}
                    </select>
                  ) : (
                    <input required name={key} defaultValue={draft.fields[key]}
                      type={key === entry ? 'date' : numeric ? 'number' : 'text'}
                      pattern={numeric || key === entry ? undefined : '.*\\S.*'}
                      min={key === 'Año' ? 1886 : numeric ? 0 : undefined}
                      max={key === 'Año' ? Number(today.slice(0, 4)) + 1 : key === entry && kind === 'used' ? today : undefined}
                      step={key === 'Precio' ? '0.01' : undefined}/>
                  )}
                </label>;
              })}
            </div>
            <div className={s.actions + ' mt-6'}>
              {!!draft.id && <button type="button" className="mr-auto text-red-700" onClick={() => {
                const vehicle = [draft.fields.Marca, draft.fields.Modelo, draft.fields['Versión']].join(' ');
                if (window.confirm(pricing ? `¿Eliminar el precio de ${vehicle}?` : `¿Eliminar la unidad N° ${draft.id}, ${vehicle}?${kind === 'used' ? ' Se quitará de Stock y Lista de Precios.' : ''}`))
                  update(rows.filter(row => row.id !== draft.id));
              }}>Eliminar</button>}
              <button type="button" onClick={() => setDraft(null)}>Cancelar</button>
              <button className={s.primary} type="submit">Guardar</button>
            </div>
          </form>
        </dialog>
      )}
    </section>
  );
}

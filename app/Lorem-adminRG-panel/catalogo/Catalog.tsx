'use client';

import { useEffect, useState } from 'react';
import { days, demoRows, prices, readVehicles, type Vehicle } from '../stock/vehicles';

type Kind = 'prices' | 'used';
import type { Post } from './equipment';
import { coverFile, loadGallery, removeGallery } from './gallery';
import VehicleEditor from './VehicleEditor';
const storage = 'rocha.demo.catalogo.v1';
const number = new Intl.NumberFormat('es-UY');
const control = 'rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold hover:bg-slate-50';
const primary = 'rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800';
const field = 'mt-1 block w-full rounded-lg border border-slate-300 bg-white p-3 font-normal';
const normalize = (text: string) => text.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function vehicleName({ fields: f }: Vehicle) {
  return [f.Marca, f.Modelo, f['Versión']].join(' ');
}

const examples = new Set(['prices-1', 'prices-3', 'prices-6', 'used-1', 'used-3', 'used-5']);

export default function Catalog({ today }: { today: string }) {
  const [kind, setKind] = useState<Kind>('prices');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  useEffect(() => {
    if (editing) window.scrollTo(0, 0);
  }, [editing]);
  const [vehicles, setVehicles] = useState<Record<Kind, Vehicle[]>>({ prices: [], used: [] });
  const [posts, setPosts] = useState<Record<string, Post | null>>({});
  const [warning, setWarning] = useState(false);
  const used = kind === 'used';
  useEffect(() => {
    function load() {
      try {
        setVehicles({
          prices: readVehicles('rocha.demo.stock.v1.prices', prices),
          used: readVehicles('rocha.demo.stock.v1.used', demoRows('used', today)),
        });
        setPosts(JSON.parse(localStorage.getItem(storage) || '{}') ?? {});
      } catch { setWarning(true); }
    }
    load();
    window.addEventListener('storage', load);
    return () => window.removeEventListener('storage', load);
  }, [today]);

  // /publications vincula priceId o stockId. Eliminar una publicación conserva el vehículo de origen.
  function change(key: string, post: Post | null) {
    const next = { ...posts, [key]: post };
    try {
      localStorage.setItem(storage, JSON.stringify(next));
      setPosts(next);
      const old = posts[key]?.gallery;
      if (old && old !== post?.gallery) void removeGallery(old).catch(() => setWarning(true));
      setWarning(false);
      return true;
    } catch { setWarning(true); return false; }
  }

  const brands = Array.from(new Set(vehicles.prices.map(row => row.fields.Marca))).sort();
  const term = normalize(query);
  const visible = used ? vehicles.used : vehicles.prices.filter(row => term && normalize(row.fields.Marca).includes(term));
  const listings = visible.map(row => {
    const key = kind + '-' + (row.uid ?? row.id);
    const post = key in posts ? posts[key] : examples.has(key) ? {
      title: vehicleName(row),
      description: row.fields.Detalle || 'Coordiná una visita con nuestro equipo de ventas.',
      paused: false,
    } : null;
    return { key, row, post };
  });
  const current = listings.find(item => item.key === editing);
  function close() {
    setEditing(null);
    requestAnimationFrame(() => document.getElementById('edit-' + editing)?.focus());
  }
  if (current) {
    const { key, row, post } = current;
    return <>
      {warning && <p role="alert">No se pudo guardar en este navegador.</p>}
      <VehicleEditor used={used} row={row} post={post} change={value => change(key, value)} close={close}/>
    </>;
  }
  return <>
    <div role="group" aria-label="Vehículos" className="my-6 flex gap-2">
      {(['prices', 'used'] as const).map(key => (
        <button key={key} aria-pressed={kind === key} onClick={() => setKind(key)} className={kind === key ? primary : control}>
          {key === 'prices' ? '0 km' : 'Usados'} · {vehicles[key].length}
        </button>
      ))}
    </div>
    {!used && <div className="mb-5 rounded-xl bg-slate-50 p-4">
      <label className="block max-w-md text-sm font-semibold">Marca del vehículo
        <input type="search" className={field} list="brands" placeholder="Ingresá una marca, por ejemplo Toyota" value={query} onChange={e => setQuery(e.target.value)}/>
      </label>
      <datalist id="brands">{brands.map(brand => <option key={brand} value={brand}/>)}</datalist>
    </div>}
    {warning && <p role="alert">No se pudo acceder al almacenamiento local. Revisá los datos antes de recargar.</p>}
    <p role="status" className="mb-3 text-sm text-slate-600">
      {!used && !term ? 'Escribí o seleccioná una marca para ver sus vehículos.' : visible.length ? `Resultados · ${visible.length}` : 'No se encontraron vehículos.'}
    </p>
    <div className="grid gap-4">
      {listings.map(({ key, row, post }) =>
        <Listing key={key} editId={key} edit={() => setEditing(key)} row={row} used={used} today={today} post={post} change={value => change(key, value)}/>
      )}
    </div>
  </>;
}

function Cover({ gallery, cover, name }: { gallery: string; cover: Post['cover']; name: string }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    let active = true;
    let src = '';
    loadGallery(gallery).then(colors => {
      const file = coverFile(colors, cover);
      if (file && active) {
        src = URL.createObjectURL(file);
        setUrl(src);
      }
    }).catch(() => { if (active) setUrl(''); });
    return () => { active = false; if (src) URL.revokeObjectURL(src); };
  }, [gallery, cover]);
  return url ? <img className="mb-3 aspect-video w-48 rounded-lg object-cover" alt={`Portada de ${name}`} src={url}/> : null;
}

function Listing({ row, used, today, post, change, edit, editId }: {
  edit: () => void; editId: string;
  row: Vehicle; used: boolean; today: string; post: Post | null; change: (value: Post | null) => boolean;
}) {
  const f = row.fields;
  const name = vehicleName(row);
  const details = used ? [
    ['N°', row.id], ['Color', f.Color], ['Matrícula', f.Matrícula], ['Año', f.Año],
    ['Km', number.format(Number(f.Km))], ['Combustible', f.Combustible], ['Ubicación', f.Ubicación], ['Días', days(today, f['Fecha ingreso'])],
  ] : [['Autonomía', f.Autonomía + ' km'], ['Tipo', f.Tipo], ['Detalle', f.Detalle || '—']];
  return (
    <article className="min-w-0 rounded-2xl border border-slate-200 p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">{name}</h2>
          <p className="font-bold text-blue-700">US$ {number.format(Number(f.Precio))}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${!post ? 'bg-slate-100 text-slate-600' : post.paused ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-800'}`}>
          {!post ? 'Sin publicar' : post.paused ? 'Suspendida' : 'Publicada'}
        </span>
      </div>
      <dl className="my-4 flex flex-wrap gap-x-8 gap-y-2 text-sm">
        {details.map(([label, value]) => <div key={label} className="min-w-0">
          <dt className="text-xs text-slate-600">{label}</dt><dd className="break-words font-medium">{value}</dd>
        </div>)}
      </dl>
      {post && <div className="mb-4 break-words rounded-lg bg-slate-50 p-3 text-sm">
        {post.gallery && <Cover key={post.gallery} gallery={post.gallery} cover={post.cover} name={name}/>}
        <h3 className="font-semibold">{post.title}</h3>
        <p className="whitespace-pre-wrap text-slate-600">{post.description}</p>
        {post.colors && <div className="mt-3 flex flex-wrap gap-3">{post.colors.map((color, i) =>
          <span className="flex items-center gap-2" key={i}>
            <span className="size-5 rounded-full border border-slate-300" style={{ backgroundColor: color.hex }}/>
            {color.name} ({color.count})
          </span>
        )}</div>}
        {post.specs && <details className="mt-3">
          <summary className="cursor-pointer font-semibold text-blue-700">Ficha técnica y equipamiento</summary>
          {Object.entries(post.specs).map(([key, value]) => <p key={key}><b>{key}</b> · {value || '—'}</p>)}
          {Object.entries(post.features ?? {}).map(([key, values]) => <p key={key}><b>{key}</b> · {values.join(', ') || '—'}</p>)}
        </details>}
      </div>}
      <div className="flex flex-wrap gap-2">
        <button id={'edit-' + editId} className={primary} onClick={edit}>{post ? 'Editar publicación' : 'Crear publicación'}</button>
        {post && <>
          <button className={control} onClick={() => change({ ...post, paused: !post.paused })}>{post.paused ? 'Reactivar' : 'Suspender'}</button>
          <button className={control + ' text-red-700'} onClick={() => {
            if (window.confirm(`¿Eliminar la publicación de ${name}? El vehículo se conservará en la lista de precios.`)) change(null);
          }}>Eliminar</button>
        </>}
      </div>
    </article>
  );
}


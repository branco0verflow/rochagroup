'use client';

import { useEffect, useState, type FormEvent } from 'react';
import type { Vehicle } from '../stock/vehicles';
import { equipment, groups, options, type Paint, type Post } from './equipment';
import { loadGallery, removeGallery, saveGallery, validatePhoto } from './gallery';

const field = 'mt-1 block w-full min-w-0 rounded-lg border border-slate-300 bg-white p-2.5 font-normal';
const button = 'rounded-lg border border-slate-300 bg-white px-3 py-2 font-semibold text-blue-800 hover:bg-blue-50';
const blank = (): Paint => ({ name: '', hex: '#ffffff', photos: [], coverIndex: 0 });

function Preview({ file }: { file: File }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    const src = URL.createObjectURL(file);
    setUrl(src);
    return () => URL.revokeObjectURL(src);
  }, [file]);
  return url && <img src={url} alt={file.name} className="aspect-video w-full rounded-lg object-cover"/>;
}

function Checklist({ group, initial }: { group: keyof typeof equipment; initial: string[] }) {
  const [items, setItems] = useState(() => Array.from(new Set([...equipment[group], ...initial])));
  const [selected, setSelected] = useState(initial);
  const [text, setText] = useState('');
  function add() {
    const value = text.trim();
    if (!value) return;
    const existing = items.find(item => item.toLowerCase() === value.toLowerCase());
    if (!existing) setItems([...items, value]);
    setSelected(Array.from(new Set([...selected, existing ?? value])));
    setText('');
  }
  return <details className="rounded-xl border border-slate-200 p-4">
    <summary className="cursor-pointer font-semibold">{group} · {selected.length} seleccionados</summary>
    <div className="my-4 grid gap-3 sm:grid-cols-2">
      {items.map(item => <label key={item} className="flex items-start gap-2 break-words font-normal">
        <input className="mt-0.5 size-4 shrink-0 accent-blue-700" type="checkbox" name={group} value={item}
          checked={selected.includes(item)} onChange={e => setSelected(e.target.checked ? [...selected, item] : selected.filter(x => x !== item))}/>
        {item}
      </label>)}
    </div>
    <div className="flex items-end gap-2">
      <label className="min-w-0 flex-1">Agregar personalizado
        <input className={field} value={text} placeholder={`Nuevo elemento de ${group}`} onChange={e => setText(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }}/>
      </label>
      <button className={button} type="button" onClick={add}>Agregar</button>
    </div>
  </details>;
}

export default function VehicleEditor({ used, row, post, change, close }: {
  used: boolean;
  row: Vehicle; post: Post | null; change: (value: Post) => boolean; close: () => void;
}) {
  const f = row.fields;
  const limit = used ? 20 : 12;
  const stockFields = used ? ['Marca', 'Modelo', 'Versión', 'Año', 'Km', 'Color', 'Combustible', 'Precio'] : ['Marca', 'Modelo', 'Versión', 'Precio'];
  const selects = Object.entries(options).filter(([key]) => !used || key !== 'Combustible');
  const numbers = used ? ['Cilindrada (cc)'] : ['Cilindrada (cc)', 'Potencia (hp)'];
  const switches = used ? ['Garantía', 'Financiación', 'Único dueño'] : ['Garantía', 'Financiación'];
  const specs = post?.specs ?? {};
  const [description, setDescription] = useState((post?.description ?? f.Detalle ?? '').slice(0, 1000));
  const [colors, setColors] = useState<Paint[]>([blank()]);
  const [mainColor, setMainColor] = useState(0);
  const [loading, setLoading] = useState(!!post?.gallery);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!post?.gallery) return;
    let active = true;
    loadGallery(post.gallery).then(saved => {
      if (active) {
        setColors(saved.map((color, i) => ({
          ...color,
          coverIndex: color.coverIndex ?? (post.cover?.color === i ? post.cover.photo : 0),
        })));
        setMainColor(post.cover?.color ?? 0);
        setLoading(false);
      }
    }).catch(() => { if (active) setError('No se pudieron recuperar las imágenes. Cerrá el formulario y volvé a intentar.'); });
    return () => { active = false; };
  }, [post?.gallery, post?.cover?.color, post?.cover?.photo]);

  function update(i: number, patch: Partial<Paint>) {
    setColors(list => list.map((color, index) => index === i ? { ...color, ...patch } : color));
    setError('');
  }

  async function attach(i: number, files: File[]) {
    const photos = colors[i].photos;
    if (photos.length + files.length > limit) return setError(`Podés agregar hasta ${limit - photos.length} imágenes más.`);
    setBusy(true);
    try {
      for (const file of files) await validatePhoto(file);
      const added = files.map(file => new File([file], file.name, { type: file.type, lastModified: file.lastModified }));
      update(i, { photos: [...photos, ...added] });
    } catch { setError('Seleccioná imágenes válidas con extensión .jpg o .png.'); }
    finally { setBusy(false); }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || loading) return;
    const missing = colors.findIndex(c => !c.photos.length || c.photos.length > limit);
    if (missing >= 0) return setError(used ? 'Agregá entre 1 y 20 fotos del vehículo.' : `Agregá de 1 a 12 fotos para ${colors[missing].name}.`);
    const data = new FormData(event.currentTarget);
    const values: Record<string, string> = {};
    for (const key of [...selects.map(([key]) => key), ...numbers]) values[key] = String(data.get(key) ?? '');
    for (const key of switches) values[key] = data.has(key) ? 'Sí' : 'No';
    const features = Object.fromEntries(groups.map(key => [key, data.getAll(key).map(String)]));
    setBusy(true);
    try {
      const gallery = await saveGallery(colors);
      const saved = change({
        cover: { color: mainColor, photo: colors[mainColor].coverIndex ?? 0 },
        title: post?.title ?? [f.Marca, f.Modelo, f['Versión']].join(' '),
        description, paused: post?.paused ?? false, specs: values, features, gallery,
        colors: used ? undefined : colors.map(c => ({ name: c.name.trim(), hex: c.hex, count: c.photos.length })),
      });
      if (!saved) {
        await removeGallery(gallery);
        throw new Error();
      }
      close();
    } catch { setError('No se pudo guardar. Revisá el espacio disponible en el navegador y volvé a intentar.'); }
    finally { setBusy(false); }
  }

  const equipmentFields = <>
    <h3 className="text-lg">Equipamiento</h3>
    {groups.map(group => <Checklist key={group} group={group} initial={post?.features?.[group] ?? []}/>)}
  </>;

  return <section aria-labelledby="vehicle-title"
    className="mt-6 rounded-2xl border border-slate-200 bg-white text-sm text-slate-900 shadow-sm">
    <form onSubmit={submit}>
      <div className="flex items-center justify-between border-b border-slate-200 p-5">
        <h2 id="vehicle-title" className="text-xl font-bold">{post ? 'Editar publicación' : 'Crear publicación'} · {used ? 'Usado' : '0 km'}</h2>
        <button type="button" disabled={busy} onClick={close} className="font-semibold text-blue-700">← Volver al catálogo</button>
      </div>
      <fieldset disabled={busy || loading} className="grid min-w-0 gap-5 p-5 font-semibold">
        <dl className="grid grid-cols-2 gap-3 rounded-xl bg-blue-50 p-4 sm:grid-cols-4">
          {stockFields.map(key => <div key={key}>
            <dt className="text-xs text-blue-800">{key}</dt>
            <dd>{key === 'Precio' ? 'US$ ' + Number(f.Precio).toLocaleString('es-UY') : key === 'Km' ? Number(f.Km).toLocaleString('es-UY') : f[key]}</dd>
          </div>)}
        </dl>
        <h3 className="text-lg">Ficha técnica</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {selects.map(([key, items]) => <label key={key}>{key}
            <select className={field} name={key} required defaultValue={specs[key] ?? (key === 'Combustible' ? f.Tipo : '')}>
              <option value="">Seleccionar</option>
              {items.map(item => <option key={item}>{item}</option>)}
            </select>
          </label>)}
          {numbers.map(key => <label key={key}>{key}{key === 'Cilindrada (cc)' && ' · Opcional'}
            <input className={field} type="number" name={key} min={0} step="any" defaultValue={specs[key]} placeholder={key === 'Cilindrada (cc)' ? 'Ej. 1600' : 'Ej. 120'}/>
          </label>)}
          {switches.map(key => <label key={key} className="flex items-center gap-3 self-end rounded-lg bg-slate-50 p-3">
            {key}
            <input className="peer ml-auto h-6 w-11 cursor-pointer appearance-none rounded-full bg-slate-400 p-1 before:block before:size-4 before:rounded-full before:bg-white checked:bg-blue-700 checked:before:translate-x-5"
              type="checkbox" role="switch" name={key} defaultChecked={key in specs ? specs[key] === 'Sí' : !used || key === 'Financiación'}/>
            <span className="peer-checked:hidden">No</span><span className="hidden peer-checked:inline">Sí</span>
          </label>)}
        </div>
        <label>Descripción <span className="float-right font-normal text-slate-600">{description.length}/1000</span>
          <textarea className={field} maxLength={1000} rows={4} value={description} onChange={e => setDescription(e.target.value)}/>
        </label>
        {used && equipmentFields}
        {used ? <div>
          <h3 className="text-lg">Imágenes del vehículo</h3>
          <p className="font-normal text-slate-600">Agregá entre 1 y 20 fotos JPG o PNG. La primera será la portada hasta que elijas otra.</p>
        </div> : <div><h3 className="text-lg">Colores e imágenes</h3>
          <p className="font-normal text-slate-600">Agregá de 1 a 12 imágenes JPG o PNG por color. La primera foto de cada color será su portada hasta que elijas otra. El catálogo muestra la portada del color principal.</p>
        </div>}
        {colors.map((color, i) => <div key={i} className="grid min-w-0 gap-3 rounded-xl border border-slate-200 p-4">
          {!used && <div className="flex flex-wrap items-end gap-3">
            <label className="min-w-0 flex-1">Nombre del color
              <input className={field} required pattern={'.*\\S.*'} value={color.name} onChange={e => update(i, { name: e.target.value })}/>
            </label>
            <label>Color<input className="mt-1 block h-11 w-16 cursor-pointer" type="color" value={color.hex} onChange={e => update(i, { hex: e.target.value })}/></label>
            {colors.length > 1 && <>
              <label className="flex items-center gap-2 py-2">
                <input type="radio" name="mainColor" checked={mainColor === i} onChange={() => setMainColor(i)}/>
                Color principal
              </label>
              <button type="button" className="py-2 text-red-700" onClick={() => {
                setMainColor(previous => previous === i ? 0 : previous > i ? previous - 1 : previous);
                setColors(colors.filter((_, index) => i !== index));
                setError('');
              }}>Quitar color</button>
            </>}
          </div>}
          <label>Imágenes · {color.photos.length}/{limit}
            <input className="mt-2 block w-full font-normal file:mr-3 file:cursor-pointer file:rounded-lg file:bg-blue-50 file:p-2 file:text-blue-800"
              type="file" multiple accept=".jpg,.png" disabled={color.photos.length >= limit} onChange={e => {
                const files = Array.from(e.target.files ?? []);
                e.target.value = '';
                if (files.length) void attach(i, files);
              }}/>
          </label>
          {!!color.photos.length && <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {color.photos.map((file, j) => <div key={j}>
              <label className={`block cursor-pointer rounded-xl border-2 p-1 ${color.coverIndex === j ? 'border-blue-600 bg-blue-50 text-blue-800' : 'border-slate-200'}`}>
                <Preview file={file}/>
                <span className="flex items-center gap-2 p-2 text-xs">
                  <input type="radio" name={`cover-${i}`} className="accent-blue-700" checked={color.coverIndex === j}
                    aria-label={`Portada de ${used ? 'vehículo' : color.name || 'color ' + (i + 1)}, foto ${j + 1}`}
                    onChange={() => update(i, { coverIndex: j })}/>
                  {color.coverIndex === j ? 'Portada' : 'Elegir portada'}
                </span>
              </label>
              <button type="button" className="mt-1 text-xs text-red-700" onClick={() => {
                const previous = color.coverIndex ?? 0;
                update(i, {
                  photos: color.photos.filter((_, index) => j !== index),
                  coverIndex: previous === j ? 0 : previous > j ? previous - 1 : previous,
                });
              }}>Quitar imagen {j + 1}</button>
            </div>)}
          </div>}
        </div>)}
        {!used && <button className={button + ' justify-self-start'} type="button" onClick={() => setColors([...colors, blank()])}>+ Agregar color</button>}
        {!used && equipmentFields}
      </fieldset>
      <div className="sticky bottom-0 border-t border-slate-200 bg-white p-4">
        {error && <p role="alert" className="mb-2 text-red-700">{error}</p>}
        <div className="flex items-center justify-end gap-4 font-semibold">
          {!error && (loading || busy) && <span role="status">{loading ? 'Cargando imágenes…' : 'Procesando…'}</span>}
          <button type="button" disabled={busy} onClick={close}>Cancelar</button>
          <button className="rounded-lg bg-blue-700 px-5 py-2.5 text-white disabled:opacity-50" disabled={busy || loading}>{post ? 'Guardar cambios' : 'Publicar'}</button>
        </div>
      </div>
    </form>
  </section>;
}

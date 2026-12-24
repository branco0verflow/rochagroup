'use client';

import { startTransition, useActionState, useState } from 'react';
import { Pencil, Plus, ShieldCheck, X } from 'lucide-react';
import type { Profile } from '@/lib/admin-store';
import { useDemoRows } from '@/components/useDemoRows';
import { browserDemo, readDemo, writeDemo } from '@/lib/browser-demo';

const managersKey = 'rocha.demo.managers.v1';

const permissions = [
  ['permisosEstadistica', 'Ver estadísticas'],
  ['permisoEditarWeb', 'Editar web'],
  ['permisosCliente', 'Gestionar ventas'],
  ['permisoEditarAdmin', 'Gestionar administradores'],
] as const;
type Save = (previous: string, form: FormData) => Promise<string>;
const primary = 'flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60';
const field = 'mt-1 block w-full rounded-lg border border-slate-300 bg-white p-2 font-normal';

export default function Managers({ people: initial, actor, save }: { people: Profile[]; actor: number; save: Save }) {
  const people = useDemoRows(managersKey, initial);
  const saveLocal: Save = async (_, form) => {
    try {
      const list = [...readDemo(managersKey, initial)];
      const id = Number(form.get('id'));
      const value = (name: string) => String(form.get(name) ?? '').trim();
      const email = value('email').toLowerCase();
      if (!value('nombre') || !value('apellido') || !email) return 'Completá los datos del administrador.';
      if (list.some(p => p.id !== id && p.email === email)) return 'Ese correo ya está registrado.';
      const person: Profile = {
        id: id || Math.max(0, ...list.map(p => p.id)) + 1,
        nombre: value('nombre'), apellido: value('apellido'), email,
        version: 1, configured: true, suspendido: id !== 1 && form.has('suspendido'),
        permisosCliente: id === 1 || form.has('permisosCliente'),
        permisosEstadistica: id === 1 || form.has('permisosEstadistica'),
        permisoEditarWeb: id === 1 || form.has('permisoEditarWeb'),
        permisoEditarAdmin: id === 1 || form.has('permisoEditarAdmin'),
      };
      writeDemo(managersKey, id ? list.map(p => p.id === id ? person : p) : [...list, person]);
      return '';
    } catch { return 'No se pudo guardar el perfil en este navegador.'; }
  };
  const [selected, setSelected] = useState<number | null>(null);
  return <>
    <div className="my-7 flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-3xl font-bold">Usuarios y Permisos</h1>
      <button className={primary} onClick={() => setSelected(0)}><Plus size={18}/> Agregar nuevo Administrador</button>
    </div>
    {browserDemo && <p className="mb-4 text-sm text-slate-600">Demo · Los perfiles y permisos son simulados. No modifican las cuentas ni el acceso real.</p>}
    <ul className="grid gap-4">
      {people.map(person => (
        <li key={person.id} className="grid items-center gap-4 rounded-2xl border border-slate-200 p-5 shadow-sm lg:grid-cols-[1fr_1.5fr_auto]">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              {person.id === 1 && <ShieldCheck className="shrink-0 text-blue-700" aria-label="Cuenta protegida"/>}
              {person.nombre} {person.apellido}
            </h2>
            <p className="my-1 break-all text-sm text-slate-600">{person.email}</p>
            <span className={`text-xs font-bold ${person.suspendido ? 'text-red-700' : person.configured ? 'text-emerald-700' : 'text-amber-800'}`}>
              {person.suspendido ? 'Suspendido' : person.configured ? 'Activo' : 'Contraseña pendiente'}
              {actor === person.id && ' · Tu cuenta'}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {permissions.map(([key, label]) => (
              <span key={key} className={`rounded-full px-3 py-1 text-xs font-semibold ${person[key] ? 'bg-blue-50 text-blue-800' : 'bg-slate-100 text-slate-600'}`}>
                {person[key] ? '✓' : '—'} {label}
              </span>
            ))}
          </div>
          {person.id !== 1 || actor === 1 ?
            <button onClick={() => setSelected(person.id)} className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 p-3 text-sm font-semibold hover:bg-blue-50"><Pencil size={15}/> Editar</button>
            : <span className="text-sm">Cuenta protegida</span>}
        </li>
      ))}
    </ul>
    {selected !== null && <Editor person={people.find(p => p.id === selected)} close={() => setSelected(null)} save={browserDemo ? saveLocal : save} />}
  </>;
}

function Editor({ person, close, save }: { person?: Profile; close: () => void; save: Save }) {
  const protectedAccount = person?.id === 1;
  const [error, action, pending] = useActionState(async (previous: string, form: FormData) => {
    const message = await save(previous, form);
    if (!message) close();
    return message;
  }, '');
  return (
    <dialog ref={el => { if (el && !el.open) el.showModal(); }} onCancel={close} aria-labelledby="admin-editor"
      className="m-auto w-[min(94vw,580px)] rounded-2xl bg-white p-6 text-slate-900 shadow-xl backdrop:bg-slate-900/50">
      <div className="mb-5 flex items-center justify-between">
        <h2 id="admin-editor" className="text-xl font-bold">{person ? 'Editar administrador' : 'Agregar nuevo Administrador'}</h2>
        <button aria-label="Cerrar" onClick={close}><X size={20}/></button>
      </div>
      <form onSubmit={event => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(() => action(form));
      }} className="grid gap-4 text-sm font-semibold">
        <input type="hidden" name="id" value={person?.id ?? 0}/>
        <div className="grid gap-4 sm:grid-cols-2">
          <label>Nombre<input className={field} name="nombre" required defaultValue={person?.nombre}/></label>
          <label>Apellido<input className={field} name="apellido" required defaultValue={person?.apellido}/></label>
        </div>
        <label>Email<input className={field} type="email" name="email" required defaultValue={person?.email}/></label>
        {!browserDemo && <label>{person?.configured ? 'Nueva contraseña (opcional)' : 'Contraseña'}
          <input className={field} name="password" type="password" autoComplete="new-password" minLength={8} required={!person?.configured} placeholder="Mínimo 8 caracteres"/>
        </label>}
        <fieldset disabled={protectedAccount} className="grid gap-3 rounded-xl border border-slate-200 p-4">
          <legend className="px-1">Permisos</legend>
          {permissions.map(([key, label]) => <label className="flex items-center gap-3" key={key}>
            <input type="checkbox" className="size-4 accent-blue-700" name={key} defaultChecked={person?.[key] ?? false}/>{label}
          </label>)}
          <label className="mt-1 flex items-center justify-between border-t border-slate-200 pt-3 text-red-700">
            Suspender
            <input type="checkbox" role="switch" name="suspendido" defaultChecked={person?.suspendido ?? false}
              className="h-6 w-11 cursor-pointer appearance-none rounded-full bg-slate-300 p-1 before:block before:size-4 before:rounded-full before:bg-white before:transition-transform checked:bg-red-600 checked:before:translate-x-5 disabled:cursor-default"/>
          </label>
        </fieldset>
        {protectedAccount && <p className="text-blue-800">La cuenta principal conserva todos los permisos y siempre está activa.</p>}
        {error && <p role="alert" className="text-red-700">{error}</p>}
        <div className="flex justify-end gap-4">
          <button type="button" onClick={close}>Cancelar</button>
          <button disabled={pending} className={primary}>{pending ? 'Guardando…' : 'Guardar cambios'}</button>
        </div>
      </form>
    </dialog>
  );
}

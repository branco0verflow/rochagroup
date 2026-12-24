'use client';

import { useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { createBrand } from '../stock/brands';

export default function NewBrand({ today }: { today: string }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const result = createBrand(String(new FormData(event.currentTarget).get('name')), today);
      if (result.error) return setError(result.error);
      setMessage('Marca creada: ' + result.name);
      setOpen(false);
    } catch {
      setError('No se pudo guardar la marca en este navegador.');
    }
  }

  return (
    <section aria-label="Marcas" className="mt-4 text-sm">
      {!open ? (
        <button type="button" onClick={() => { setOpen(true); setMessage(''); setError(''); }}
          className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-3 py-2 font-semibold text-blue-700 hover:bg-blue-50">
          <Plus size={16} aria-hidden /> Nueva marca
        </button>
      ) : (
        <form onSubmit={submit} className="flex flex-wrap items-end gap-3">
          <label className="grid gap-1 font-semibold">Nombre de la marca
            <input autoFocus required name="name" placeholder="Ej. Mazda" onChange={() => setError('')}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal" />
          </label>
          <button className="rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-800">Crear marca</button>
          <button type="button" className="py-2 text-slate-600" onClick={() => setOpen(false)}>Cancelar</button>
          {error && <p role="alert" className="w-full text-red-700">{error}</p>}
        </form>
      )}
      <span role="status" className="ml-3 text-teal-800">{message}</span>
    </section>
  );
}

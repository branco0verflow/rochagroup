'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, CircleCheck, LockKeyhole, X } from 'lucide-react';
import type { Vehiculo } from '@/data/vehicles';
import styles from './VehicleDetail.module.css';
import { browserDemo, inquiryKey, readDemo, writeDemo } from '@/lib/browser-demo';

export default function Inquiry({ vehicle, onOpenChange }: { vehicle: Vehiculo; onOpenChange: (open: boolean) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const model = vehicle.marca + ' ' + vehicle.modelo;

  useEffect(() => {
    if (!sent) return;
    const timer = window.setTimeout(() => dialog.current?.close(), 2000);
    return () => window.clearTimeout(timer);
  }, [sent]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const body = new URLSearchParams();
    new FormData(event.currentTarget).forEach((value, key) => body.set(key, String(value)));
    setPending(true);
    setError('');
    try {
      const response = await fetch('/api/consultas', {
        method: 'POST', body, signal: AbortSignal.timeout(15000),
      });
      const result = await response.json();
      if (response.status === 201 && result.error === null) {
        if (result.demoRow) {
          try { writeDemo(inquiryKey, [result.demoRow, ...readDemo(inquiryKey, [])]); }
          catch { return setError('No se pudo guardar la consulta. Habilitá el almacenamiento del navegador.'); }
        }
        setSent(true);
      }
      else setError(result.error || 'No pudimos enviar tu consulta. Intentá de nuevo.');
    } catch {
      setError('No pudimos confirmar el envío. Revisá tu conexión e intentá de nuevo.');
    } finally {
      setPending(false);
    }
  }

  return <>
    <button type="button" className={styles.cta} onClick={() => { dialog.current?.showModal(); onOpenChange(true); }}>Me interesa</button>
    <dialog className={styles.modal} ref={dialog} aria-labelledby="consult-title"
      onCancel={e => { if (pending) e.preventDefault(); }}
      onClose={() => { onOpenChange(false); setSent(false); setError(''); }}>
      <button type="button" className={styles.close} aria-label="Cerrar" disabled={pending}
        onClick={() => dialog.current?.close()}><X size={20} /></button>
      <span className={styles.kicker}>Consulta de ventas</span>
      <h2 id="consult-title">{model}</h2>
      <p>{vehicle.version}</p>
      {sent ? <div role="status" className={styles.success}>
        <CircleCheck size={38} />
        {browserDemo ? 'Consulta de demostración registrada en este navegador.' : 'Tu consulta fue enviada con éxito, pronto te contactará un asesor de ventas.'}
      </div> : <form onSubmit={submit}>
        <input type="hidden" name="vehicle" value={vehicle.id} />
        <label>Nombre y apellido
          <input required autoComplete="name" name="name" maxLength={100} readOnly={pending} />
        </label>
        <label>Teléfono
          <input required type="tel" autoComplete="tel" name="phone" maxLength={30} readOnly={pending} />
        </label>
        <label>Mensaje (opcional)
          <textarea name="message" rows={3} maxLength={1000} readOnly={pending}
            placeholder={`¿Tenés alguna consulta sobre el ${model}?`} />
        </label>
        <label className={styles.consent}>
          <input type="checkbox" name="contactConsent" value="yes" defaultChecked required disabled={pending} />
          Acepto ser contactado por un asesor de ventas.
        </label>
        {error && <p role="alert">{error}</p>}
        <button className={styles.cta} disabled={pending}>{pending ? 'Enviando…' : <>Enviar consulta <ArrowRight aria-hidden /></>}</button>
        <small><LockKeyhole size={15} aria-hidden />{browserDemo
          ? 'Demo · Usá datos ficticios. La consulta solo se guarda en este navegador y no se envía a ventas.'
          : 'Tus datos son confidenciales y no serán compartidos con terceros.'}</small>
      </form>}
    </dialog>
  </>;
}

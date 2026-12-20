'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Big_Shoulders, Outfit } from 'next/font/google';
import {
  ArrowLeft, ArrowUpRight, CarFront, ChevronDown, ChevronLeft, ChevronRight, Pause, Play,
  Fuel, Gauge, Layers, Settings2, ShieldCheck, Armchair,
} from 'lucide-react';
import type { Vehiculo } from '@/data/vehicles';
import { Header, Footer } from './Header';
import { formatPrice } from '@/lib/contact';
import Inquiry from './Inquiry';
import styles from './VehicleDetail.module.css';

const display = Big_Shoulders({ subsets: ['latin'], weight: '300', variable: '--display' });
const body = Outfit({ subsets: ['latin'], variable: '--font-body' });

export function VehicleDetail({ vehicle: v }: { vehicle: Vehiculo }) {
  const [color, setColor] = useState(v.colorDefault);
  const [active, setActive] = useState(0);
  const pictures = v.condicion === '0km'
    ? v.colores.find(c => c.nombre_color === color)?.imagenesUrl ?? v.imagenesColorDefault
    : v.imagenesColorDefault;
  const [paused, setPaused] = useState(false);
  const [inquiring, setInquiring] = useState(false);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPaused(true);
  }, []);
  useEffect(() => {
    if (paused || inquiring || pictures.length < 2) return;
    const next = (active + 1) % pictures.length;
    const preload = new Image();
    preload.src = pictures[next];
    const timer = window.setTimeout(() => setActive(next), 3000);
    return () => window.clearTimeout(timer);
  }, [active, pictures, paused, inquiring]);

  function navigate(step: number) {
    setActive(i => (i + step + pictures.length) % pictures.length);
  }
  const specs = [
    ['Tipo', v.tipo], ['Dirección', v.direccion], ['Año', v.año],
    ['Combustible', v.combustible], ['Transmisión', v.transmision],
    ['Potencia', v.potencia], ['Puertas', v.puertas], ['Color', color],
    ...(v.condicion === 'usado' ? [['Kilometraje', v.kilometraje.toLocaleString('es-UY') + ' km']] : []),
  ].filter(([, value]) => Boolean(value));
  const highlights = [
    [Gauge, 'Potencia', v.potencia], [Settings2, 'Transmisión', v.transmision],
    [Fuel, 'Combustible', v.combustible], [CarFront, 'Puertas', v.puertas + ' puertas'],
  ] as const;
  const equipment = [
    [ShieldCheck, 'Seguridad', v.seguridad], [Armchair, 'Confort', v.confort],
    [Layers, 'Tecnología', v.tecnologia],
  ] as const;

  return <>
    <Header />
    <main className={`${styles.page} ${display.variable} ${body.variable}`}>
      <Link href={`/#${v.condicion === '0km' ? '0km' : 'usados'}`} className={styles.back}>
        <ArrowLeft size={18} /> Volver al catálogo
      </Link>
      <div className={styles.hero}>
        <div className={styles.gallery} role="group" aria-label="Galería del vehículo" data-playing={!paused && !inquiring}
          onKeyDown={e => {
            if (e.key === 'ArrowLeft') navigate(-1);
            if (e.key === 'ArrowRight') navigate(1);
          }}>
          <img key={pictures[active]} className={styles.photo} src={pictures[active]}
            style={v.imagenesColorDefault.length > 3 ? { objectFit: 'contain' } : undefined}
            alt={`${v.marca} ${v.modelo} · ${color} · vista ${active + 1}`} />
          {pictures.length > 1 && <>
            <button className={styles.playback} onClick={() => setPaused(!paused)}
              aria-label={paused ? 'Reanudar carrusel' : 'Pausar carrusel'}>
              {paused ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}
              <span>{active + 1} / {pictures.length}</span>
            </button>
            <button className={styles.prev} aria-label="Imagen anterior" onClick={() => navigate(-1)}>
              <ChevronLeft strokeWidth={1.6} />
            </button>
            <button className={styles.next} aria-label="Imagen siguiente" onClick={() => navigate(1)}>
              <ChevronRight strokeWidth={1.6} />
            </button>
          </>}
        </div>
        <div className={styles.identity}>
          <h1><span>{v.marca}</span> {v.modelo}</h1>
          <p>{[v.version, v.año].filter(Boolean).join(' / ')} {v.condicion === 'usado' && '· Usado'}</p>
        </div>
        <div className={styles.offer}>
          <p className={styles.price}>{v.precio == null ? 'Precio a consultar' : formatPrice(v.precio)}</p>
          {v.descripcion && <p>{v.descripcion}</p>}
          <p>Color: <strong>{color}</strong></p>
          {v.condicion === '0km' && <div className="swatches">
            {v.colores.map(c => (
              <button key={c.nombre_color} title={c.nombre_color} aria-label={c.nombre_color}
                aria-pressed={color === c.nombre_color} className={`swatch ${color === c.nombre_color ? 'selected' : ''}`}
                style={{ backgroundColor: c.hex }} onClick={() => { setColor(c.nombre_color); setActive(0); }} />
            ))}
          </div>}
          <Inquiry vehicle={v} onOpenChange={setInquiring} />
          <a className={styles.finance} href="https://www.miauto.com.uy/#simulador"
            target="_blank" rel="noopener noreferrer">
            <img src="/financiacion/miauto.png" alt="MiAuto" width={1602} height={981} />
            Simular financiación <ArrowUpRight aria-hidden="true" />
          </a>
        </div>
      </div>
      {v.potencia && v.transmision && v.combustible && v.puertas && <dl className={styles.highlights}>
        {highlights.map(([Icon, label, value]) => (
          <div key={label}><dt>{label}</dt><dd><Icon size={34} strokeWidth={1.3} />{value}</dd></div>
        ))}
      </dl>}
      <div className={styles.columns}>
        <section className={!v.potencia ? 'mt-10' : undefined}>
          <h2>Ficha técnica</h2>
          <dl>{specs.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        </section>
        {equipment.some(([, , items]) => items.length) && <section>
          <h2>Equipamiento</h2>
          {equipment.filter(([, , items]) => items.length).map(([Icon, label, items]) => (
            <details key={label} open>
              <summary><Icon strokeWidth={1.4} />{label}<ChevronDown size={20} /></summary>
              <ul>{items.map(item => <li key={item}>{item}</li>)}</ul>
            </details>
          ))}
        </section>}
      </div>
    </main>
    <Footer />
  </>;
}

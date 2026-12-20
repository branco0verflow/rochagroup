'use client';

import { useState } from 'react';
import { Pause, Play } from 'lucide-react';

const logos = Array.from({ length: 11 }, (_, index) => `/marcas/marca${index + 1}.png`);

export function BrandStrip() {
  const [paused, setPaused] = useState(false);

  return (
    <section className="brand-strip" aria-label="Marcas del catálogo">
      <div className="brand-strip-viewport">
        <div className="brand-strip-track" data-paused={paused}>
          {[0, 1].map(copy => (
            <div className="brand-strip-group" key={copy} aria-hidden="true">
              {logos.map(src => <img key={src} src={src} alt="" width={80} height={36} />)}
            </div>
          ))}
        </div>
      </div>
      <button
        className="brand-strip-toggle"
        type="button"
        aria-label={paused ? 'Reanudar desplazamiento de marcas' : 'Pausar desplazamiento de marcas'}
        onClick={() => setPaused(value => !value)}
      >
        {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
      </button>
    </section>
  );
}

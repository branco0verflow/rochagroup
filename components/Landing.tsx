'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Wrench, ShieldCheck, MessageCircle } from 'lucide-react';
import { Header, Footer } from './Header';
import { Hero } from './Hero';
import { BrandStrip } from './BrandStrip';
import { Inventory } from './Inventory';
import { BankFinancing } from './BankFinancing';
import { whatsappUrl } from '@/lib/contact';
import styles from './Workshop.module.css';

const testDriveModels = [
  { trim: 'Premium', image: '/testdrive1.png', width: 1542, height: 1020 },
  { trim: 'Exclusive', image: '/testdrive2.png', width: 1448, height: 1086 },
];
const testDriveUrl = whatsappUrl('Hola, me gustaría coordinar un test drive', '+59897357361');
const workshopUrl = whatsappUrl('Hola, quisiera consultar por el servicio de taller.', '+59898171796');
export function Landing(){
  const root=useRef<HTMLDivElement>(null); const [notice,setNotice]=useState('');
  useEffect(()=>{gsap.registerPlugin(ScrollTrigger); const mm=gsap.matchMedia(); mm.add('(prefers-reduced-motion: no-preference)',()=>{ if(!root.current)return; const ctx=gsap.context(()=>{gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach(el=>{gsap.fromTo(el,{y:20,opacity:0},{y:0,opacity:1,duration:.65,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 96%',once:true}})});},root); return()=>ctx.revert(); }); return()=>mm.revert();},[]);
  function contact(message:string){const url=whatsappUrl(message); if(url)window.open(url,'_blank','noopener,noreferrer'); else setNotice('El canal de contacto aún no está configurado. Esta versión es una demostración.');}
  return <div ref={root}><Header/><main><Hero/><BrandStrip/><Inventory section="0km"/><BankFinancing/><Inventory section="destacados"/><Inventory section="usados"/><section className="section services-section" id="test-drive">
  <div className="shell">
    <div className="section-heading" data-reveal>
      <div>
        <p className="eyebrow"><span className="accent-line" />Viví la experiencia</p>
        <h2>Test drive<span className="orange">.</span></h2>
        <p>Probá el vehículo y comprobá cómo te sentís al volante antes de comprarlo.</p>
      </div>
    </div>
    <div className="test-drive-grid" data-reveal>
      {testDriveModels.map(({ trim, image, width, height }) => (
        <article className="test-drive-card" key={trim}>
          <img src={image} alt="" width={width} height={height} loading="lazy" />
          <div className="test-drive-card-body">
            <h3><img src="/joy.png" alt="Joy 03" loading="lazy" /><span>{trim}</span></h3>
            <a className="btn-primary" href={testDriveUrl ?? undefined} target="_blank" rel="noopener noreferrer">
              Agendar test drive <ArrowUpRight size={17} />
            </a>
          </div>
        </article>
      ))}
    </div>
  </div>
</section>
<section className={`section ${styles.workshop}`} id="posventa">
  <div className={`shell ${styles.layout}`} data-reveal>
    <div className={styles.intro}>
      <p className="eyebrow"><span className="accent-line" />Taller Rocha Group</p>
      <h2>Servicio posventa<span className="orange">.</span></h2>
      <p>Contanos qué necesitás y coordiná la próxima visita de tu auto al taller.</p>
      <a className="btn-primary" href={workshopUrl ?? undefined} target="_blank" rel="noopener noreferrer">
        <MessageCircle size={18} /> Consultar servicio <ArrowUpRight size={16} />
      </a>
      <small>WhatsApp del taller · 098 171 796</small>
    </div>
    <div className={styles.services}>
      {[
        { icon: Wrench, title: 'Mantenimiento', text: 'Coordiná una revisión según el kilometraje de tu auto.' },
        { icon: ShieldCheck, title: 'Asistencia', text: 'Consultá por un testigo encendido o un ruido que te preocupa.' },
        { icon: MessageCircle, title: 'Atención personalizada', text: 'Compartí el modelo y el año de tu vehículo para que podamos orientarte.' },
      ].map(({ icon: Icon, title, text }) => (
        <article key={title}>
          <Icon size={24} strokeWidth={1.6} />
          <div><h3>{title}</h3><p>{text}</p></div>
        </article>
      ))}
    </div>
  </div>
</section>
<section className="section about-section" id="nosotros">
  <div className="shell about-grid" data-reveal>
    <div className="about-copy">
      <p className="eyebrow"><span className="accent-line" /> ROCHA GROUP</p>
      <h2>Sobre nosotros<span className="orange">.</span></h2>
      <p><em>La confianza de siempre, un nuevo camino</em>.</p>
      <p>Desde 2010, en Rocha Group acompañamos a comerciantes, familias y empresas de Colonia y todo Uruguay, construyendo relaciones basadas en la confianza, el compromiso y la cercanía.</p>
      <p>En septiembre de 2026, nuestra trayectoria dio un nuevo paso con la apertura de <strong>Rocha Group Automóviles</strong>, un espacio dedicado a ofrecer soluciones de movilidad que se adapten a las necesidades de cada cliente.</p>
      <p>Queremos acompañarte en la elección de tu próximo vehículo, brindándote asesoramiento personalizado, respaldo y la tranquilidad que merecés al tomar una decisión importante.</p>
      <p>Te esperamos en <strong>Ruta 21 N.º 1335</strong>, para comenzar juntos un nuevo camino.</p>
      <button className="btn-primary" onClick={()=>contact('Hola, quisiera recibir más información sobre sus vehículos.')}>Hablemos <ArrowUpRight size={17}/></button>
    </div>
    <img className="about-photo" src="/nosotros.png" alt="Local de Rocha Group Automóviles" width={1448} height={855} loading="lazy" />
  </div>
</section></main><Footer/>{notice&&<div className="toast" role="status"><span>{notice}</span><button onClick={()=>setNotice('')} aria-label="Cerrar aviso">×</button></div>}</div>;
}

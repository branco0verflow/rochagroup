'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowDownRight, Pause, Play } from 'lucide-react';
const messages = ['Encontrá tu próximo auto.', 'Tu próximo camino empieza acá.', 'Elegí cómo querés moverte.'];
export function Hero(){
  const [index,setIndex]=useState(0); const [failed,setFailed]=useState(false); const [paused,setPaused]=useState(false); const [reduced,setReduced]=useState(false);
  const video=useRef<HTMLVideoElement>(null); const headline=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{ const mq=window.matchMedia('(prefers-reduced-motion: reduce)'); const update=()=>setReduced(mq.matches); update(); mq.addEventListener('change',update); return()=>mq.removeEventListener('change',update); },[]);
  useEffect(()=>{ if(paused||reduced)return; const timer=window.setInterval(()=>setIndex(i=>(i+1)%messages.length),5500); return()=>window.clearInterval(timer); },[paused,reduced]);
  useEffect(()=>{ if(!headline.current||reduced)return; const tween=gsap.fromTo(headline.current,{opacity:0,y:12},{opacity:1,y:0,duration:.65,ease:'power2.out'}); return()=>{tween.kill()}; },[index,reduced]);
  useEffect(()=>{ const v=video.current; if(!v||failed)return; if(paused||reduced)v.pause(); else v.play().catch(()=>{ /* The poster stays visible if autoplay is blocked. */ }); },[paused,reduced,failed]);
  return <section className="hero" aria-label="Presentación"><img className="hero-poster" src="/salvapantalla.png" alt="" aria-hidden="true"/>{!failed&&<video ref={video} className="hero-video" src="/inicio.mp4" poster="/salvapantalla.png" muted playsInline loop preload="metadata" onError={()=>setFailed(true)} aria-hidden="true"/>}<div className="shell hero-content"><p className="eyebrow"><span className="accent-line"/> ROCHA GROUP AUTOMÓVILES</p><h1 ref={headline}>{messages[index]}</h1><p className="hero-subtitle">Vehículos 0 km y usados. Una nueva forma de encontrar el auto ideal para vos.</p><a className="btn-primary" href="#0km">Explorar vehículos <ArrowDownRight size={18}/></a></div><div className="hero-controls"><span className="hero-count">0{index+1} <span>/</span> 0{messages.length}</span>{!reduced&&<button type="button" className="icon-button" aria-label={paused?'Reanudar presentación':'Pausar presentación'} onClick={()=>setPaused(p=>!p)}>{paused?<Play size={16}/>:<Pause size={16}/>}</button>}</div></section>;
}

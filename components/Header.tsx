'use client';
import { useState } from 'react';
import Link from 'next/link';
import { BankFinancing } from './BankFinancing';
import { ArrowUpRight, Menu, X } from 'lucide-react';
const nav = [['0 km','0km'],['Destacados','destacados'],['Usados','usados'],['Test drive','test-drive'],['Posventa','posventa'],['Nosotros','nosotros']];
const salesWhatsApp = 'https://wa.me/59897551976';

function SalesLink({ className, onClick }: { className?: string; onClick?: () => void }) {
  return (
    <a className={className ? `sales-link ${className}` : "sales-link"} href={salesWhatsApp} target="_blank" rel="noopener noreferrer" onClick={onClick}>
      <svg className="sales-link-icon" viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
        <path d="M12 1.5a10.5 10.5 0 0 0-9.1 15.74L1.5 22.5l5.4-1.42A10.5 10.5 0 1 0 12 1.5Zm0 1.8a8.7 8.7 0 1 1-4.5 16.15l-.32-.19-3.13.82.83-3.04-.21-.33A8.7 8.7 0 0 1 12 3.3Zm-3.25 4.05c-.21 0-.55.08-.84.39-.29.32-1.1 1.07-1.1 2.6s1.12 3.01 1.28 3.22c.16.21 2.21 3.37 5.36 4.42.75.25 1.34.4 1.8.51.76.16 1.45.14 2-.07.61-.23 1.61-.89 1.84-1.75.23-.85.23-1.58.16-1.73-.08-.15-.29-.24-.6-.39-.31-.16-1.84-.91-2.13-1.01-.29-.11-.5-.16-.71.15-.21.32-.81 1.02-.99 1.23-.18.21-.37.24-.68.08-.31-.15-1.32-.49-2.51-1.55-.93-.83-1.56-1.86-1.74-2.17-.18-.31-.02-.48.14-.64.14-.14.31-.36.47-.55.15-.18.21-.31.31-.52.11-.21.05-.39-.02-.55-.08-.15-.71-1.71-.97-2.34-.25-.61-.51-.53-.7-.54l-.58-.01Z" />
      </svg>
      <span className="sales-link-text"><span>Asesor de Ventas</span><strong>097 551 976</strong></span>
    </a>
  );
}

export function Header() {
  const [open,setOpen] = useState(false);
  return <header className="header"><div className="shell nav-inner"><Link href="/" aria-label="Rocha Group Automóviles - Inicio" className="brand" onClick={()=>setOpen(false)}><img src="/logoprincipal.png" alt="Rocha Group Automóviles" width="200" height="52" /></Link><nav aria-label="Navegación principal" className="desktop-nav">{nav.map(([label,id])=><Link key={id} href={`/#${id}`}>{label}</Link>)}</nav><SalesLink className="desktop-contact" /><button type="button" className="menu-toggle" aria-label={open?'Cerrar menú':'Abrir menú'} aria-expanded={open} aria-controls="mobile-navigation" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button></div>{open&&<nav id="mobile-navigation" className="mobile-nav" aria-label="Navegación móvil">{nav.map(([label,id])=><Link key={id} href={`/#${id}`} onClick={()=>setOpen(false)}>{label}<ArrowUpRight size={16}/></Link>)}<SalesLink onClick={()=>setOpen(false)} /></nav>}</header>;
}
export function Footer() {
  return <footer className="footer" id="contacto">
    <BankFinancing compact />
    <div className="shell footer-inner">
      <Link href="/" aria-label="Ir al inicio"><img src="/logoprincipal.png" alt="Rocha Group Automóviles" width="180" height="48"/></Link>
      <p>© {new Date().getFullYear()} Rocha Group Automóviles. Todos los derechos reservados.</p>
      <Link href="/#test-drive" className="footer-link">Contactanos <ArrowUpRight size={14}/></Link>
    </div>
  </footer>;
}

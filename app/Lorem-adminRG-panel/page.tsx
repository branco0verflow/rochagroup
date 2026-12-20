import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import SalesGoals from './SalesGoals';
import Deliveries from './clientes/Deliveries';
import { BookOpen, Car, ChartColumn, Contact, LogOut, MessagesSquare, ReceiptText, ShieldCheck, Tags, TrendingUp } from 'lucide-react';
import { endAdminSession, getAdminSession } from '@/lib/demo-admin';

const sections = [
  { title: 'Control de Stock', icon: Car, href: '/Lorem-adminRG-panel/stock' },
  { title: 'Lista de Precios', icon: Tags, href: '/Lorem-adminRG-panel/precios' },
  { title: 'Gestión Catálogo Web', icon: BookOpen, permission: 'permisoEditarWeb' as const, href: '/Lorem-adminRG-panel/catalogo' },
  { title: 'Gestión de Leads', icon: MessagesSquare, href: '/Lorem-adminRG-panel/leads' },
  { title: 'Registro de Gastos', icon: ReceiptText, href: '/Lorem-adminRG-panel/gastos' },
  { title: 'Usuarios y Permisos', icon: ShieldCheck, href: '/Lorem-adminRG-panel/usuarios', permission: 'permisoEditarAdmin' as const },
  { title: 'Gestión de Ventas', icon: Contact, permission: 'permisosCliente' as const, href: '/Lorem-adminRG-panel/clientes' },
  { title: 'Estadísticas y Ventas', icon: ChartColumn, permission: 'permisosEstadistica' as const, href: '/Lorem-adminRG-panel/estadisticas' },
];

async function signOut() {
  'use server';
  await endAdminSession();
  redirect('/Lorem-adminRG');
}

export const metadata: Metadata = {
  title: 'Panel administrativo | Rocha Group',
  robots: { index: false, follow: false },
};

export default async function AdminPanel() {
  const admin = await getAdminSession();
  if (!admin) redirect('/Lorem-adminRG');

  return (
    <main className="mx-auto min-h-dvh [font-family:'Segoe_UI_Variable_Text','Segoe_UI',system-ui,sans-serif] max-w-[1440px] px-5 pb-12 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 py-2">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-1">
          <Image src="/logoprincipal.png" alt="Rocha Group" width={198} height={66} className="drop-shadow-[0_1px_1px_rgba(15,23,42,0.65)]" />
          <h1 className="text-xl font-medium tracking-tight">Panel de control</h1>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <span className="break-all text-slate-600">{admin.email}</span>
          <form action={signOut}>
            <button type="submit" className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 hover:bg-orange-50 hover:text-orange-800 focus-visible:outline-brand">
              <LogOut size={16} aria-hidden /> Cerrar sesión
            </button>
          </form>
        </div>
      </div>
      <div className="mt-4 grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <nav aria-labelledby="panel-sections" className="border-b border-slate-200 pb-5 lg:border-r lg:border-b-0 lg:pr-5 lg:pb-0">
          <div className="lg:sticky lg:top-6">
            <h2 id="panel-sections" className="mb-3 py-1 text-xs font-medium uppercase tracking-[0.12em] text-slate-500">Secciones</h2>
            <ul className="grid gap-1 sm:grid-cols-2 lg:grid-cols-1">
              {sections.filter(item => !item.permission || admin[item.permission]).map(({ title, icon: Icon, href }) => {
                const content = <>
                  <Icon className="shrink-0 text-black" size={19} strokeWidth={1.55} aria-hidden />
                  <span>{title}</span>
                </>;
                const row = 'flex items-center gap-3 py-2.5 text-[15px] font-normal tracking-[-0.01em]';
                return (
                  <li key={title}>
                    {href ? (
                      <Link href={href} className={`${row} text-slate-700 transition-colors hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600`}>
                        {content}
                      </Link>
                    ) : (
                      <div className={`${row} text-slate-500`} aria-disabled="true">
                        {content}
                        <span className="ml-auto text-xs">Pronto</span>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>
        <div className="min-w-0">
          {admin.permisosEstadistica && <SalesGoals />}
          {admin.permisosEstadistica && <section aria-label="Resumen comercial" className="mt-4">
            <h2 className="mb-2 text-xl font-medium tracking-tight">Resumen comercial</h2>
            <div className="grid gap-4 md:grid-cols-[1fr_1.25fr_1fr]">
              {[
                { label: 'Ventas del mes', value: 12, tone: 'border-emerald-200 bg-emerald-50 text-emerald-800', detail: (
                  <span className="flex items-center gap-2">
                    <strong className="flex items-center gap-1 text-emerald-700"><TrendingUp size={16} aria-hidden /> +2</strong>
                    respecto al mes anterior
                  </span>
                ) },
                { label: 'Stock 0 km', value: 15, tone: 'border-blue-200 bg-blue-50 text-blue-800', detail: (
                  <span className="flex flex-wrap gap-x-4 gap-y-1">
                    <span>Unidades propias: <b>10</b></span>
                    <span>Test drive: <b>2</b></span>
                    <span>Consignadas: <b>3</b></span>
                  </span>
                ) },
                { label: 'Consultas recibidas', value: 33, tone: 'border-violet-200 bg-violet-50 text-violet-800', detail: (
                  <span className="flex flex-wrap gap-x-4 gap-y-1">
                    <span className="text-amber-800">Pendientes: <b>12</b></span>
                    <span className="text-emerald-800">Contestadas: <b>21</b></span>
                  </span>
                ) },
              ].map(({ label, value, detail, tone }) => (
                <article key={label} className={`rounded-xl border p-5 ${tone}`}>
                  <h2 className="font-semibold">{label}</h2>
                  <p className="my-2 text-4xl font-bold">{value}</p>
                  <p className="text-sm text-slate-700">{detail}</p>
                </article>
              ))}
            </div>
          </section>}
          {admin.permisosCliente && <Deliveries />}
        </div>
      </div>
    </main>
  );
}

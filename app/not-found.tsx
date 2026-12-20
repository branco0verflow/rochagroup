import Link from 'next/link';
export default function NotFound() { return <main className="shell flex min-h-screen flex-col items-center justify-center gap-5 text-center"><p className="eyebrow">404</p><h1 className="text-4xl font-bold">Vehículo no encontrado</h1><Link className="btn-primary" href="/">Volver al catálogo</Link></main>; }

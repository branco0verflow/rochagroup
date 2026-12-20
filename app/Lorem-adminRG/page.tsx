import type { Metadata } from 'next';
import Image from 'next/image';
import { redirect } from 'next/navigation';
import { authenticateAdmin, getAdminSession, startAdminSession } from '@/lib/demo-admin';

export const metadata: Metadata = {
  title: 'Asesores de Ventas | Rocha Group',
  robots: { index: false, follow: false },
};

async function signIn(formData: FormData) {
  'use server';

  const email = String(formData.get('email') ?? '');
  const password = String(formData.get('password') ?? '');
  const id = authenticateAdmin(email, password);
  if (id === undefined) redirect('/Lorem-adminRG?error=credenciales');

  await startAdminSession(id);
  redirect('/Lorem-adminRG-panel');
}

export default async function AdminLogin({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await getAdminSession()) redirect('/Lorem-adminRG-panel');
  const { error } = await searchParams;

  return (
    <main className="admin-screen">
      <section className="admin-card" aria-labelledby="admin-login-title">
        <Image
          src="/logoprincipal.png"
          alt="Rocha Group Automóviles"
          width={270}
          height={90}
          style={{ display: 'block', maxWidth: '100%', height: 'auto', margin: '0 auto 16px' }}
        />
        <h1 id="admin-login-title" style={{ textAlign: 'center', fontSize: 'clamp(22px, 6vw, 30px)' }}>Asesores de Ventas</h1>
        <form action={signIn} className="admin-form">
          <label>
            Correo electrónico
            <input type="email" name="email" autoComplete="username" required />
          </label>
          <label>
            Contraseña
            <input type="password" name="password" autoComplete="current-password" required />
          </label>
          {error === 'credenciales' && (
            <p className="admin-error" role="alert">El correo o la contraseña son incorrectos.</p>
          )}
          <button type="submit" className="btn-primary">Iniciar sesión</button>
        </form>
      </section>
    </main>
  );
}

import type { Metadata } from 'next';
import Image from 'next/image';
import { Outfit } from 'next/font/google';
import { ArrowRight, LockKeyhole, Mail } from 'lucide-react';
import styles from './login.module.css';
import { redirect } from 'next/navigation';
import { authenticateAdmin, getAdminSession, startAdminSession } from '@/lib/demo-admin';

const outfit = Outfit({ subsets: ['latin'] });
const title = 'Acceso Administrativo Privado';

export const metadata: Metadata = {
  title: title + ' | Rocha Group',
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
    <main className={`${styles.screen} ${outfit.className}`}>
      <section className={styles.card} aria-labelledby="admin-login-title">
        <Image
          src="/logoprincipal.png"
          alt="Rocha Group Automóviles"
          width={220}
          height={73}
          priority
          className={styles.logo}
        />
        <h1 id="admin-login-title">{title}</h1>
        <form action={signIn}>
          <label>
            Correo electrónico
            <span><Mail aria-hidden size={18} strokeWidth={1.5} />
              <input type="email" name="email" autoComplete="username" required />
            </span>
          </label>
          <label>
            Contraseña
            <span><LockKeyhole aria-hidden size={18} strokeWidth={1.5} />
              <input type="password" name="password" autoComplete="current-password" required />
            </span>
          </label>
          {error === 'credenciales' && (
            <p role="alert">El correo o la contraseña son incorrectos.</p>
          )}
          <button type="submit">Iniciar sesión <ArrowRight size={18} aria-hidden /></button>
        </form>
      </section>
    </main>
  );
}

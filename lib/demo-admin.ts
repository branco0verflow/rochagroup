import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

import { accounts, profile, verify } from './admin-store';

const cookieName = 'rocha_admin_session';
const sessionSeconds = 60 * 60 * 8;
const runtime = globalThis as typeof globalThis & { rochaDemoAdminSecret?: string };

function sign(payload: string) {
  const secret = process.env.ADMIN_SESSION_SECRET
    || (runtime.rochaDemoAdminSecret ??= randomBytes(32).toString('hex'));
  return createHmac('sha256', secret).update(payload).digest('hex');
}

// API propuesta en docs/BACKEND.md. POST /session recibe email y contraseña. GET /session devuelve el perfil vigente.
export function authenticateAdmin(email: string, password: string) {
  return verify(email, password);
}

export async function startAdminSession(id: number) {
  const account = accounts().find(a => a.id === id && !a.suspendido);
  if (!account) return;
  const payload = `${id}.${account.version}.${Date.now() + sessionSeconds * 1000}`;
  (await cookies()).set(cookieName, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: sessionSeconds,
    path: '/',
  });
}

export async function endAdminSession() {
  (await cookies()).delete(cookieName);
}

export async function getAdminSession() {
  const token = (await cookies()).get(cookieName)?.value;
  const parts = token?.match(/^(\d+)\.(\d+)\.(\d+)\.([a-f0-9]{64})$/);
  if (!parts) return null;

  const [, id, version, expires, signature] = parts;
  if (Number(expires) <= Date.now()) return null;
  if (!timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(sign(`${id}.${version}.${expires}`), 'hex'))) {
    return null;
  }

  const admin = accounts().find(account => account.id === Number(id) && account.version === Number(version) && !account.suspendido);
  if (!admin) return null;

  return profile(admin);
}

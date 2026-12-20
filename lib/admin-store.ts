import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const directory = join(process.cwd(), '.rocha-data');
const file = join(directory, 'admins.json');
const defaults = {
  permisosEstadistica: false, permisosCliente: false, permisoEditarWeb: false,
  permisoEditarAdmin: false, suspendido: false, version: 1,
};
const seed = [
  { ...defaults, id: 1, nombre: 'Martin', apellido: 'Rocha', email: 'martin@group.com',
    permisosEstadistica: true, permisosCliente: true, permisoEditarWeb: true, permisoEditarAdmin: true,
    hash: 'a26d306d499430b4eed8a842c0df96dd:7222e2e6487ff7331a14136b49dbb9717f17e8b6501152855e1c8daf6fe380eb' },
  { ...defaults, id: 2, nombre: 'Marcos', apellido: 'Aldave', email: 'marcos@group.com',
    permisoEditarWeb: true, hash: '3d207875ecc37d18da28edc52237150c:be58bb5d3a1e9bf4ed408b9057f2df57ab60366fcfd70144be39147760e20f95' },
  { ...defaults, id: 3, nombre: 'Lautaro', apellido: 'Diaz', email: 'lautaro@group.com', hash: '' },
];
type Account = typeof seed[number];
export function accounts(): Account[] {
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : seed;
}
export function profile({ hash, ...rest }: Account) {
  return { ...rest, configured: Boolean(hash) };
}
export type Profile = ReturnType<typeof profile>;

export function verify(email: string, password: string) {
  const account = accounts().find(a => a.email === email.trim().toLowerCase() && !a.suspendido);
  if (!account?.hash) return;
  const [salt, digest] = account.hash.split(':');
  if (timingSafeEqual(scryptSync(password, salt, 32), Buffer.from(digest, 'hex'))) return account.id;
}

// POST /admins y PATCH /admins/{id} reemplazarían la escritura local. Devolver solo el perfil sin hash.
export function saveAccount(actorId: number, form: FormData) {
  const list = accounts();
  const actor = list.find(a => a.id === actorId && !a.suspendido);
  const value = (key: string) => String(form.get(key) ?? '').trim();
  const id = Number(value('id'));
  const current = list.find(a => a.id === id);
  if (!actor?.permisoEditarAdmin || (id !== 0 && !current) || (id === 1 && actorId !== 1))
    return 'No tenés permiso para modificar esta cuenta.';
  const nombre = value('nombre'), apellido = value('apellido'), email = value('email').toLowerCase();
  const password = String(form.get('password') ?? '');
  if (!nombre || !apellido || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Revisá el nombre, apellido y correo.';
  if (list.some(a => a.id !== id && a.email === email)) return 'Ese correo ya está registrado.';
  if ((!current?.hash || password) && password.trim().length < 8) return 'Usá una contraseña de al menos 8 caracteres.';
  const salt = randomBytes(16).toString('hex');
  const suspendido = id !== 1 && form.has('suspendido');
  const next = {
    id: current?.id ?? Math.max(...list.map(a => a.id)) + 1, nombre, apellido, email, suspendido,
    hash: password ? salt + ':' + scryptSync(password, salt, 32).toString('hex') : current!.hash,
    version: (current?.version ?? 0) + Number(!current || !!password || suspendido !== current.suspendido),
    permisosEstadistica: id === 1 || form.has('permisosEstadistica'),
    permisosCliente: id === 1 || form.has('permisosCliente'),
    permisoEditarWeb: id === 1 || form.has('permisoEditarWeb'),
    permisoEditarAdmin: id === 1 || form.has('permisoEditarAdmin'),
  };
  if (current) Object.assign(current, next);
  else list.push(next);
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const temp = file + '.' + salt;
  writeFileSync(temp, JSON.stringify(list), { mode: 0o600 });
  renameSync(temp, file);
  return '';
}

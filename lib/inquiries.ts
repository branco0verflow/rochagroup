import { randomUUID } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { getVehiculo } from '@/data/vehicles';
import { browserDemo } from './browser-demo';

const directory = join(process.cwd(), '.rocha-data');
const file = join(directory, 'inquiries.jsonl');

export function saveInquiry(form: FormData) {
  const field = (key: string) => String(form.get(key) ?? '').trim();
  const vehicle = getVehiculo(field('vehicle'));
  const name = field('name'), phone = field('phone'), message = field('message');
  if (!vehicle) return 'No encontramos el vehículo. Recargá la página.';
  if (field('contactConsent') !== 'yes') return 'Aceptá el contacto de un asesor para enviar la consulta.';
  if (name.length > 100 || !/\p{L}.*\s+.*\p{L}/u.test(name)) return 'Ingresá tu nombre y apellido.';
  if (phone.length > 30 || !/^\+?[\d ()-]+$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g, '')))
    return 'Revisá el número de teléfono.';
  if (message.length > 1000) return 'El mensaje debe tener hasta 1000 caracteres.';

  const date = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Montevideo' }).format(new Date());
  const row = {
    id: randomUUID(), date, month: date.slice(6) + '-' + date.slice(3, 5),
    name, message, contactConsent: true, brand: vehicle.marca, model: vehicle.modelo, version: vehicle.version,
    price: vehicle.precio?.toLocaleString('es-UY') ?? '',
    tracking: { phone, state: 'Pendiente', seller: '', result: '' },
  };
  if (browserDemo) return row;
  mkdirSync(directory, { recursive: true });
  appendFileSync(file, JSON.stringify(row) + '\n', { mode: 0o600 });
  return null;
}

export function readInquiries() {
  if (browserDemo || !existsSync(file)) return [];
  return readFileSync(file, 'utf8').split('\n').filter(Boolean).reverse().map(line => JSON.parse(line));
}

import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';

export type Expense = {
  id: string;
  month: string;
  category: 'general' | 'new' | 'used';
  currency: 'UYU' | 'USD';
  cents: number;
  reason: string;
};

const directory = join(process.cwd(), '.rocha-data');
const file = join(directory, 'expenses.json');
export function currentMonth() {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/Montevideo', year: 'numeric', month: '2-digit',
  }).format(new Date());
}

function write(rows: Expense[]) {
  mkdirSync(directory, { recursive: true });
  const temp = file + '.' + randomUUID();
  writeFileSync(temp, JSON.stringify(rows), { mode: 0o600 });
  renameSync(temp, file);
}

export function expenses(): Expense[] {
  if (existsSync(file)) return JSON.parse(readFileSync(file, 'utf8'));
  const month = currentMonth();
  const sample = (category: Expense['category'], amount: number, reason: string, currency: Expense['currency'] = 'UYU'): Expense =>
    ({ id: randomUUID(), month, category, currency, cents: amount * 100, reason });
  const rows = [
    sample('general', 1500, 'llaveros y stickers'),
    sample('general', 2500, 'hojas A4'),
    sample('new', 1500, 'Traslados chofer 0km'),
    sample('new', 210, 'Alfombras', 'USD'),
    sample('used', 3500, 'pulida de foco de Oroch LAE 1849'),
    sample('used', 750, 'Alfombras'),
  ];
  write(rows);
  return rows;
}

export function saveExpense(data: FormData) {
  const field = (key: string) => String(data.get(key) ?? '');
  const month = field('month'), category = field('category'), currency = field('currency');
  const reason = field('reason'), amount = field('amount').trim(), id = field('id');
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month) || month > currentMonth()) return 'Mes inválido.';
  if (category !== 'general' && category !== 'new' && category !== 'used') return 'Categoría inválida.';
  if (currency !== 'UYU' && currency !== 'USD') return 'Moneda inválida.';
  if (!reason.trim() || Array.from(reason).length > 50) return 'Ingresá un motivo de hasta 50 caracteres.';
  const [units, fraction = ''] = amount.split(/[.,]/);
  const cents = Number(units + fraction.padEnd(2, '0'));
  if (!/^\d+([.,]\d{1,2})?$/.test(amount) || !Number.isSafeInteger(cents) || cents <= 0)
    return 'Ingresá un monto positivo, sin separador de miles y con hasta dos decimales.';
  const rows = expenses();
  const item: Expense = { id: id || randomUUID(), month, category, currency, reason: reason.trim(), cents };
  if (id) {
    const index = rows.findIndex(row => row.id === id && row.month === month && row.category === category);
    if (index < 0) return 'No encontramos el gasto. Actualizá la página.';
    rows[index] = item;
  } else rows.unshift(item);
  write(rows);
  return null;
}

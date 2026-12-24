import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { browserDemo } from '@/lib/browser-demo';
import { updateExpense } from './updateExpense';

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
  if (!browserDemo && existsSync(file)) return JSON.parse(readFileSync(file, 'utf8'));
  const month = currentMonth();
  const sample = (category: Expense['category'], amount: number, reason: string, currency: Expense['currency'] = 'UYU'): Expense =>
    ({ id: 'demo-' + category + '-' + amount, month, category, currency, cents: amount * 100, reason });
  const rows = [
    sample('general', 1500, 'llaveros y stickers'),
    sample('general', 2500, 'hojas A4'),
    sample('new', 1500, 'Traslados chofer 0km'),
    sample('new', 210, 'Alfombras', 'USD'),
    sample('used', 3500, 'pulida de foco de Oroch LAE 1849'),
    sample('used', 750, 'Alfombras'),
  ];
  return rows;
}

export function saveExpense(data: FormData) {
  if (browserDemo) return 'La demo solo admite cambios locales.';
  const rows = expenses();
  const error = updateExpense(data, rows, currentMonth());
  if (!error) write(rows);
  return error;
}

import type { Expense } from './store';

export function updateExpense(data: FormData, rows: Expense[], current: string) {
  const field = (key: string) => String(data.get(key) ?? '');
  const month = field('month'), category = field('category'), currency = field('currency');
  const reason = field('reason'), amount = field('amount').trim(), id = field('id');
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month) || month > current) return 'Mes inválido.';
  if (category !== 'general' && category !== 'new' && category !== 'used') return 'Categoría inválida.';
  if (currency !== 'UYU' && currency !== 'USD') return 'Moneda inválida.';
  if (!reason.trim() || Array.from(reason).length > 50) return 'Ingresá un motivo de hasta 50 caracteres.';
  const [units, fraction = ''] = amount.split(/[.,]/);
  const cents = Number(units + fraction.padEnd(2, '0'));
  if (!/^\d+([.,]\d{1,2})?$/.test(amount) || !Number.isSafeInteger(cents) || cents <= 0)
    return 'Ingresá un monto positivo, sin separador de miles y con hasta dos decimales.';
  const item: Expense = { id: id || crypto.randomUUID(), month, category, currency, reason: reason.trim(), cents };
  if (id) {
    const index = rows.findIndex(row => row.id === id && row.month === month && row.category === category);
    if (index < 0) return 'No encontramos el gasto. Actualizá la página.';
    rows[index] = item;
  } else rows.unshift(item);
  return null;
}

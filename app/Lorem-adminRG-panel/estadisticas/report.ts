import { today, type Sale } from '../clientes/sales';
import { matchesUnit } from '../clientes/stockSales';
import { demoRows, incoming, readVehicles, type Kind } from '../stock/vehicles';

export function offset(month: string, delta: number) {
  const date = new Date(month + '-01T00:00:00Z');
  date.setUTCMonth(date.getUTCMonth() + delta);
  return date.toISOString().slice(0, 7);
}

export function label(month: string, short = false) {
  return new Intl.DateTimeFormat('es-UY', {
    timeZone: 'UTC', month: short ? 'short' : 'long', year: short ? '2-digit' : 'numeric',
  }).format(new Date(month + '-01'));
}

export const amounts = {
  price: 'Precio de venta', discount: 'Descuento', expenses: 'Gastos', cost: 'Precio de costo',
};
export type Amounts = Pick<Sale, keyof typeof amounts>;
export const currency = (cents: number) => 'U$S ' + (cents / 100).toLocaleString('es-UY', { maximumFractionDigits: 2 });
export const cents = (value?: string) => Math.round(Number(value || 0) * 100);

export function profit(sale: Amounts) {
  if (!sale.price || !sale.cost) return null;
  return cents(sale.price) - cents(sale.discount) - cents(sale.expenses) - cents(sale.cost);
}

export function report(sales: Sale[], month: string) {
  const months = Array.from({ length: 6 }, (_, i) => offset(month, i - 5));
  const bars = months.map(key => ({ key, count: sales.filter(s => s.date.startsWith(key + '-')).length }));
  const rows = sales.filter(s => s.date.startsWith(month + '-')).sort((a, b) => b.date.localeCompare(a.date));
  const sellers = new Map<number, { name: string; count: number }>();
  let revenue = 0, discounts = 0, gain = 0, missingPrice = 0, incomplete = 0;
  let expenses = 0, totalDiscounts = 0, costs = 0;
  for (const row of rows) {
    expenses += cents(row.expenses);
    totalDiscounts += cents(row.discount);
    costs += cents(row.cost);
    const { id, name } = row.seller;
    sellers.set(id, { name, count: (sellers.get(id)?.count ?? 0) + 1 });
    if (row.price) {
      revenue += cents(row.price);
      discounts += cents(row.discount);
    } else missingPrice++;
    const result = profit(row);
    if (result === null) incomplete++;
    else gain += result;
  }
  return {
    expenses, totalDiscounts, costs,
    rows, bars, difference: rows.length - bars[4].count, revenue, discounts, gain, missingPrice, incomplete,
    sellers: Array.from(sellers.values()).sort((a, b) => b.count - a.count),
  };
}

// El stock local no tiene historial mensual. Excluir ventas activas y separar las próximas incorporaciones.
export function inventory(sales: Sale[]) {
  function unsold(kind: Kind) {
    return readVehicles('rocha.demo.stock.v1.' + kind, demoRows(kind, today()))
      .filter(row => !sales.some(sale => matchesUnit(sale, kind, row)));
  }
  const units = unsold('new');
  const upcoming = units.filter(row => row.fields.Estado === incoming).length;
  return { fresh: units.length - upcoming, upcoming, used: unsold('used').length };
}

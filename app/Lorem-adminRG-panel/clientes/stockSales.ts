import { demoRows, readVehicles, type Kind, type Vehicle } from '../stock/vehicles';
import { readSales, storage, today, type Sale } from './sales';

export function stockKey(kind: Kind, row: Vehicle) {
  return kind + ':' + (row.uid || row.id);
}

export function matchesUnit(sale: Sale, kind: Kind, row: Vehicle) {
  if (sale.stockKey) return sale.stockKey === stockKey(kind, row);
  if (!sale.reference || (sale.condition === 'Usado') !== (kind === 'used')) return false;
  const identifier = kind === 'used' ? 'Matrícula' : 'Chasis';
  const value = row.fields[identifier];
  return !!value && sale.reference.endsWith(' · ' + identifier + ' ' + value);
}

// POST /sales/{id}/cancel debe cancelar la venta y liberar su unidad en una misma transacción.
export function cancelSale(saved: Sale) {
  const sales = readSales();
  const sale = sales.find(s => s.id === saved.id);
  if (!sale || JSON.stringify(sale) !== JSON.stringify(saved)) {
    throw new Error('La venta cambió. Volvé al listado y abrila de nuevo.');
  }
  const remaining = sales.filter(s => s.id !== sale.id);
  let rollback: (() => void) | undefined;
  if (sale.reference || sale.stockKey) {
    const kind = sale.condition === 'Usado' ? 'used' : 'new';
    const key = 'rocha.demo.stock.v1.' + kind;
    const previous = localStorage.getItem(key);
    const rows = readVehicles(key, demoRows(kind, today()));
    const matches = rows.filter(row => matchesUnit(sale, kind, row));
    if (matches.length !== 1) throw new Error('No se pudo identificar una única unidad en Stock. Revisá la matrícula o el chasis antes de cancelar.');
    if (remaining.some(s => matchesUnit(s, kind, matches[0]))) {
      throw new Error('Hay otra venta asociada a esta unidad. Revisá ambas ventas antes de liberarla.');
    }
    if (matches[0].fields.Estado !== 'Disponible') {
      matches[0].fields.Estado = 'Disponible';
      localStorage.setItem(key, JSON.stringify(rows));
      rollback = () => previous === null ? localStorage.removeItem(key) : localStorage.setItem(key, previous);
    }
  }
  try {
    localStorage.setItem(storage, JSON.stringify(remaining));
  } catch (error) {
    rollback?.();
    throw error;
  }
  return remaining;
}

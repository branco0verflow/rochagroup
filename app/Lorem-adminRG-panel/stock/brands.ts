import { demoRows, prices, type Vehicle } from './vehicles';

const key = 'rocha.demo.brands.v1';
const clean = (name: string) => name.trim().replace(/\s+/g, ' ');
const identity = (name: string) => clean(name).toUpperCase();

function savedBrands(): string[] {
  return JSON.parse(localStorage.getItem(key) ?? '[]');
}

export function listBrands(today: string, current = '') {
  const names = new Map<string, string>();
  function include(name: string) {
    if (name && !names.has(identity(name))) names.set(identity(name), name);
  }
  include(current);
  savedBrands().forEach(include);
  for (const kind of ['prices', 'new', 'used'] as const) {
    const initial = kind === 'prices' ? prices : demoRows(kind, today);
    const saved: Vehicle[] = JSON.parse(localStorage.getItem('rocha.demo.stock.v1.' + kind) ?? '[]');
    for (const row of [...initial, ...saved]) include(row.fields.Marca);
  }
  return [...names.values()].sort((a, b) => a.localeCompare(b, 'es'));
}

export function createBrand(input: string, today: string) {
  const name = clean(input);
  if (!name) return { error: 'Ingresá el nombre de la marca.' };
  if (listBrands(today).some(item => identity(item) === identity(name))) {
    return { error: 'Esa marca ya existe.' };
  }
  localStorage.setItem(key, JSON.stringify([...savedBrands(), name]));
  return { name };
}

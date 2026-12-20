export type Kind = 'new' | 'used';
export type Vehicle = { id: number; uid?: string; fields: Record<string, string> };
export const incoming = 'Próximo a ingresar';
export const locations = ['Salón', 'Consignado', 'Depósito'];
export const transmissions = ['autom', 'Manual', 'CVT'];
const common = ['Marca', 'Modelo', 'Versión', 'Trans', 'Color'];
export const columns = {
  prices: ['Marca', 'Modelo', 'Versión', 'Trans', 'Precio', 'Autonomía', 'Tipo', 'Detalle'],
  new: [...common, 'Fecha ingreso', 'Chasis', 'Motor', 'Ubicación', 'Estado'],
  used: [...common, 'Matrícula', 'Año', 'Km', 'Precio', 'Ubicación', 'Combustible'],
};

export const prices = [
  ['BYD', 'Dolphin Mini', 'GS', 'autom', '21990', '380', 'Eléctrico', 'Bono U$S 500 todo Diciembre'],
  ['Chevrolet', 'Onix', 'LT 1.0', 'Manual', '18990', '650', 'Nafta', ''],
  ['Fiat', 'Strada', 'Freedom', 'Manual', '24900', '620', 'Nafta', ''],
  ['Hyundai', 'HB20', 'Comfort', 'Manual', '19990', '610', 'Nafta', 'Primer service incluido'],
  ['Renault', 'Kwid', 'E-Tech', 'autom', '20990', '290', 'Eléctrico', ''],
  ['Toyota', 'Corolla', 'Hybrid SEG', 'CVT', '37900', '900', 'Híbrido', ''],
  ['Toyota', 'Hilux', 'SRV 4x4', 'autom', '56900', '850', 'Diésel', 'Bono U$S 1.000 por entrega de usado'],
  ['Volkswagen', 'Polo', 'Track', 'Manual', '19900', '640', 'Nafta', ''],
].map((values, index) => ({
  id: index + 1,
  fields: Object.fromEntries(columns.prices.map((key, i) => [key, values[i]])),
}));

// GET /stock por condición y marca, o GET /prices para versiones 0 km. Los usados comparten una sola fuente.
export function readVehicles(storage: string, initial: Vehicle[]) {
  const saved = localStorage.getItem(storage);
  if (!saved) return initial;
  const stored: Vehicle[] = JSON.parse(saved);
  return stored.map(row => {
    if (!row.fields.Trans && storage.endsWith('.prices')) {
      const demo = initial.find(item => !row.uid && item.id === row.id &&
        ['Marca', 'Modelo', 'Versión'].every(key => item.fields[key] === row.fields[key]));
      row.fields.Trans = demo?.fields.Trans ?? '';
    } else if (!row.fields.Trans) {
      const identifier = storage.endsWith('.used') ? 'Matrícula' : 'Chasis';
      const demo = initial.find(item => [identifier, 'Marca', 'Modelo', 'Versión'].every(key => item.fields[key] === row.fields[key]));
      row.fields.Trans = demo?.fields.Trans ?? '';
    }
    if (storage.endsWith('.used') && !row.fields.Combustible) {
      const demo = initial.find(item => item.fields.Matrícula === row.fields.Matrícula && item.fields.Modelo === row.fields.Modelo);
      row.fields.Combustible = demo?.fields.Combustible ?? 'Sin especificar';
    }
    const location = row.fields['Ubicación'];
    if (location !== 'Patio' && location !== 'En tránsito') return row;
    const sample = initial.find(item => item.id === row.id);
    const replacement = sample?.fields['Ubicación'] ?? (location === 'Patio' ? 'Salón' : 'Depósito');
    return { ...row, fields: { ...row.fields, 'Ubicación': replacement } };
  });
}

export function days(today: string, date: string) {
  return Math.max(0, (Date.parse(today) - Date.parse(date)) / 86400000);
}

export function demoRows(kind: Kind, today: string): Vehicle[] {
  const date = (age: number) => new Date(Date.parse(today) - age * 86400000).toISOString().slice(0, 10);
  const models = [
    ['Chevrolet', 'Onix', 'LT 1.0', 'Blanco'],
    ['Fiat', 'Strada', 'Freedom', 'Plata'],
    ['Renault', 'Kwid', 'Intens', 'Rojo'],
    ['Volkswagen', 'Polo', 'Track', 'Gris'],
    ['Chevrolet', 'Tracker', 'Premier AT', 'Azul'],
    ['Hyundai', 'HB20', 'Comfort', 'Negro'],
    ['Toyota', 'Corolla', 'XEI CVT', 'Blanco'],
    ['Nissan', 'Kicks', 'Advance', 'Plata'],
    ['Fiat', 'Mobi', 'Like', 'Rojo'],
    ['Peugeot', '208', 'Allure', 'Azul'],
    ['Renault', 'Duster', 'Iconic', 'Gris'],
    ['Suzuki', 'Swift', 'GL', 'Blanco'],
    ['Volkswagen', 'Nivus', 'Highline', 'Negro'],
    ['Chevrolet', 'Montana', 'LTZ', 'Plata'],
    ['Toyota', 'Hilux', 'SRV 4x4', 'Blanco'],
  ];
  const used = [
    ['Chevrolet', 'Joy', '1.0 LS', 'Blanco', 'DEMO 01', '2021', '58400', '11900', 'Salón'],
    ['Volkswagen', 'Gol', 'Trendline', 'Gris', 'DEMO 02', '2019', '85700', '10900', 'Consignado'],
    ['Toyota', 'Corolla', 'XEI CVT', 'Plata', 'DEMO 03', '2022', '42300', '24900', 'Salón'],
    ['Fiat', 'Uno', 'Way', 'Rojo', 'DEMO 04', '2018', '96300', '8900', 'Salón'],
    ['Nissan', 'Versa', 'Advance', 'Azul', 'DEMO 05', '2023', '31500', '17900', 'Salón'],
    ['Renault', 'Oroch', 'Dynamique', 'Negro', 'DEMO 06', '2020', '71200', '16500', 'Depósito'],
  ];
  const gearbox = kind === 'used'
    ? ['Manual', 'Manual', 'CVT', 'Manual', 'autom', 'Manual']
    : ['Manual', 'Manual', 'Manual', 'Manual', 'autom', 'Manual', 'CVT', 'CVT', 'Manual', 'autom', 'CVT', 'Manual', 'autom', 'autom', 'autom'];
  const rows = kind === 'used' ? used.map(row => [...row, 'Nafta']) : models.map((model, i) => [
    ...model, date(38 - i * 3), `DEMO-CH${101+i}`, `DEMO-M${201+i}`,
    i >= 13 ? 'Depósito' : [1, 4, 7].includes(i) ? 'Consignado' : 'Salón',
    i >= 13 ? incoming : 'Disponible',
  ]);
  return rows.map(([brand, model, version, ...rest], i) => {
    const row = [brand, model, version, gearbox[i], ...rest];
    return {
    id: i + 1,
    fields: {
      'Fecha ingreso': date(5 + i * 7),
      ...Object.fromEntries(columns[kind].map((key, j) => [key, row[j]])),
    },
    };
  });
}

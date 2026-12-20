export type Seller = { id: number; name: string };
export type Sale = {
  id: string;
  date: string;
  delivery?: 'Pendiente' | 'Entregado';
  expectedDelivery?: string;
  customer: string;
  phone: string;
  seller: Seller;
  condition: '0 km' | 'Usado';
  brand: string;
  model: string;
  version?: string;
  year: string;
  reference?: string;
  stockKey?: string;
  price?: string;
  cost?: string;
  discount?: string;
  expenses?: string;
  discountReason?: string;
  expensesReason?: string;
};

export const storage = 'rocha.demo.sales.v1';
export const today = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Montevideo' }).format(new Date());
export const money = (value: string) => 'U$S ' + Number(value).toLocaleString('es-UY');
export const normalize = (value: string) => value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ');

export function customers(sales: Sale[]) {
  const groups = new Map<string, Sale[]>();
  for (const sale of sales) {
    const phone = sale.phone.replace(/\D/g, '').replace(/^598/, '0');
    const key = normalize(sale.customer) + ':' + phone;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(sale);
  }
  return Array.from(groups.values());
}

const demoDelivery = '2027-02-02';
export const samples: Sale[] = [
  { id: 'a', date: '2026-12-12', customer: 'Ana Pereira', phone: '099 000 101', seller: { id: 1, name: 'Martin Rocha' },
    brand: 'Toyota', model: 'Corolla', version: 'Hybrid SEG', condition: '0 km', year: '2026', price: '37900', discount: '500',
    delivery: 'Pendiente', expectedDelivery: demoDelivery },
  { id: 'b', date: '2026-12-09', customer: 'Rodrigo Santos', phone: '099 000 102', seller: { id: 2, name: 'Marcos Aldave' },
    brand: 'Renault', model: 'Duster', condition: 'Usado', year: '2021', price: '16800', expenses: '250', delivery: 'Entregado' },
  { id: 'c', date: '2026-12-07', customer: 'Joaquín Torres', phone: '099 000 007', seller: { id: 3, name: 'Lautaro Diaz' },
    brand: 'Volkswagen', model: 'Polo Track', condition: '0 km', year: '2026', price: '19900', delivery: 'Entregado' },
];

// GET /sales usa mes y filtros. El panel consulta /deliveries sin limitar el mes de venta.
export function readSales(): Sale[] {
  const rows: Sale[] = JSON.parse(localStorage.getItem(storage) || 'null') ?? samples;
  return rows.filter(s => !(s.id === 'd' && s.date === '2024-05-18' && s.customer === 'Ana Pereira'))
    .map(s => {
      const demo = s.id === 'a' && s.date === '2026-12-12' && s.customer === 'Ana Pereira' && s.brand === 'Toyota';
      if (demo && (!s.delivery || (s.delivery === 'Pendiente' && s.expectedDelivery === '2026-12-18'))) {
        return { ...s, delivery: 'Pendiente', expectedDelivery: demoDelivery };
      }
      return s;
    });
}

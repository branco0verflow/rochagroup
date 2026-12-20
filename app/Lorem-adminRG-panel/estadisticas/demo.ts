import { readSales, storage, type Sale } from '../clientes/sales';

// Solo para el informe. Un mes con ventas registradas reemplaza sus ejemplos completos.
const demoKey = 'rocha.demo.statistics.history.v1';
const sellers = ['Martin Rocha', 'Marcos Aldave', 'Lautaro Diaz'];

function sample(date: string, sellerId: number, brand: string, model: string, condition: Sale['condition'], price: string, cost: string): Sale {
  return {
    id: 'stats-demo-' + date, date, brand, model, condition, price, cost,
    year: condition === '0 km' ? '2026' : '2022',
    seller: { id: sellerId, name: sellers[sellerId - 1] },
    customer: 'Cliente de ejemplo', phone: '', delivery: 'Entregado',
  };
}

const history = [
  sample('2026-10-05', 1, 'Chevrolet', 'Onix', '0 km', '18990', '16500'),
  sample('2026-10-11', 2, 'Renault', 'Duster', 'Usado', '16900', '14400'),
  sample('2026-10-19', 3, 'Fiat', 'Strada', '0 km', '24900', '21700'),
  sample('2026-10-27', 1, 'Volkswagen', 'Polo', '0 km', '19900', '17100'),
  sample('2026-11-03', 2, 'Toyota', 'Corolla', '0 km', '37900', '32800'),
  sample('2026-11-08', 3, 'Nissan', 'Versa', 'Usado', '17500', '14900'),
  sample('2026-11-13', 1, 'BYD', 'Dolphin Mini', '0 km', '21990', '19200'),
  sample('2026-11-17', 2, 'Hyundai', 'HB20', '0 km', '19990', '17600'),
  sample('2026-11-22', 1, 'Chevrolet', 'Joy', 'Usado', '11900', '9600'),
  sample('2026-11-28', 2, 'Toyota', 'Hilux', '0 km', '56900', '50500'),
];

const isSample = (sale: Sale) => history.some(item => item.id === sale.id);

export function readReportSales() {
  const sales = readSales();
  const months = new Set(sales.map(s => s.date.slice(0, 7)));
  const saved: Sale[] = JSON.parse(localStorage.getItem(demoKey) || '[]');
  const examples = history.filter(s => !months.has(s.date.slice(0, 7)))
    .map(s => saved.find(item => item.id === s.id) ?? s);
  return [...sales, ...examples];
}

export function saveReportSales(sales: Sale[], edited: Sale) {
  if (isSample(edited)) {
    const saved: Sale[] = JSON.parse(localStorage.getItem(demoKey) || '[]');
    localStorage.setItem(demoKey, JSON.stringify([...saved.filter(item => item.id !== edited.id), edited]));
  } else {
    localStorage.setItem(storage, JSON.stringify(sales.filter(s => !isSample(s))));
  }
}

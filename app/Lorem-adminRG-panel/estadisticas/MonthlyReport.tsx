import { today } from '../clientes/sales';
import { cents, currency, label, profit, type report } from './report';
import styles from './report.module.css';

const date = (value: string) => value.split('-').reverse().join('/');
const amount = (value?: string) => value ? currency(cents(value)) : '—';

export default function MonthlyReport({ month, summary }: { month: string; summary: ReturnType<typeof report> }) {
  const { rows, sellers, difference, revenue, expenses, totalDiscounts, costs, gain, incomplete, missingPrice } = summary;
  const fresh = rows.filter(row => row.condition === '0 km').length;
  const missingCost = rows.filter(row => !row.cost).length;
  const totals = [
    ['Vehículos vendidos', rows.length],
    [missingPrice ? 'Ingreso bruto parcial' : 'Ingreso bruto', rows.length && missingPrice === rows.length ? '—' : currency(revenue)],
    [incomplete ? 'Rentabilidad parcial' : 'Rentabilidad', rows.length && incomplete === rows.length ? '—' : currency(gain)],
    ['Gastos del mes', currency(expenses)],
    ['Descuentos', currency(totalDiscounts)],
    ['Costos registrados', rows.length && missingCost === rows.length ? '—' : currency(costs)],
  ];
  return <article className={styles.report}>
    <div className={styles.heading}>
      <strong>Rocha Group Automóviles</strong>
      <span>Demo · Emisión {date(today())}</span>
    </div>
    <h1>Reporte de ventas · {label(month)}</h1>
    <p>{fresh} de 0 km · {rows.length - fresh} usados · Variación frente al mes anterior {difference > 0 ? '+' : ''}{difference} unidades</p>
    <dl>{totals.map(([title, value]) => <div key={title}><dt>{title}</dt><dd>{value}</dd></div>)}</dl>
    {!!incomplete && <p className={styles.warning}>
      <b>Datos pendientes.</b> La rentabilidad incluye {rows.length - incomplete} de {rows.length} ventas.
      {' '}Sin precio de venta · {missingPrice}. Sin precio de costo · {missingCost}.
    </p>}
    {rows.length ? <>
      <h2>Ventas por vendedor</h2>
      <div className={styles.sellers}>{sellers.map(({ name, count }, i) =>
        <span key={i}>{name} · <b>{count}</b> ({Math.round(100 * count / rows.length)} %)</span>)}</div>
      <h2>Detalle de las operaciones</h2>
      <table>
        <thead><tr><th>Vehículo y fecha</th><th>Vendedor</th><th>Venta</th><th>Descuento</th><th>Gastos</th><th>Costo</th><th>Rentabilidad</th></tr></thead>
        <tbody>{rows.map(row => {
          const result = profit(row);
          return <tr key={row.id}>
            <td><b>{row.brand} {row.model} {row.version}</b><br/>{row.condition} · {date(row.date)}</td>
            <td>{row.seller.name}</td>
            <td>{amount(row.price)}</td><td>{amount(row.discount || '0')}</td><td>{amount(row.expenses || '0')}</td>
            <td>{amount(row.cost)}</td><td><b>{result === null ? 'Pendiente' : currency(result)}</b></td>
          </tr>;
        })}</tbody>
      </table>
      <p className={styles.note}>Importes en dólares estadounidenses. El ingreso bruto suma los precios de venta registrados. Gastos y descuentos incluyen todas las ventas del mes y se toman como cero si están vacíos. El guion indica un dato faltante.</p>
      <p>Rentabilidad por vehículo = precio de venta − gastos − descuentos − precio de costo.</p>
    </> : <p>No hay ventas registradas en este mes.</p>}
  </article>;
}

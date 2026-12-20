import { CircleCheck, Target, Trophy } from 'lucide-react';

// GET /goals?month=AAAA-MM devolvería sellerId, name, sold y target por vendedor.
const demoGoals = [
  { name: 'Marcos', sold: 4, target: 4 },
  { name: 'Martín', sold: 4, target: 3 },
];

export function Goal({ name, sold, target }: typeof demoGoals[number]) {
  const progress = Math.min(sold / target, 1);
  const remaining = target - sold;
  const Icon = remaining > 0 ? Target : remaining === 0 ? CircleCheck : Trophy;
  const status = remaining > 0 ? 'En progreso' : remaining === 0 ? 'Objetivo logrado' : 'Superado';
  return (
    <article className="flex flex-wrap items-center justify-center gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:justify-start sm:gap-7">
      <div className="relative grid size-32 shrink-0 place-items-center rounded-full bg-emerald-50/60">
        <svg aria-hidden="true" className="absolute inset-0 size-full -rotate-90" viewBox="0 0 120 120" fill="none" strokeWidth="9">
          <circle cx="60" cy="60" r="54" stroke="#e2e8f0" />
          {sold > 0 && <circle cx="60" cy="60" r="54" stroke="#059669" pathLength="100"
            strokeDasharray="100" strokeDashoffset={100 * (1 - progress)} strokeLinecap="round" />}
        </svg>
        <h3 className="text-center text-sm font-semibold text-slate-700">
          {name}
          <span className="block text-4xl font-bold tracking-tight text-emerald-900">{sold}</span>
          <span className="text-xs font-normal">{sold === 1 ? 'venta' : 'ventas'}</span>
        </h3>
      </div>
      <div className="text-center sm:text-left">
        <p className="text-sm font-medium text-slate-600">Meta mensual de {target} ventas</p>
        <p className="my-2 text-2xl font-bold text-slate-900">{Math.round(sold / target * 100)} %</p>
        <p className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold ${remaining > 0 ? 'bg-blue-50 text-blue-800' : 'bg-emerald-100 text-emerald-900'}`}>
          <Icon size={16} aria-hidden="true" />{status}
        </p>
      </div>
    </article>
  );
}

export default function SalesGoals() {
  return (
    <section aria-labelledby="goals-title">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h2 id="goals-title" className="text-xl font-medium tracking-tight">Objetivos</h2>
        <span className="text-sm text-slate-600">Datos de ejemplo</span>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {demoGoals.map(goal => <Goal key={goal.name} {...goal} />)}
      </div>
    </section>
  );
}

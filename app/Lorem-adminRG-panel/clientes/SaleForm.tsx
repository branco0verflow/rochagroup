import { useRef, useState, type FormEvent } from 'react';
import { demoRows, readVehicles, type Kind, type Vehicle } from '../stock/vehicles';
import { normalize, today, type Sale, type Seller } from './sales';
import styles from './sale.module.css';
import { matchesUnit, stockKey } from './stockSales';
import { readSales } from './sales';

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

function fieldError(input: Control) {
  const { name, value, validity } = input;
  if (validity.valid) return '';
  if (name === 'phone') {
    if (!value.trim()) return 'Ingresá el teléfono del cliente.';
    if (/[^0-9+ ().-]/.test(value)) return 'El teléfono no admite letras ni otros símbolos. Ejemplo: 099 123 456.';
    return 'Ingresá un teléfono de 6 a 15 dígitos.';
  }
  if (name === 'customer') return 'Ingresá el nombre y el apellido del cliente.';
  if (name === 'source') return 'Elegí si el vehículo está en stock o si vas a ingresar sus datos.';
  if (name === 'stockBrand') return 'Ingresá una marca para buscar en stock.';
  if (name === 'unit') return 'Seleccioná un vehículo de la lista.';
  if (name === 'brand') return 'Ingresá la marca del vehículo.';
  if (name === 'model') return 'Ingresá el modelo del vehículo.';
  if (name === 'delivery') return 'Seleccioná si la entrega está pendiente o ya se realizó.';
  if (name === 'expectedDelivery') return validity.rangeUnderflow
    ? 'La entrega no puede ser anterior a la venta.' : 'Seleccioná la fecha prevista de entrega.';
  if (name === 'year' && input instanceof HTMLInputElement) return `Ingresá un año entre ${input.min} y ${input.max}.`;
  if (validity.badInput) return 'Ingresá un importe numérico.';
  if (validity.rangeUnderflow) return 'El importe no puede ser negativo.';
  if (validity.stepMismatch) return 'Usá hasta dos decimales.';
  return input.validationMessage;
}

function reference(row: Vehicle) {
  const f = row.fields;
  return [f.Color, f.Matrícula ? 'Matrícula ' + f.Matrícula : 'Chasis ' + f.Chasis].join(' · ');
}

export default function SaleForm({ sellers, actor, customer, save, cancel, remove, error }: {
  remove: () => void;
  sellers: Seller[]; actor: number; customer: Partial<Sale>; save: (sale: Sale) => void; cancel: () => void; error: string;
}) {
  const editing = Boolean(customer.id);
  const confirmation = useRef<HTMLDialogElement>(null);
  const [delivery, setDelivery] = useState(customer.delivery ?? '');
  const [expected, setExpected] = useState(customer.expectedDelivery ?? '');
  const available = customer.seller && !sellers.some(s => s.id === customer.seller?.id) ? [...sellers, customer.seller] : sellers;
  const [sellerId, setSellerId] = useState(customer.seller?.id ?? actor);
  const seller = available.find(s => s.id === sellerId)!;
  const [source, setSource] = useState(customer.reference ? 'original' : editing ? 'manual' : '');
  const [kind, setKind] = useState<Kind>(customer.condition === 'Usado' ? 'used' : 'new');
  const [unit, setUnit] = useState('');
  const [stock, setStock] = useState<Vehicle[]>([]);
  const [brand, setBrand] = useState('');
  const [searched, setSearched] = useState(false);
  const [failed, setFailed] = useState(false);
  const year = today().slice(0, 4);
  const manual = source === 'manual';
  const selected = stock.find(row => String(row.id) === unit);
  const original = source === 'original';

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [attempted, setAttempted] = useState(false);
  function feedback(name: string) {
    return errors[name] && <span id={name + '-error'} className={styles.message}>{errors[name]}</span>;
  }
  function validation(name: string) {
    return { 'aria-invalid': !!errors[name], 'aria-describedby': errors[name] ? name + '-error' : undefined };
  }
  function checkField(target: EventTarget, blur = false) {
    if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement)) return;
    const name = target.name;
    if (!name || (!blur && !attempted && !errors[name] && name !== 'phone')) return;
    const message = fieldError(target);
    setErrors(previous => ({ ...previous, [name]: message }));
  }

  function resetSearch() {
    setErrors(previous => ({ ...previous, source: '', brand: '', model: '', year: '', stockBrand: '', unit: '' }));
    setStock([]);
    setSearched(false);
    setUnit('');
  }

  function search() {
    const term = normalize(brand);
    if (!term) {
      setErrors(previous => ({ ...previous, stockBrand: 'Ingresá una marca para buscar en stock.' }));
      return;
    }
    setErrors(previous => ({ ...previous, stockBrand: '', unit: '' }));
    setUnit('');
    setSearched(true);
    try {
      const otherSales = readSales().filter(s => s.id !== customer.id);
      setStock(readVehicles('rocha.demo.stock.v1.' + kind, demoRows(kind, today()))
        .filter(row => normalize(row.fields.Marca).includes(term) && !otherSales.some(s => matchesUnit(s, kind, row))));
      setFailed(false);
    } catch { setStock([]); setFailed(true); }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const issues: Record<string, string> = {};
    let first: Control | undefined;
    for (const input of Array.from(event.currentTarget.elements)) {
      if (!(input instanceof HTMLInputElement || input instanceof HTMLSelectElement || input instanceof HTMLTextAreaElement)) continue;
      let message = fieldError(input);
      if (input.name === 'stockBrand' && !message && !stock.length) {
        message = searched ? 'Probá otra marca o ingresá los datos manualmente.' : 'Pulsá «Buscar marca» y seleccioná un vehículo.';
      }
      if (message) {
        issues[input.name] = message;
        first ??= input;
      }
    }
    setAttempted(true);
    setErrors(issues);
    if (first) {
      first.focus({ preventScroll: true });
      first.scrollIntoView({ block: 'center' });
      return;
    }
    const data = new FormData(event.currentTarget);
    const read = (key: string) => String(data.get(key) ?? '').trim();
    const f = selected?.fields;
    save({
      id: customer.id ?? crypto.getRandomValues(new Uint32Array(4)).join('-'), date: customer.date ?? today(),
      customer: read('customer'), phone: read('phone'), seller,
      condition: original ? customer.condition! : kind === 'new' ? '0 km' : 'Usado',
      brand: original ? customer.brand! : f?.Marca ?? read('brand'),
      model: original ? customer.model! : f?.Modelo ?? read('model'),
      version: original ? customer.version : f?.['Versión'] ?? read('version'),
      year: original ? customer.year! : manual ? read('year') : f?.Año || year,
      reference: original ? customer.reference : selected ? reference(selected) : undefined,
      stockKey: original ? customer.stockKey : selected ? stockKey(kind, selected) : undefined,
      price: read('price'), discount: read('discount'), expenses: read('expenses'),
      discountReason: read('discountReason'), expensesReason: read('expensesReason'),
      delivery: delivery === 'Pendiente' ? 'Pendiente' : 'Entregado',
      expectedDelivery: delivery === 'Pendiente' ? expected : undefined,
    });
  }

  return <form className={styles.form} noValidate onSubmit={submit}
    onBlur={e => checkField(e.target, true)} onChange={e => checkField(e.target)}>
    {attempted && Object.values(errors).some(Boolean) && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">Revisá los campos marcados en rojo antes de guardar la venta.</p>}
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-2xl font-bold">{editing ? 'Editar venta' : 'Registrar una venta'}</h2>
      <span className="text-xs font-medium text-emerald-800">✓ Campo completo</span>
    </div>
    <section>
      <h3 className="text-blue-800">01 · Cliente y vendedor</h3>
      <div className={styles.fields}>
        <label>Nombre y apellido
          <input name="customer" {...validation('customer')} placeholder="Ej. Ana Pereira" required pattern={'.*\\S+\\s+\\S+.*'} title="Ingresá nombre y apellido" defaultValue={customer.customer}/>{feedback('customer')}
        </label>
        <label>Teléfono
          <input name="phone" {...validation('phone')} type="tel" placeholder="Ej. 099 000 101" required pattern={'(?=(?:\\D*\\d){6,15}\\D*$)[0-9+ .\\(\\)\\-]+'} title="Ingresá un teléfono con 6 a 15 dígitos" defaultValue={customer.phone}/>{feedback('phone')}
        </label>
        <label>Vendedor
          <select required value={sellerId} onChange={e => setSellerId(Number(e.target.value))}>
            {available.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
      </div>
    </section>
    <section>
      <h3 className="text-violet-800">02 · Vehículo vendido</h3>
      <fieldset>
        <legend className="mb-2">¿El vehículo está en stock?</legend>
        <div className="flex flex-wrap gap-3">
          {customer.reference && <label className={styles.choice}>
            <input type="radio" name="source" {...validation('source')} value="original" checked={original} onChange={() => { setSource('original'); resetSearch(); }}/>
            Conservar {customer.brand} {customer.model} {customer.version} · {customer.year} · {customer.reference}
          </label>}
          {['stock', 'manual'].map(key => <label key={key} className={styles.choice}>
            <input type="radio" name="source" {...validation('source')} value={key} required checked={source === key} onChange={() => { setSource(key); resetSearch(); }}/>
            {key === 'stock' ? 'Sí, elegir del stock' : 'No, ingresar datos manualmente'}
          </label>)}
        </div>
        {feedback('source')}
      </fieldset>
      {source && !original && <div className={styles.fields}>
        <label>Condición
          <select value={kind} onChange={e => { setKind(e.target.value as Kind); resetSearch(); }}>
            <option value="new">0 km</option><option value="used">Usado</option>
          </select>
        </label>
        {manual ? <>
          <label>Marca<input name="brand" {...validation('brand')} defaultValue={customer.brand} placeholder="Ej. Chevrolet" required pattern={'.*\\S.*'}/>{feedback('brand')}</label>
          <label>Modelo<input name="model" {...validation('model')} defaultValue={customer.model} placeholder="Ej. Onix" required pattern={'.*\\S.*'}/>{feedback('model')}</label>
          <label>Versión (opcional)<input name="version" defaultValue={customer.version} placeholder="Ej. LT 1.0"/></label>
          <label>Año<input key={kind} name="year" {...validation('year')} type="number" required min="1886" max={Number(year)+1} placeholder="Ej. 2022" defaultValue={customer.year && (customer.condition === 'Usado') === (kind === 'used') ? customer.year : kind === 'new' ? year : ''}/>{feedback('year')}</label>
        </> : <>
          <label>Marca en stock
            <input type="search" name="stockBrand" {...validation('stockBrand')} required pattern={'.*\\S.*'} placeholder="Ej. Toyota" value={brand} onChange={e => { setBrand(e.target.value); resetSearch(); }}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); search(); } }}/>{feedback('stockBrand')}
          </label>
          <button type="button" onClick={search} className="self-end rounded-lg bg-violet-700 p-3 text-white disabled:opacity-50">Buscar marca</button>
          {searched && !!stock.length && <label className="md:col-span-3">Vehículo en stock
          <select name="unit" {...validation('unit')} required value={unit} onChange={e => setUnit(e.target.value)}>
            <option value="">Seleccionar vehículo</option>
            {stock.map(row => <option key={row.id} value={row.id}>
              {[row.fields.Marca, row.fields.Modelo, row.fields['Versión'], row.fields.Año].filter(Boolean).join(' ')} · {reference(row)}
            </option>)}
          </select>
          {feedback('unit')}
          </label>}
          {searched && !stock.length && <p role="status" className="text-amber-800 md:col-span-3">{failed ? 'No se pudo leer el stock.' : 'No hay unidades de esa marca. Podés ingresar los datos manualmente.'}</p>}
        </>}
      </div>}
    </section>
    <section>
      <h3 className="text-amber-800">03 · Importes en U$S <span className="text-sm font-normal text-slate-600">· Opcionales</span></h3>
      <div className={styles.fields}>
        {([['price', 'Precio de venta'], ['discount', 'Descuentos'], ['expenses', 'Gastos']] as const).map(([key, label]) =>
          <div key={key}><label>{label}<input name={key} {...validation(key)} defaultValue={customer[key]} type="number" min="0" step="0.01" placeholder="0,00"/>{feedback(key)}</label>
            {key === 'discount' && <Reason name="discountReason" label="Motivo del descuento" initial={customer.discountReason}/>}
            {key === 'expenses' && <Reason name="expensesReason" label="Motivo de los gastos" initial={customer.expensesReason}/>}
          </div>
        )}
      </div>
    </section>
    <section>
      <h3 className="text-cyan-800">04 · Entrega del vehículo</h3>
      <div className={styles.fields}>
        <label>Estado de entrega
          <select name="delivery" required {...validation('delivery')} value={delivery} onChange={e => {
            setDelivery(e.target.value);
            setErrors(previous => ({ ...previous, expectedDelivery: '' }));
          }}>
            <option value="">Seleccionar estado</option>
            <option value="Pendiente">Pendiente de entrega</option>
            <option value="Entregado">Entregado</option>
          </select>
          {feedback('delivery')}
        </label>
        {delivery === 'Pendiente' && <label>Fecha prevista de entrega
          <input type="date" required name="expectedDelivery" {...validation('expectedDelivery')}
            min={customer.date ?? today()} value={expected} onChange={e => setExpected(e.target.value)}/>
          {feedback('expectedDelivery')}
        </label>}
      </div>
    </section>
    {error && <p role="alert" className="text-red-700">{error}</p>}
    <div className="flex flex-wrap items-center justify-end gap-4">
      <p aria-live="polite" className="mr-auto text-sm text-slate-600">La venta se contará como objetivo a <b>{seller.name}</b>.</p>
      <button type="button" className="rounded-lg border border-slate-300 px-4 py-3" onClick={cancel}>Cancelar</button>
      <button className="rounded-lg bg-emerald-700 px-5 py-3 text-white hover:bg-emerald-800 disabled:opacity-50">{editing ? 'Guardar cambios' : 'Registrar Venta'}</button>
    </div>
    {editing && <div className="border-t border-slate-200 pt-4">
      <button type="button" className="rounded-lg px-3 py-2 text-red-700 hover:bg-red-50" onClick={() => confirmation.current?.showModal()}>
        <span aria-hidden="true">🗑️</span> Cancelar Venta
      </button>
      <dialog ref={confirmation} aria-labelledby="cancel-title" aria-describedby="cancel-message" className="m-auto w-[min(92vw,460px)] rounded-2xl bg-white p-6 text-slate-900 shadow-xl backdrop:bg-slate-900/50">
        <h3 id="cancel-title">Cancelar venta</h3>
        <p className="mb-3">{customer.customer} · {customer.brand} {customer.model} {customer.version}</p>
        <p id="cancel-message" className="font-normal text-slate-700">{customer.reference || customer.stockKey
          ? 'Si cancelás esta venta, el vehículo se mostrará en stock como «Disponible». ¿Estás de acuerdo?'
          : '¿Estás seguro de que querés eliminar esta venta?'}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className="rounded-lg border border-slate-300 px-4 py-2" onClick={e => e.currentTarget.closest('dialog')?.close()}>Cancelar</button>
          <button type="button" className="rounded-lg bg-red-700 px-4 py-2 text-white hover:bg-red-800" onClick={e => {
            e.currentTarget.closest('dialog')?.close();
            remove();
          }}>Confirmar</button>
        </div>
      </dialog>
    </div>}
  </form>;
}

function Reason({ name, label, initial = '' }: { name: string; label: string; initial?: string }) {
  const [text, setText] = useState(initial);
  const count = Array.from(text).length;
  const message = 'Se excede el límite de 100 caracteres.';
  return <label className="mt-3 block">{label}
    <textarea name={name} rows={2} value={text} aria-invalid={count > 100} aria-describedby={name + '-count'}
      className={`mt-1 block w-full rounded-lg border p-2 font-normal ${count > 100 ? 'border-red-600 bg-red-50 text-red-700' : text.trim() ? 'border-emerald-400 bg-emerald-50 text-emerald-800' : 'border-slate-300'}`}
      onChange={e => {
        const value = e.target.value;
        e.target.setCustomValidity(Array.from(value).length > 100 ? message : '');
        setText(value);
      }}/>
    <span id={name + '-count'} aria-live="polite" className={count > 100 ? 'text-red-700' : 'text-xs text-slate-600'}>
      {count}/100 {count > 100 && message}
    </span>
  </label>;
}

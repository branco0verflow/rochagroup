import Link from 'next/link';
import { ArrowUpRight, Fuel, Gauge, Settings2 } from 'lucide-react';
import type { Vehiculo } from '@/data/vehicles';
import { formatPrice } from '@/lib/contact';
export function VehicleCard({vehicle:v}:{vehicle:Vehiculo}){
  const detail = '/vehiculos/' + v.id;
  const metric = v.condicion === 'usado' ? v.kilometraje.toLocaleString('es-UY') + ' km' : v.potencia;
  return <article className="vehicle-card relative flex flex-col">
    <Link className="vehicle-photo" href={detail} aria-label={`Ver ${v.marca} ${v.modelo}`}>
      <img src={v.imagenesColorDefault[0]} alt={`${v.marca} ${v.modelo}`} loading="lazy" width="800" height="450"/>
      <span className="vehicle-tag">{v.condicion === '0km' ? '0 KM' : v.año + ' · USADO'}</span>
    </Link>
    <div className="vehicle-body flex flex-1 flex-col">
      <div className="vehicle-meta"><span>{v.marca.toUpperCase()}</span><span>{[v.tipo, v.año].filter(Boolean).join(' · ')}</span></div>
      <h3><Link href={detail}>{v.modelo}</Link></h3>
      {v.version && <p className="vehicle-version">{v.version}</p>}
      {(v.combustible || v.transmision || metric) && <div className="spec-row">
        {v.combustible && <span><Fuel size={15}/>{v.combustible}</span>}
        {v.transmision && <span><Settings2 size={15}/>{v.transmision}</span>}
        {metric && <span><Gauge size={15}/>{metric}</span>}
      </div>}
      <div className="vehicle-bottom mt-auto">
        <div><span className="price-label">Precio</span><strong>{v.precio == null ? 'A consultar' : formatPrice(v.precio)}</strong></div>
        <Link className="card-cta" href={detail}>Ver detalle <ArrowUpRight size={16}/></Link>
      </div>
    </div>
  </article>;
}

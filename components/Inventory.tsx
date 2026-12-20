'use client';
import { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { destacados, vehiculos0km, vehiculosUsados } from '@/data/vehicles';
import { VehicleCard } from './VehicleCard';
// GET /catalog por sección reemplazaría el inventario estático. Usar solo publicaciones activas.
const sections = {
  '0km': {
    title: '0 km',
    eyebrow: 'CATÁLOGO',
    description: 'Explorá todos los vehículos nuevos.',
    vehicles: vehiculos0km,
  },
  destacados: {
    title: 'Destacados',
    eyebrow: 'CATÁLOGO 0 KM',
    description: 'Conocé nuestra selección de vehículos nuevos.',
    vehicles: destacados,
  },
  usados: {
    title: 'Usados seleccionados',
    eyebrow: 'OPORTUNIDADES',
    description: 'Encontrá una nueva oportunidad para tu próximo camino.',
    vehicles: vehiculosUsados,
  },
};

const defaultFilters = {
  brand: '',
  body: '',
  transmission: '',
  fuel: '',
  order: 'latest',
};

export function Inventory({ section }: { section: keyof typeof sections }) {
  const { title, eyebrow, description, vehicles } = sections[section];
  const showFilters = section !== 'destacados';
  const [filters, setFilters] = useState(defaultFilters);
  const { brand, body, transmission, fuel, order } = filters;

  function updateFilter(name: keyof typeof defaultFilters, value: string) {
    setFilters(current => ({ ...current, [name]: value }));
  }

  const brands = Array.from(new Set(vehicles.map(vehicle => vehicle.marca))).sort();
  const bodies = Array.from(new Set(vehicles.map(vehicle => vehicle.tipo))).sort();
  const results = showFilters ? vehicles.filter(vehicle => {
    const vehicleTransmission = vehicle.transmision === 'e-CVT' ? 'Automática' : vehicle.transmision;
    return (!brand || vehicle.marca === brand)
      && (!body || vehicle.tipo === body)
      && (!transmission || vehicleTransmission === transmission)
      && (!fuel || vehicle.combustible === fuel);
  }) : vehicles;

  if (showFilters && order !== 'latest') {
    const direction = order === 'price-asc' ? 1 : -1;
    results.sort((a, b) => {
      if (a.precio == null || b.precio == null) return Number(a.precio == null) - Number(b.precio == null);
      return direction * (a.precio - b.precio);
    });
  }

  return (
    <section id={section} className={section === 'usados' ? 'section used-section' : 'section'}>
      <div className="shell">
        <div className="section-heading" data-reveal>
          <div>
            <p className="eyebrow"><span className="accent-line" />{eyebrow}</p>
            <h2>{title}<span className="orange">.</span></h2>
            <p>{description}</p>
          </div>
          <div className="count-label">
            <span className="status-dot" />{results.length} {results.length === 1 ? 'vehículo' : 'vehículos'}
          </div>
        </div>

        {showFilters && (
          <div className="filter-bar">
            <span className="filter-label"><SlidersHorizontal size={17} /> Filtrar</span>
            <select aria-label="Marca" value={brand} onChange={e => updateFilter('brand', e.target.value)}>
              <option value="">Todas las marcas</option>
              {brands.map(value => <option key={value}>{value}</option>)}
            </select>
            <select aria-label="Carrocería" value={body} onChange={e => updateFilter('body', e.target.value)}>
              <option value="">Carrocería · Todas</option>
              {bodies.map(value => <option key={value}>{value}</option>)}
            </select>
            <select aria-label="Transmisión" value={transmission} onChange={e => updateFilter('transmission', e.target.value)}>
              <option value="">Transmisión · Todas</option>
              <option>Manual</option>
              <option>Automática</option>
            </select>
            <select aria-label="Combustible" value={fuel} onChange={e => updateFilter('fuel', e.target.value)}>
              <option value="">Combustible · Todos</option>
              <option>Nafta</option>
              <option value="Diésel">Diesel</option>
              <option>Híbrido</option>
              <option>Eléctrico</option>
            </select>
            <select aria-label="Ordenar vehículos" value={order} onChange={e => updateFilter('order', e.target.value)}>
              <option value="latest">Últimos ingresos</option>
              <option value="price-asc">De menor a mayor precio</option>
              <option value="price-desc">De mayor a menor precio</option>
            </select>
            {(brand || body || transmission || fuel || order !== 'latest') && (
              <button className="reset-button" onClick={() => setFilters(defaultFilters)}>Limpiar</button>
            )}
          </div>
        )}

        <div className="vehicle-grid">
          {results.map(vehicle => <VehicleCard key={vehicle.id} vehicle={vehicle} />)}
        </div>
        {showFilters && !results.length && (
          <p className="empty-state">No encontramos vehículos con esos filtros. Probá otra búsqueda.</p>
        )}
      </div>
    </section>
  );
}

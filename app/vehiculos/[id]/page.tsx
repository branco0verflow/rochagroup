import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getVehiculo, vehiculos } from '@/data/vehicles';
import { VehicleDetail } from '@/components/VehicleDetail';
type Props = { params: Promise<{ id: string }> };
export function generateStaticParams() { return vehiculos.map(v => ({ id:v.id })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const v = getVehiculo((await params).id);
  return v ? { title:`${v.marca} ${v.modelo} | Rocha Group Automóviles`, description:v.descripcion } : { title:'Vehículo no encontrado' };
}
export default async function Page({ params }: Props) {
  const v = getVehiculo((await params).id);
  if (!v) notFound();
  return <VehicleDetail vehicle={v} />;
}

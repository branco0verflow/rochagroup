export type TipoVehiculo = 'SUV' | 'Pick up' | 'Sedán' | 'Hatchback' | 'Coupé';
export type ColorVehiculo = { nombre_color: string; hex: string; imagenesUrl: string[] };
export interface VehiculoBase {
  id: string; marca: string; modelo: string; version: string; tipo: TipoVehiculo;
  combustible: string; potencia: string; direccion: string; color: string;
  transmision: string; puertas?: number; colorDefault: string;
  imagenesColorDefault: string[]; descripcion: string;
  precio?: number; año?: number; seguridad: string[]; confort: string[]; tecnologia: string[];
}
export interface VehiculoNuevo extends VehiculoBase { condicion: '0km'; colores: ColorVehiculo[]; }
export interface VehiculoUsado extends VehiculoBase { condicion: 'usado'; kilometraje: number; }
export type Vehiculo = VehiculoNuevo | VehiculoUsado;
const palette = {
  blanco: { nombre_color: 'Blanco perlado', hex: '#e5e5e2' },
  negro: { nombre_color: 'Negro ónix', hex: '#24262a' },
  gris: { nombre_color: 'Gris grafito', hex: '#737b83' },
  plata: { nombre_color: 'Plata metalizado', hex: '#bac0c7' },
  azul: { nombre_color: 'Azul profundo', hex: '#254b78' },
  naranja: { nombre_color: 'Naranja deportivo', hex: '#e87629' },
  rojo: { nombre_color: 'Rojo metálico', hex: '#b83236' },
} as const;
type ColorKey = keyof typeof palette;
const photos: Record<string, string> = { 'bmw-320i-gris': 'bmw', 'audi-q5-blanco': 'audi', 'mercedes-glc-negro': 'mercedes', 'toyota-rav4-gris': 'toyota', 'ford-mustang-naranja': 'ford', 'vw-tiguan-plata': 'vw', 'usado-bmw-gris': 'bmw', 'usado-audi-blanco': 'audi', 'usado-toyota-gris': 'toyota', 'usado-vw-plata': 'vw' };
function images(id: string, color: ColorKey): [string, string, string] {
  const photo = photos[`${id}-${color}`];
  return [photo ? `/vehiculos/${photo}.webp` : `/vehiculos/${id}-${color}-frente.svg`, `/vehiculos/${id}-${color}-lateral.svg`, `/vehiculos/${id}-${color}-trasera.svg`];
}
const equipamiento = {
  seguridad: ['Airbags delanteros', 'ISOFIX', 'Frenos ABS', 'Control de estabilidad'],
  confort: ['Climatizador', 'Levantavidrios eléctricos en las 4 puertas', 'Botón de arranque (Start/Stop)'],
  tecnologia: ['Pantalla multimedia de 10 pulgadas', 'Cargador inalámbrico de smartphone', 'Conectividad Apple CarPlay'],
};
type Seed = Pick<VehiculoBase, 'id'|'marca'|'modelo'|'version'|'tipo'|'combustible'|'potencia'|'transmision'|'puertas'|'precio'|'año'|'descripcion'> & { defaultColor: ColorKey; available?: ColorKey[] };
const nuevos: Seed[] = [
  { id:'bmw-320i', marca:'BMW', modelo:'Serie 3', version:'320i Sport', tipo:'Sedán', combustible:'Nafta', potencia:'184 hp', transmision:'Automática', puertas:4, precio:59900, año:2026, defaultColor:'gris', available:['gris','blanco','negro'], descripcion:'Un sedán de espíritu deportivo, líneas refinadas y una experiencia de conducción enfocada en el confort.' },
  { id:'audi-q5', marca:'Audi', modelo:'Q5', version:'45 TFSI quattro', tipo:'SUV', combustible:'Nafta', potencia:'265 hp', transmision:'Automática', puertas:5, precio:72900, año:2026, defaultColor:'blanco', available:['blanco','negro','plata'], descripcion:'Un SUV de diseño sofisticado, interior versátil y tecnología pensada para disfrutar cada trayecto.' },
  { id:'mercedes-glc', marca:'Mercedes-Benz', modelo:'GLC', version:'300 4MATIC', tipo:'SUV', combustible:'Nafta', potencia:'258 hp', transmision:'Automática', puertas:5, precio:82900, año:2026, defaultColor:'negro', available:['negro','blanco','gris'], descripcion:'Elegancia y carácter en un vehículo que combina comodidad, presencia y una conducción refinada.' },
  { id:'toyota-rav4', marca:'Toyota', modelo:'RAV4', version:'Hybrid Limited', tipo:'SUV', combustible:'Híbrido', potencia:'222 hp', transmision:'e-CVT', puertas:5, precio:49900, año:2026, defaultColor:'gris', available:['gris','blanco','azul'], descripcion:'Un SUV híbrido versátil para la ciudad y los viajes, con un habitáculo amplio y práctico.' },
  { id:'ford-mustang', marca:'Ford', modelo:'Mustang', version:'GT 5.0', tipo:'Coupé', combustible:'Nafta', potencia:'486 hp', transmision:'Automática', puertas:2, precio:89900, año:2026, defaultColor:'naranja', available:['naranja','negro','rojo'], descripcion:'Un clásico de personalidad deportiva, con una silueta inconfundible y un carácter propio.' },
  { id:'vw-tiguan', marca:'Volkswagen', modelo:'Tiguan', version:'Highline', tipo:'SUV', combustible:'Nafta', potencia:'186 hp', transmision:'Automática', puertas:5, precio:42900, año:2026, defaultColor:'plata', available:['plata','blanco','negro'], descripcion:'Una propuesta equilibrada para disfrutar en familia, con espacio, conectividad y comodidad.' },
  { id:'hyundai-tucson', marca:'Hyundai', modelo:'Tucson', version:'Limited', tipo:'SUV', combustible:'Nafta', potencia:'187 hp', transmision:'Automática', puertas:5, precio:38900, año:2026, defaultColor:'azul', available:['azul','gris','blanco'], descripcion:'Diseño contemporáneo y un interior pensado para acompañar la vida cotidiana.' },
  { id:'ford-ranger', marca:'Ford', modelo:'Ranger', version:'XLT 4x4', tipo:'Pick up', combustible:'Diésel', potencia:'170 hp', transmision:'Automática', puertas:4, precio:52900, año:2026, defaultColor:'blanco', available:['blanco','gris','azul'], descripcion:'Una pick up robusta y versátil para el trabajo, los viajes y las aventuras fuera de la ciudad.' },
];
const usados: (Seed & { kilometraje: number })[] = [
  { id:'usado-bmw', marca:'BMW', modelo:'Serie 3', version:'320i', tipo:'Sedán', combustible:'Nafta', potencia:'184 hp', transmision:'Automática', puertas:4, precio:32900, año:2022, defaultColor:'gris', kilometraje:42000, descripcion:'Sedán usado de ejemplo con una propuesta de confort y conducción deportiva.' },
  { id:'usado-audi', marca:'Audi', modelo:'Q5', version:'40 TFSI', tipo:'SUV', combustible:'Nafta', potencia:'204 hp', transmision:'Automática', puertas:5, precio:37900, año:2021, defaultColor:'blanco', kilometraje:58000, descripcion:'SUV usado de ejemplo, ideal para ilustrar una ficha con kilometraje y equipamiento.' },
  { id:'usado-toyota', marca:'Toyota', modelo:'RAV4', version:'Hybrid', tipo:'SUV', combustible:'Híbrido', potencia:'218 hp', transmision:'e-CVT', puertas:5, precio:28900, año:2020, defaultColor:'gris', kilometraje:74000, descripcion:'Vehículo de ejemplo con motorización híbrida y espacio para toda la familia.' },
  { id:'usado-vw', marca:'Volkswagen', modelo:'Tiguan', version:'Comfortline', tipo:'SUV', combustible:'Nafta', potencia:'150 hp', transmision:'Automática', puertas:5, precio:24900, año:2019, defaultColor:'plata', kilometraje:89000, descripcion:'SUV usado de ejemplo para quienes buscan una alternativa práctica y versátil.' },
  { id:'usado-chevrolet', marca:'Chevrolet', modelo:'Onix', version:'LTZ', tipo:'Hatchback', combustible:'Nafta', potencia:'116 hp', transmision:'Manual', puertas:5, precio:14900, año:2022, defaultColor:'rojo', kilometraje:36000, descripcion:'Un hatchback de ejemplo para moverse en la ciudad con practicidad.' },
];
function base(seed: Seed): VehiculoBase {
  const { defaultColor, available: _available, ...rest } = seed;
  return { ...rest, direccion:'Asistida eléctrica', color:palette[defaultColor].nombre_color, colorDefault:palette[defaultColor].nombre_color, imagenesColorDefault:images(seed.id, defaultColor), ...equipamiento, confort: equipamiento.confort.map(item => seed.puertas === 2 && item.includes('4 puertas') ? 'Levantavidrios eléctricos' : item) };
}
function galeria(prefix: string, count: number, variants: [string[], string, string][]) {
  const images = Array.from({ length: count }, (_, i) => prefix + (i + 1) + '.webp');
  return {
    color: 'Blanco', colorDefault: 'Blanco', imagenesColorDefault: images,
    colores: [
      { nombre_color: 'Blanco', hex: '#f5f5f5', imagenesUrl: images },
      ...variants.map(([suffixes, nombre_color, hex]) => ({
        nombre_color, hex, imagenesUrl: suffixes.map(suffix => prefix + suffix + '.webp'),
      })),
    ],
  };
}

// Demo: confirmar precios, años, potencia y equipamiento de cada versión antes de publicar.
const estrellas: VehiculoNuevo[] = [
  {
    id: 'bestune-joy-03', condicion: '0km', marca: 'Bestune',
    modelo: 'JOY 03', version: 'Exclusive', tipo: 'SUV', año: 2026, precio: 32990,
    combustible: 'Eléctrico', potencia: '163 hp', transmision: 'Automática',
    direccion: 'Asistida eléctrica', puertas: 5,
    descripcion: 'SUV compacto 100% eléctrico con hasta 565 km de autonomía homologada en ciclo CLTC. La versión Exclusive suma asistencias de conducción y asientos delanteros calefaccionados.',
    seguridad: ['6 airbags', 'Control de estabilidad', 'Frenado autónomo de emergencia', 'Centrado de carril', 'Freno de estacionamiento eléctrico'],
    confort: ['Asientos delanteros calefaccionados', 'Ventilación en el asiento del conductor', 'Control crucero adaptativo'],
    tecnologia: ['Cámara 360°', 'Conector europeo CCS2 / Tipo 2', 'Asistencias avanzadas a la conducción (ADAS)'],
    ...galeria('/autos/joy/b', 8, [[['azul'], 'Azul', '#5898cb'], [['gris'], 'Gris', '#77797c'], [['verde'], 'Verde', '#a6c3b9']]),
  },
  {
    id: 'hudson-ev-ebuddy', condicion: '0km', marca: 'Hudson EV',
    modelo: 'eBuddy', version: 'Pick-Up', tipo: 'Pick up', año: 2026, precio: 15990,
    combustible: 'Eléctrico', potencia: '41 hp', transmision: 'Automática',
    direccion: 'Asistida eléctrica', puertas: 2,
    descripcion: 'Utilitario 100% eléctrico para el reparto urbano. Su caja abierta de más de 2 metros permite transportar hasta 720 kg. La cámara de reversa facilita las maniobras en espacios reducidos.',
    seguridad: ['Frenos ABS', 'Cinturones de tres puntos'],
    confort: ['Aire acondicionado', 'Dirección asistida eléctrica', 'Levantavidrios eléctricos'],
    tecnologia: ['Cámara de reversa', 'Indicador digital de carga', 'Conexión USB'],
    ...galeria('/autos/ebuddy/e', 6, [[['azul'], 'Azul', '#71a7e7'], [['verde'], 'Verde', '#88d9b6']]),
  },
];
const catalogoBase: VehiculoNuevo[] = nuevos.map(seed => ({ ...base(seed), condicion:'0km', colores:(seed.available ?? [seed.defaultColor]).map(key => ({ ...palette[key], imagenesUrl:images(seed.id,key) })) }));
export const vehiculos0km = [...estrellas, ...catalogoBase];
export const destacados = vehiculos0km.slice(0, 4);
export const vehiculosUsados: VehiculoUsado[] = usados.map(seed => {
  const { kilometraje, ...rest } = seed;
  return { ...base(rest), condicion:'usado', kilometraje };
});
export const vehiculos: Vehiculo[] = [...vehiculos0km, ...vehiculosUsados];
export function getVehiculo(id: string) { return vehiculos.find(v => v.id === id); }

export const equipment = {
  Seguridad: [
    'Airbag conductor y acompañante',
    'Airbags laterales delanteros',
    'Airbags de cortina',
    'Airbag de rodilla del conductor',
    'Frenos ABS con EBD',
    'Control de estabilidad (ESP)',
    'Control de tracción (TCS)',
    'Asistente de arranque en pendiente (HSA)',
    'Asistente de frenado de emergencia (BAS)',
    'Sistema de monitoreo de presión de neumáticos (TPMS)',
    'Cámara de retroceso',
    'Sensores de estacionamiento traseros',
    'Sensores de estacionamiento delanteros y traseros',
    'Anclajes ISOFIX para sillas infantiles',
    'Alarma antirrobo con inmovilizador',
  ],
  Confort: [
    'Aire acondicionado manual',
    'Climatizador',
    'Aire acondicionado automático bizona',
    'Dirección asistida eléctrica (EPS)',
    'Levantavidrios eléctricos en las 4 puertas',
    'Espejos exteriores con regulación eléctrica',
    'Espejos exteriores rebatibles eléctricamente',
    'Cierre centralizado con comando a distancia',
    'Tapizados de cuero ecológico',
    'Asiento del conductor con regulación de altura',
    'Volante regulable en altura y profundidad',
    'Volante forrado en cuero',
    'Computadora de a bordo',
    'Llave con apertura sin contacto (Smart Key)',
    'Botón de arranque (Start/Stop)',
    'Climatizador automático trizona',
  ],
  Tecnología: [
    'Radio AM/FM con USB',
    'Pantalla táctil multimedia de 7"',
    'Pantalla táctil multimedia de 9"',
    'Pantalla táctil multimedia de 10" o superior',
    'Conectividad Apple CarPlay (cable)',
    'Conectividad Android Auto (cable)',
    'Apple CarPlay y Android Auto inalámbricos',
    'Bluetooth para llamadas y audio',
    'Sistema de audio con 4 parlantes',
    'Sistema de audio con 6 parlantes',
    'Sistema de audio premium con subwoofer',
    'Puertos USB delanteros',
    'Puertos USB delanteros y traseros',
    'Cargador inalámbrico de smartphone',
    'Comando de audio en el volante',
  ],
};

export const groups = Object.keys(equipment) as (keyof typeof equipment)[];
export const options = {
  Carrocería: ['SUV', 'Sedán', 'Pick-up', 'Hatchback', 'Furgón', 'Crossover', 'Utilitario'],
  Combustible: ['Nafta', 'Híbrido', 'Diésel', 'Eléctrico'],
  Puertas: ['2', '3', '4', '5', '6'],
  Dirección: ['Eléctrica', 'Mecánica'],
  Transmisión: ['Manual', 'Automática', 'CVT'],
};

export type Paint = { name: string; hex: string; photos: File[]; coverIndex?: number };
export type Post = {
  title: string;
  description: string;
  paused: boolean;
  specs?: Record<string, string>;
  features?: Record<string, string[]>;
  gallery?: string;
  cover?: { color: number; photo: number };
  colors?: { name: string; hex: string; count: number }[];
};

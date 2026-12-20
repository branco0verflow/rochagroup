export const states = ['Pendiente', 'En proceso', 'Respondido'];
export const results = ['Venta lograda', 'Inconcluso', 'No responde'];
export type Tracking = { phone: string; state: string; seller: string; result: string };
export function group(item: Tracking) {
  return item.result ? 'Concluido' : item.state;
}

function lead(day: number, name: string, car: string, message: string, seller = '', result = '', month = '2026-12') {
  const [brand, model, version, price] = car.split('|');
  const id = String(day).padStart(2, '0');
  const tracking = { phone: '099 000 0' + id, state: seller ? 'Respondido' : 'Pendiente', seller, result };
  const [year, number] = month.split('-');
  return { id, month, date: [id, number, year].join('/'), name, brand, model, version, price, message, tracking };
}

export const inquiries = [
  lead(15, 'Lucía Pereira', 'BYD|Dolphin Mini|GS|21.990', '¿Sigue vigente el bono de diciembre? Me gustaría probarlo el sábado.'),
  lead(14, 'Martín Sosa', 'Toyota|Hilux|SRV 4x4|56.900', '¿Tienen una blanca para entregar antes de fin de año?'),
  lead(13, 'Valentina Castro', 'Chevrolet|Onix|LT 1.0|18.990', 'Tengo un Corsa 2016 para entregar. ¿Qué fotos necesitan para tasarlo?'),
  lead(12, 'Diego Cabrera', 'Fiat|Strada|Freedom|24.900', '¿Me pasan una cotización para dos unidades a nombre de la empresa?'),
  lead(11, 'Camila Núñez', 'Renault|Kwid|E-Tech|20.990', 'Vivo en La Paloma. ¿Incluye cargador para casa?'),
  lead(10, 'Andrés Silva', 'Toyota|Corolla|Hybrid SEG|37.900', '¿Puedo coordinar una prueba después de las 17?', 'Florencia Díaz'),
  lead(9, 'Paula Suárez', 'Hyundai|HB20|Comfort|19.990', '¿Cuánto me queda por mes si entrego US$ 8.000?', 'Bruno Fernández'),
  lead(7, 'Joaquín Torres', 'Volkswagen|Polo|Track|19.900', 'Me interesa el gris. ¿Cómo hago la reserva?', 'Florencia Díaz', 'Venta lograda'),
  lead(4, 'Natalia Rocha', 'Chevrolet|Onix|LT 1.0|18.990', 'Estoy comparando versiones. ¿Me envían la ficha técnica?', 'Bruno Fernández', 'Inconcluso'),
  lead(2, 'Santiago Pérez', 'BYD|Dolphin Mini|GS|21.990', '¿Me pueden llamar de mañana para hablar de financiación?', 'Carolina Ramos', 'No responde'),
];

# Rocha Group · Guía de integración

**Estado actual.** Las rutas HTTP de esta guía son propuestas. La demo todavía no implementa esos endpoints. El prefijo sugerido es `/api/v1`. Los nombres de campos de la API pueden adaptarse al backend elegido sin cambiar las etiquetas de la interfaz.

Si una decisión pendiente afecta el esquema o el comportamiento, consultarla antes de fijarla.

## Dónde conectar cada sección

Las rutas del panel parten de `app/Lorem-adminRG-panel/`. El acceso está en `app/Lorem-adminRG/page.tsx`.

| Pantalla | Archivos de entrada | Datos actuales |
| --- | --- | --- |
| Acceso y usuarios | `lib/demo-admin.ts`, `lib/admin-store.ts`, `usuarios/page.tsx` | Acciones de servidor, cookie firmada y archivo local `.rocha-data/admins.json` |
| Panel y objetivos | `page.tsx`, `SalesGoals.tsx` | Cifras fijas de ejemplo, independientes del informe mensual |
| Estadísticas y Ventas | `estadisticas/Statistics.tsx`, `estadisticas/report.ts` | Ventas compartidas con Gestión de Ventas y stock actual. Requiere `permisosEstadistica` |
| Marca | `precios/NewBrand.tsx`, `stock/brands.ts`, `stock/Sheet.tsx` | Marcas creadas en `rocha.demo.brands.v1` y nombres de las planillas |
| Stock y precios | `stock/page.tsx`, `stock/vehicles.ts`, `stock/Sheet.tsx`, `precios/page.tsx` | Datos de ejemplo y localStorage con prefijo `rocha.demo.stock.v1.` y sufijos `new`, `used`, `prices` |
| Gastos | `gastos/page.tsx`, `gastos/Register.tsx`, `gastos/store.ts`, `gastos/updateExpense.ts` | Archivo local `.rocha-data/expenses.json` o demo de navegador |
| Catálogo web | `catalogo/Catalog.tsx`, `VehicleEditor.tsx`, `equipment.ts`, `gallery.ts` | Publicaciones en `rocha.demo.catalogo.v1` y fotos en IndexedDB, base `rocha.catalogo` |
| Consultas y leads | `components/Inquiry.tsx`, `app/api/consultas/route.ts`, `lib/inquiries.ts`, `leads/page.tsx`, `leads/data.ts`, `leads/Leads.tsx` | Formulario público, consultas y seguimiento en el panel. Revisar también `lib/browser-demo.ts` |
| Ventas y entregas | `clientes/Customers.tsx`, `SaleForm.tsx`, `sales.ts`, `stockSales.ts`, `Deliveries.tsx` | Ambas vistas leen `rocha.demo.sales.v1`. La ruta de ventas sigue siendo `/clientes` dentro del panel |
| Sitio público | `components/Inventory.tsx`, `components/VehicleDetail.tsx`, `app/vehiculos/[id]/page.tsx` | Inventario estático independiente en `data/vehicles.ts` |


## Acceso y administradores

| Método y ruta | Entrada | Respuesta |
| --- | --- | --- |
| `POST /session` | `email, password` | Cookie de sesión HttpOnly y perfil |
| `GET /session` | Cookie | Perfil vigente con permisos |
| `DELETE /session` | Cookie | Invalidar sesión y volver a `/Lorem-adminRG` |
| `GET /admins` | Sesión con gestión de administradores | Perfiles con `id, nombre, apellido, email, suspendido, configured` y permisos |
| `POST /admins`, `PATCH /admins/{id}` | Datos del perfil, permisos y contraseña obligatoria al crear. Omitir contraseña para conservarla al editar | Perfil actualizado sin contraseña ni hash |
| `GET /sellers` | Sesión con gestión de ventas | Vendedores activos con `id, name`. El formulario propone el usuario conectado |

Validar permisos en cada operación del servidor. `permisoEditarAdmin` controla usuarios, `permisoEditarWeb` el catálogo, `permisosCliente` ventas y entregas, y `permisosEstadistica` resumen y objetivos. Stock, precios y leads hoy requieren sesión. La cuenta principal conserva todos los permisos, no admite suspensión y solo su titular puede editarla. Suspender o cambiar la contraseña invalida sesiones anteriores.

## Stock y lista de precios

Desde Lista de Precios se pueden crear marcas, sin edición ni borrado. Propuesta para la API: `GET /brands` lista todas, incluso sin vehículos, y `POST /brands` recibe `{ "name": "Mazda" }` y devuelve `{id, name}`. Rechazar nombres vacíos y duplicados ignorando mayúsculas y espacios redundantes. Usar `brandId` en stock y precios, devolver también `brand` para mostrar. Modelo y versión son textos libres. Al migrar, combinar las marcas existentes de las tres planillas con las creadas en `rocha.demo.brands.v1` (ver `stock/brands.ts`).

| Método y ruta | Entrada | Respuesta |
| --- | --- | --- |
| `GET /stock?kind=new&brand=Toyota` | `kind` admite `new` o `used`. Marca opcional en la planilla, necesaria para buscar desde Ventas | Unidades con ID, datos comerciales, fecha de ingreso y disponibilidad |
| `POST /stock`, `PATCH /stock/{id}`, `DELETE /stock/{id}` | Campos de la unidad según su condición. Para borrar basta el ID | Unidad o 204 |
| `GET /prices?brand=Toyota&fuel=Diésel` | Marca y combustible opcionales, combinables | Versiones 0 km y marcas disponibles |
| `POST /prices`, `PATCH /prices/{id}`, `DELETE /prices/{id}` | Datos de la versión 0 km o ID para borrar | Precio o 204 |

Campos comunes a las tres listas: `brand, model, version, transmission`. La columna Trans admite `autom`, `Manual` y `CVT`. El frontend actual usa `Vehicle.fields` con claves en español. Ver `columns` en `stock/vehicles.ts` para mapearlas.

- Stock común añade `color, entryDate, location`. Ubicación admite Salón, Consignado o Depósito. Los días se calculan desde el ingreso.
- 0 km añade `chassis, engine, status`. Estados de carga Disponible o Próximo a ingresar. Una venta activa determina el estado Vendido.
- Usados añade `plate, year, km, price, fuel`. **Precios de usados y Stock de usados comparten la misma unidad y las mismas escrituras.**
- Precios 0 km añade `price, rangeKm, fuel, detail`. El detalle promocional es opcional. Una versión de la lista no identifica una unidad física.

## Gastos

Con sesión, listar por mes, crear y editar. Se proponen `GET /expenses?month=2026-12`, `POST /expenses` y `PATCH /expenses/{id}`. Cada registro tiene `id, month, category, currency, cents, reason`. Admitir meses hasta el actual y categorías `general`, `new` o `used`. Al editar, conservar mes y categoría. Exigir motivo de 1 a 50 caracteres y monto positivo con hasta dos decimales. Aquí se usan centésimos enteros de UYU o USD. Separar los totales por moneda. Los gastos asociados a una venta se cargan en la propia venta.

## Publicaciones y fotos

- `GET /publications?kind=new&brand=Toyota` devuelve las versiones de precios con su publicación o `null`. Para `kind=used` devolver todas las unidades usadas con su publicación, sin exigir marca.
- `POST /media` recibe una imagen JPG o PNG en el campo `file` de multipart y devuelve `{id, url}`. Validar el archivo en el servidor. Reemplazar los objetos File de IndexedDB por estos identificadores.
- `POST /publications` y `PATCH /publications/{id}` reciben `kind`, una referencia a `priceId` para nuevos o `stockId` para usados, `description` de hasta 1000 caracteres, `specs`, `features`, galería y portada. Devuelven la publicación con los datos de origen resueltos. Tomar el precio y los datos bloqueados del registro asociado.
- `PATCH /publications/{id}` con `{"paused":true}` suspende. Enviar `false` para reactivar. `DELETE /publications/{id}` elimina la publicación sin borrar stock ni precio.

La ficha incluye carrocería, transmisión, dirección, puertas de 2 a 6, cilindrada opcional, garantía y financiación. En nuevos se agregan combustible y potencia. En usados el combustible viene de Stock y se agrega único dueño. `features` agrupa listas de textos seleccionados y personalizados de Seguridad, Confort y Tecnología. Las opciones están en `catalogo/equipment.ts`.

Para 0 km enviar `colors: [{name, hex, photoIds, coverId}]` y `mainColorIndex`. Cada color requiere de 1 a 12 fotos. Para usados enviar una sola lista `photoIds` de 1 a 20 fotos y `coverId`. Cada portada pertenece a su galería y por defecto es la primera foto.

## Sitio público y leads

- `GET /catalog?section=0km` admite también `usados` y `destacados`. `GET /catalog/{id}` devuelve la ficha y las URL de las imágenes. Exponer solo publicaciones activas, sin datos internos. Adaptar `Vehiculo` en `data/vehicles.ts` antes de conectar las galerías. Hoy espera exactamente tres imágenes, admite menos carrocerías y exige año y potencia incluso cuando el formulario no los recoge. Revisar también metadatos y generación de rutas en `app/vehiculos/[id]/page.tsx`.
- El formulario de `components/Inquiry.tsx` ya recoge `vehicle, name, phone, message, contactConsent`. Al migrar `/api/consultas` a `POST /leads`, vincular el vehículo público con `publicationId`, conservar la validación del consentimiento y devolver el ID de consulta. Guardar fecha, estado Pendiente y una copia de marca, modelo, versión y precio al consultar. Evitar registrar dos veces el mismo envío.
- `GET /leads?month=2026-12&state=Pendiente` devuelve consultas y contadores de todo el mes por estado, incluidos concluidos. Usar el mes corriente por defecto.
- `PATCH /leads/{id}` admite únicamente `phone, state, sellerId, result`. El estado puede ser Pendiente, En proceso o Respondido. Respondido requiere vendedor. Un resultado de Venta lograda, Inconcluso o No responde mueve la consulta a Concluidos. Sin cierre, enviar `result: null`. La demo guarda el nombre del vendedor como texto.

## Gestión de Ventas y entregas

| Método y ruta | Entrada | Respuesta |
| --- | --- | --- |
| `GET /sales` | `month`, opcionales `customer, phone, brand`. Aplicar al pulsar Buscar | Ventas del período con cliente, vendedor, vehículo, importes y entrega |
| `POST /sales`, `PATCH /sales/{id}` | Datos del ejemplo inferior o cambios parciales | Venta con ID, fecha, vendedor y copia de los datos del vehículo |
| `POST /sales/{id}/cancel` | ID de la venta confirmada | Cancelación y disponibilidad resultante de la unidad si corresponde |
| `GET /deliveries?status=Pendiente` | Todos los meses, sin filtro de ventas | Total y filas con `saleId, seller, customer, brand, model, version, expectedDelivery` |
| `PATCH /sales/{id}/delivery` | `delivery, expectedDelivery` | Estado y fecha actualizados |

Ejemplo de venta de stock con identificadores ilustrativos.

```json
{
  "customer": "Ana Pereira",
  "phone": "099 000 101",
  "sellerId": 1,
  "stockId": "unit-17",
  "price": 37900,
  "discount": 500,
  "discountReason": "Bono de diciembre",
  "expenses": null,
  "expensesReason": null,
  "delivery": "Pendiente",
  "expectedDelivery": "2027-02-02"
}
```

Para carga manual sustituir `stockId` por `vehicle: {condition, brand, model, version, year}`. La versión es opcional y para 0 km se propone el año corriente. Exigir nombre y apellido, teléfono de 6 a 15 dígitos y vendedor. Los tres importes son opcionales y no negativos. Cada motivo admite 100 caracteres. La demo agrupa por nombre y teléfono. Conviene devolver un `customerId` estable para el historial.

Registrar, reasignar o cancelar una venta de stock debe actualizar venta y disponibilidad en una sola transacción, evitando ventas simultáneas de la misma unidad. Conservar la fecha original al editar. Al cancelar, retirar la venta de entregas y objetivos y liberar la unidad. Una venta manual no modifica Stock. La demo usa `stockKey` o, en registros antiguos, la referencia de matrícula o chasis.

Pendiente exige fecha prevista desde la fecha de venta. Postergar requiere una fecha posterior a la prevista y no anterior a hoy. Entregado limpia la fecha prevista. El panel incluye pendientes de meses anteriores y señala aparte los registros antiguos sin estado.

## Estadísticas y Ventas

- `GET /statistics?month=2026-12` devuelve ventas por vendedor, diferencia en unidades contra el mes anterior, serie de seis meses hasta el elegido, ingresos brutos, descuentos, ganancia y cantidades de registros incompletos. El inventario se consulta a fecha de hoy y separa las unidades por ingresar.
- `GET /sales?month=2026-12` debe incluir el ID, vehículo, fecha, vendedor y los importes para la vista administrativa. Limitar la exposición del precio de costo a usuarios autorizados.
- `PATCH /sales/{id}/amounts` acepta `price, discount, expenses, cost` en USD y devuelve los importes actualizados y la ganancia. Validar el permiso de administración de importes en el servidor. La demo utiliza el permiso de estadísticas. Las demás ediciones de ventas deben conservar el costo.
- Calcular en centésimos. Sumar solo precios conocidos para los ingresos. Para la ganancia restar al precio los descuentos, gastos y costo. Gastos y descuentos vacíos equivalen a cero. Si falta precio o costo, excluir la venta de la ganancia y señalar el total como parcial. Un cero explícito es un dato válido.

## Panel y objetivos

- `GET /dashboard?month=2026-12` debería devolver ventas del mes y variación frente al anterior, stock 0 km total y por categoría, y consultas totales, pendientes y contestadas. Falta acordar cómo identificar unidades propias y de prueba y cómo agrupar los estados de leads.
- `GET /goals?month=2026-12` debería devolver `[{sellerId, name, sold, target}]`. Atribuir cada venta vigente al vendedor seleccionado. El círculo se completa al 100 % y el porcentaje puede superarlo. La configuración de metas y sus permisos aún están por definir.

## Comprobaciones al migrar

1. Probar accesos directos sin permiso y confirmar que ninguna respuesta incluya hashes o contraseñas.
2. Verificar que editar un usado se refleje en Stock, Precios y Catálogo, y que suspender una publicación la retire del sitio público.
3. Registrar y cancelar ventas manuales y de stock. Comprobar que otra sesión vea el cambio y que una segunda venta de la misma unidad produzca un conflicto.
4. Probar un cambio de mes en Uruguay, con leads y ventas mensuales y una entrega pendiente del mes anterior.
5. Retirar los datos ficticios por módulo al conectar la API. Distinguir una lista vacía de un error de carga para evitar que reaparezcan ejemplos.

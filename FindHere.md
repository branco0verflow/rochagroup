# Dónde encontrar cada módulo

Buscá solo el módulo solicitado. Abrí los archivos de su fila de izquierda a derecha para entender la pantalla y los datos que usa. Si algo no queda claro, preguntame antes de asumirlo.

## Panel de administración

Todas las rutas de esta tabla parten de `app/Lorem-adminRG-panel/`.

| Módulo | Archivos |
| --- | --- |
| Lista de precios | `precios/page.tsx` (pantalla), `stock/Sheet.tsx` (planilla y formulario), `stock/vehicles.ts` (columnas y datos de ejemplo) |
| Marca | `precios/NewBrand.tsx` (alta), `stock/brands.ts` (registro), `stock/Sheet.tsx` (selector) |
| Stock 0 km y usados | `stock/page.tsx`, `stock/Sheet.tsx`, `stock/vehicles.ts` |
| Catálogo web | `catalogo/Catalog.tsx`, `catalogo/VehicleEditor.tsx`, `catalogo/equipment.ts`, `catalogo/gallery.ts` |
| Gestión de ventas y clientes | `clientes/Customers.tsx`, `clientes/SaleForm.tsx`, `clientes/sales.ts`, `clientes/stockSales.ts` |
| Entregas | `clientes/Deliveries.tsx`, `clientes/sales.ts` |
| Gastos | `gastos/Register.tsx`, `gastos/page.tsx`, `gastos/updateExpense.ts`, `gastos/store.ts` |
| Leads | `leads/Leads.tsx`, `leads/page.tsx`, `leads/data.ts` |
| Usuarios y administradores | `usuarios/Managers.tsx`, `usuarios/page.tsx` |
| Estadísticas e informe mensual | `estadisticas/Statistics.tsx`, `estadisticas/MonthlyReport.tsx`, `estadisticas/report.ts`, `estadisticas/demo.ts` |
| Panel y objetivos | `page.tsx`, `SalesGoals.tsx` |

## Acceso y sitio público

Estas rutas parten de la raíz del proyecto.

| Módulo | Archivos |
| --- | --- |
| Inicio de sesión y permisos | `app/Lorem-adminRG/page.tsx`, `lib/demo-admin.ts`, `lib/admin-store.ts` |
| Inicio e inventario | `components/Landing.tsx`, `components/Inventory.tsx`, `components/VehicleCard.tsx`, `data/vehicles.ts` |
| Ficha del vehículo | `app/vehiculos/[id]/page.tsx`, `components/VehicleDetail.tsx`, `data/vehicles.ts` |
| Consultas públicas | `components/Inquiry.tsx`, `app/api/consultas/route.ts`, `lib/inquiries.ts` |

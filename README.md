# Rocha Group Automóviles — Landing + catálogo

Proyecto demostrativo responsive, en español de Uruguay. Next.js App Router, React, TypeScript, Tailwind CSS 4, GSAP + ScrollTrigger y Lucide.

## Arranque

Requisitos: Node.js 20.9 o superior (recomendado 22 LTS), npm o pnpm.

```bash
npm install
npm run dev
```

Abrí http://localhost:3000. También podés usar `pnpm install` y `pnpm dev`.

```bash
npm run typecheck
npm run build
npm start
```

## Integración con el backend

La [guía de integración](docs/BACKEND.md) detalla las fuentes de datos actuales, los endpoints propuestos por sección, sus entradas y respuestas, y las reglas que deben conservarse. La demo usa acciones de servidor para las cuentas y almacenamiento del navegador para las operaciones comerciales.

## Recursos que debes reemplazar

| Archivo | Uso |
| --- | --- |
| `public/logoprincipal.png` | Logo provisional; sustituir por el real, preferiblemente PNG transparente. |
| `public/inicio.mp4` | Video real de la portada; no incluido. Si falta, el poster local se muestra automáticamente. |
| `public/salvapantalla.png` | Imagen de respaldo incluida, reemplazable. |
| `public/vehiculos/` | Fotos e ilustraciones locales de referencia. Sustituir por fotos reales de cada variante. |
| `public/favicon.svg` | Favicon provisional. |

El hero ocupa todo el ancho y tiene altura de `40vh` (`40svh` en móvil), con una altura mínima de 360/335 px para conservar la legibilidad. Usa `object-fit: cover`, video silencioso, loop y poster. Incluye controles de pausa y respeta la preferencia de movimiento reducido. Los mensajes se cambian cada 5,5 segundos en `components/Hero.tsx`.

## Inventario ficticio

`data/vehicles.ts` contiene 8 vehículos 0 km y 5 usados. Las interfaces discriminadas `VehiculoNuevo` y `VehiculoUsado` comparten la ficha técnica y equipamiento. Los nuevos incluyen `colores` con `nombre_color`, `hex` y tres `imagenesUrl`; los usados tienen un solo color, tres imágenes y `kilometraje`. `imagenesColorDefault` contiene las tres imágenes del color inicial. Los campos se guardan en camelCase y minúsculas (incluye `año`). Los precios están expresados en USD.

Todas las unidades, precios, especificaciones y equipamientos son ficticios. Seis fotos proceden del mockup visual de referencia; algunas se reutilizan en usados del mismo modelo. Las demás vistas son ilustraciones SVG genéricas por tipo y color, no fotografías de las unidades. No representan stock real.

Para agregar o cambiar un vehículo, editá los seeds de nuevos/usados y sus imágenes, o reemplazá el módulo de datos por una llamada a tu futuro backend. No existe una base de datos persistente ni panel de administración.

Cada ficha tiene una ruta `/vehiculos/[id]`, galería, selector de colores (solo 0 km), ficha técnica y equipamiento separado en seguridad, confort y tecnología. La landing incluye filtros de marca, tipo y búsqueda de texto para cada catálogo.

## Configurar contacto

Copiá `.env.example` a `.env.local` y completá `NEXT_PUBLIC_WHATSAPP` con el teléfono internacional real, solo dígitos (prefijo 598 para Uruguay). Reiniciá el servidor. Los botones de consulta, test drive, posventa y nosotros abren WhatsApp con un mensaje específico. Sin número válido, muestran un aviso; no se simula un envío ni una reserva. No se incluyen formulario remoto, agenda real ni datos comerciales inventados.

## Diseño y despliegue

- `app/globals.css`: Tailwind 4 y estilos personalizados, tokens de color `--bg`, `--surface`, `--orange`, etc.
- `components/`: Header y Footer, Hero, Inventory, VehicleCard, VehicleDetail, Landing.
- `app/vehiculos/[id]/page.tsx`: ruta dinámica, metadatos individuales y generación de rutas para el inventario.
- `lib/contact.ts`: formato monetario y URL de WhatsApp.

Para Vercel, subí el proyecto a tu repositorio e importalo como Next.js. Configurá la variable pública de WhatsApp y verificá el build y las imágenes antes de publicar. No es necesario configurar una base de datos para la demo.

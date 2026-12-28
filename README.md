# Remolino Peluquería

Web de una peluquería (inventada) con reserva de citas y panel para la peluquera. Proyecto educativo.

Next.js, TypeScript, Tailwind y Supabase. Requiere Node 24.15 o posterior.

## Ponerla en marcha

1. `npm install`
2. Copia `.env.example` como `.env.local` y rellena los valores (son claves públicas).
3. `npm run dev` y abre http://localhost:3000

## Pruebas

`npm run lint`, `npm run typecheck` y `npm test`. Con Docker encendido, también
`npm run test:integracion:local` (permisos) y `npm run test:e2e` (navegador), de una en una.

## Documentación

- [Publicar la web, volver atrás y copias](docs/DESPLIEGUE.md)
- [Guía para la peluquera](docs/GUIA-PELUQUERA.md)
- [Quién puede hacer qué](docs/PERMISOS.md) y [seguridad](docs/SEGURIDAD.md)
- [Correo y cuentas](docs/CORREO.md)
- [Qué es de ejemplo y falta sustituir](docs/PENDIENTE.md)

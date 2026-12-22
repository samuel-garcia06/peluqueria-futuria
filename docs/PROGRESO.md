# Progreso

Se actualiza en cada parada. Estados: ⬜ sin empezar · 🔄 en curso · ⏸️ terminada, esperando «seguimos» · ✅ cerrada.

| Parte | Tema                                   | Estado                  |
| ----- | -------------------------------------- | ----------------------- |
| 0     | Contexto y CLAUDE.md                   | ✅ cerrada              |
| 1     | Base del proyecto                      | ✅ cerrada              |
| 2     | Base de datos y permisos               | ⏸️ esperando «seguimos» |
| 3     | Backend y API                          | ⬜                      |
| 4     | Dirección de diseño (elige el usuario) | ⬜                      |
| 5     | Sistema visual y web pública           | ⬜                      |
| 6     | Cuentas y reserva de citas             | ⬜                      |
| 7     | Panel de administración                | ⬜                      |
| 8     | Revisión de seguridad completa         | ⬜                      |
| 9     | Despliegue en Vercel                   | ⬜                      |

## Parte 0 — 2026-12-22

Hecho: docs/ENCARGO.md (copia literal), docs/PROGRESO.md, docs/PENDIENTE.md, CLAUDE.md,
.gitignore, repositorio Git iniciado y primer commit.

Entorno comprobado: Node v26.13.0 (Next.js 16.5.3 pide ≥ 20.9.0), npm 11.20.0, pnpm disponible,
Git 2.43.0, Docker 29.8.0 funcionando. CLI de Supabase no instalada (se usará `npx supabase`
como dependencia de desarrollo en la Parte 2).

Skills y plugins: ver «Herramientas» abajo. Plugins `frontend-design` y `playwright` instalados por el
usuario en este proyecto.

## Parte 1 — 2026-12-22

Hecho: Next.js 16.5.3 (App Router, Turbopack, Cache Components, typedRoutes), React 19.3,
TypeScript estricto (+ noUncheckedIndexedAccess), Tailwind 4.3, ESLint 10 + Prettier,
Vitest 5, Playwright 1.66 (Chromium, proyectos «escritorio» y «movil»), Zod 4.
Datos del negocio en src/config/negocio.ts. Variables validadas al arrancar (src/config/entorno.ts,
llamado desde next.config.ts). Portada provisional.

Comprobado: lint, format:check, typecheck, test (16/16), build y test:e2e (2/2) en verde;
npm audit sin vulnerabilidades; .env.local ignorado por Git; dev se detiene y nombra la
variable que falta o que está mal (incluida la clave secreta pegada por error).

Pendiente del usuario: crear el proyecto Supabase de desarrollo y rellenar .env.local.

## Parte 2 — 2026-12-22

Hecho: 4 migraciones (esquema, funciones de citas, permisos, endurecer función de Supabase),
seed con servicios y horario EJEMPLO, docs/PERMISOS.md (tabla + Security Advisor), 32 pruebas
de permisos (tests/permisos), scripts/pruebas-locales.sh y scripts/supabase.sh.
Proyecto de desarrollo (zsnkdquwumuswvsxwoao, West EU Ireland): migraciones y seed aplicados con
la CLI; «Confirm email» desactivado; 3 usuarios de prueba creados por la API de registro con
contraseñas aleatorias en .env.test.local; administradora asignada por SQL.

Comprobado: migraciones desde cero en local sin errores; local 32/32; desarrollo 29/29 (+3 de
registro que solo corren en local); prueba de mutación detectada; Security Advisor revisado
(un aviso resuelto, el resto justificado en docs/PERMISOS.md). Lint, typecheck, unit y build OK.
Un fallo intermitente en una ejecución local no se pudo reproducir (5 ejecuciones limpias
después); se endurecieron las pruebas sensibles al reloj.

## Decisiones

- Datos del negocio vacíos → ejemplo «Remolino Peluquería», Ruzafa (Valencia). Todo en docs/PENDIENTE.md.
- Gestor de paquetes: npm (viene con Node; uno solo para no liar).
- Cache Components activado (recomendación actual de Next.js): la web pública se cachea con
  `use cache` y se refresca por etiquetas cuando la administradora cambia algo.
- Dependencias extra (aprobadas por ser herramientas del encargo): Prettier (formateador),
  prettier-plugin-tailwindcss (ordena las clases de Tailwind), eslint-config-prettier (evita
  choques entre linter y formateador), @testing-library, jsdom y vite-tsconfig-paths (los pide la
  guía oficial de Vitest para Next.js).
- La validación de variables se salta solo en `next typegen` (generar tipos no las necesita).
- Errores de las funciones SQL: el mensaje es un código corto (hueco_ocupado, limite_citas…)
  que la web traducirá a español en la Parte 3.
- Datos del registro: el disparador limpia nombre y teléfono; si son inválidos los descarta
  (no bloquea el registro) y reservar_cita exige perfil completo.
- Motivo de los cierres oculto con permisos por columna; la administradora lo lee con
  cierres_con_motivo().
- La CLI remota usa una sesión aislada (scripts/supabase.sh) para no pisar la de otra cuenta.
- Se reutilizó el proyecto Supabase ya creado (vacío) en vez de crear otro.
- Duraciones de servicio: múltiplos de 5 min (entre 5 y 600) en la base de datos.
- Duraciones de servicio en múltiplos de 15 min para encajar con la rejilla de reservas.
- Proyecto con fines educativos: no se tienen en cuenta planes de pago ni uso comercial
  (Vercel Hobby y Supabase gratuito valen).
- No se usa el correo de serie de Supabase. Propuesta (se decide en la Parte 6): en desarrollo,
  Supabase local con Docker, que atrapa los correos en un buzón local sin enviarlos; para la
  versión desplegada, un SMTP propio.

## Herramientas previstas

- Diseño UI/UX: plugin frontend-design, ecc:frontend-design-direction,
  ecc:make-interfaces-feel-better, ecc:motion-foundations / motion-patterns, ecc:design-system,
  design:design-critique, ecc:accessibility y design:accessibility-review.
- Navegador: Playwright como dependencia del proyecto (pruebas e2e), MCP chrome-devtools
  (capturas por tamaño y Lighthouse, ya conectado), plugin playwright para
  explorar páginas a mano. ecc:e2e-testing y ecc:browser-qa como guía.
- Seguridad: /security-review, ecc:security-review, ecc:security-bounty-hunter, agentes
  ecc:security-reviewer y ecc:database-reviewer, ecc:postgres-patterns.
- Documentación oficial: búsqueda web y lectura de las páginas de Next.js, Supabase, Tailwind y Vercel.

## Riesgos abiertos (ver respuesta de la Parte 0)

- Diseño condicionado por datos de ejemplo hasta tener nombre, barrio, estilo y fotos reales.
- Sin correo de Supabase: confirmación de email y recuperación de contraseña necesitan otra vía
  de envío (ver decisiones). Hay que elegirla antes de cerrar la Parte 6.
- Pruebas de permisos contra el proyecto remoto dejan datos; propuesta: además, Supabase local con Docker.

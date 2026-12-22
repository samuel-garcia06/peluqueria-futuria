# Progreso

Se actualiza en cada parada. Estados: ⬜ sin empezar · 🔄 en curso · ⏸️ terminada, esperando «seguimos» · ✅ cerrada.

| Parte | Tema                                   | Estado                |
| ----- | -------------------------------------- | --------------------- |
| 0     | Contexto y CLAUDE.md                   | ✅ cerrada            |
| 1     | Base del proyecto                      | ✅ cerrada            |
| 2     | Base de datos y permisos               | ✅ cerrada            |
| 3     | Backend y API                          | ✅ cerrada            |
| 4     | Dirección de diseño (elige el usuario) | ⏸️ esperando elección |
| 5     | Sistema visual y web pública           | ⬜                    |
| 6     | Cuentas y reserva de citas             | ⬜                    |
| 7     | Panel de administración                | ⬜                    |
| 8     | Revisión de seguridad completa         | ⬜                    |
| 9     | Despliegue en Vercel                   | ⬜                    |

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

## Parte 3 — 2026-12-22

Hecho: clientes de Supabase (navegador, servidor con cookies, público sin sesión para la caché,
proxy que refresca sesión); src/proxy.ts; resultado/mensajes/registro/sesión/validación
compartidos; esquemas Zod por funcionalidad; operaciones de servidor de citas, servicios,
horario/cierres y perfil; lecturas públicas cacheadas por etiqueta; Server Actions que refrescan
la caché (`updateTag`); ruta GET /api/huecos; migración `soy_administradora()` (aplicada en local
y en desarrollo); tipos de la BD generados; ayudas de pruebas movidas a tests/soporte.

Comprobado: unit 45/45 (cazó un fallo: editar un campo de un servicio reiniciaba orden,
descripción y activo); integración local 69/69 y desarrollo 65/65 (+4 solo locales); prueba de
mutación (quitar la comprobación de administradora en el servidor) detectada; lint, format,
typecheck, build y e2e 2/2 en verde; /api/huecos probada con el servidor real (huecos correctos
en hora de Madrid, domingo y lunes vacíos, 400 con datos inválidos, sin caché); /cuenta sin
sesión redirige a /entrar.

## Parte 4 — 2026-12-22

Antes: horario de lunes a viernes y festivos nacionales de 2027 (BOE) como cierres (commit propio).

Hecho: tres heroes navegables en /laboratorio/1, /2 y /3 (índice en /laboratorio, selector fijo
abajo a la derecha, sin indexar). Fotos de Unsplash descargadas al proyecto (docs/PENDIENTE.md).

1. **Remolino.** El remolino de la coronilla hecho campo de mechones (SVG generado) que gira
   hacia el botón de reservar, en su centro. Tiza #eef1ef, tinta #18284a, amarillo yema #ffc21a
   solo en el botón. Anybody ancha + Atkinson Hyperlegible Next. Foto en blanco y negro sobre
   amarillo, como muestra de mechón. Entrada: el remolino se asienta girando; responde al ratón.
2. **Mosaico.** Suelo de baldosas hidráulicas con el color de Ruzafa; la pieza que falta es el
   botón (el único bloque oscuro). Verde azulejo, rosa, amarillo y añil sobre blanco. Bowlby One +
   Onest. Fotos a todo color partidas en baldosas con sus juntas. Entrada: se colocan una a una;
   al pasar el ratón, la baldosa gira.
3. **Al milímetro.** Foto de trabajo en blanco y negro con el plan de corte dibujado a rotulador
   rojo (línea de corte, regla de −4 cm, ángulo, notas a mano). Gris espejo, grafito y rojo
   #d62718. Schibsted Grotesk + Kalam. Entrada: la foto se revela y las líneas se dibujan.

Comprobado: capturas a 375, 768 y 1440 px de las tres (en docs/capturas/parte-4), revisadas y
corregidas en una ronda (motivo que parecía un destello de IA, baldosas blancas que flotaban,
mechones detrás del titular en móvil, rotulador solo en mayúsculas, aire del titular). Sin
scroll horizontal; botón visible sin hacer scroll en los 9 tamaños; foco de teclado visible;
con «menos movimiento» todo se ve desde el primer instante. Lint, typecheck, unit 45/45, e2e 8/8.

Recomendación: la 1, Remolino (motivos en la respuesta de la Parte 4).

## Decisiones

- Datos del negocio vacíos → ejemplo «Remolino Peluquería», Ruzafa (Valencia). Todo en docs/PENDIENTE.md.
- Gestor de paquetes: npm (viene con Node; uno solo para no liar).
- Cache Components activado (recomendación actual de Next.js): la web pública se cachea con
  `use cache` y se refresca por etiquetas cuando la administradora cambia algo.
- Dependencias extra (aprobadas por ser herramientas del encargo): Prettier (formateador),
  prettier-plugin-tailwindcss (ordena las clases de Tailwind), eslint-config-prettier (evita
  choques entre linter y formateador), @testing-library y jsdom (los pide la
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
- Capa de servidor: cada operación es `xxxCon(db, entrada)` en `datos.ts` y la Server Action solo
  le pasa el cliente con sesión. Así las pruebas ejercitan el mismo código con usuarios reales.
- Acción de administración: doble barrera. El servidor pregunta `soy_administradora()` antes de
  tocar datos (no se fía de nada que envíe el navegador) y la base de datos vuelve a comprobarlo.
- `/api/huecos` es una ruta GET (no Server Action) porque el calendario de reservas consulta huecos
  al cambiar de día sin sesión, y una Server Action es POST y no se debe usar para lecturas.
- Lecturas públicas (servicios, horario, cierres) cacheadas con `use cache` y un cliente sin
  sesión: nunca hay datos de usuario en la caché compartida. Los huecos no se cachean.
- Dependencia `server-only` (la recomienda Next.js): si un archivo de servidor acaba por error en
  el navegador, el build falla en vez de filtrar código.
- Rutas previstas: /entrar, /registro, /cuenta (cliente), /admin (panel). Se crean en las Partes 6 y 7.
- Horario (decisión del usuario, 2026-12-22): lunes a viernes; cerrado sábados, domingos y
  festivos. Festivos nacionales del BOE como cierres de día completo (el encargo ya define los
  cierres como «vacaciones, festivos o franjas bloqueadas»), cargados por migración porque son
  datos reales que también hacen falta en producción.
- Animaciones de entrada con CSS (se ven aunque falle JavaScript y respetan «menos
  movimiento»); Motion solo para seguir al ratón, que CSS no puede hacer.
- Laboratorio con CSS Modules por dirección (se borra en la Parte 5); el sistema definitivo irá en
  tokens de Tailwind.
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

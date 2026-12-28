# Progreso

Se actualiza en cada parada. Estados: ⬜ sin empezar · 🔄 en curso · ⏸️ terminada, esperando «seguimos» · ✅ cerrada.

| Parte | Tema                                   | Estado      |
| ----- | -------------------------------------- | ----------- |
| 0     | Contexto y CLAUDE.md                   | ✅ cerrada  |
| 1     | Base del proyecto                      | ✅ cerrada  |
| 2     | Base de datos y permisos               | ✅ cerrada  |
| 3     | Backend y API                          | ✅ cerrada  |
| 4     | Dirección de diseño (elige el usuario) | ✅ cerrada  |
| 5     | Sistema visual y web pública           | ✅ cerrada  |
| 6     | Cuentas y reserva de citas             | ✅ cerrada  |
| 7     | Panel de administración                | ✅ cerrada  |
| 8     | Revisión de seguridad completa         | ✅ cerrada  |
| R     | Rediseño (antes de la Parte 9)         | ✅ cerrada  |
| P1    | Panel nuevo: el calendario             | ✅ cerrada  |
| P2    | Panel nuevo: ficha, ajustes y móvil    | ✅ cerrada  |
| P3    | Panel nuevo: citas por teléfono        | ✅ cerrada  |
| P4    | Panel nuevo: repaso final              | ✅ cerrada  |
| 9     | Despliegue en Vercel                   | 🔄 en curso |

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

Recomendación: la 1, Remolino. **Elegida por el usuario: la 3, «Al milímetro», sin las notas a
rotulador ni las medidas y ángulos.**

## Parte 5 — 2026-12-22

Hecho:

- **Sistema visual** en `src/app/globals.css` (tokens de Tailwind): colores (papel, espejo, humo,
  niebla, gris, grafito, tinta; rojo rotulador solo para el botón principal; error y éxito),
  tamaños de titular y sección fluidos, márgenes, anchos, radios, sombra, curvas, duraciones y
  animaciones. Componentes base en `src/compartido/ui`: botón y enlace-botón (3 variantes,
  3 tamaños; normal, encima, foco, pulsado, desactivado y cargando), campo de formulario (ayuda,
  error, opcional) y aviso (error, éxito, información). /laboratorio borrado.
- **Web pública** (`src/app/(publico)` y `src/funcionalidades/web`): cabecera fija con menú,
  «Mi cuenta» y «Reservar cita» siempre a mano; menú de móvil lateral; portada definitiva;
  servicios y precios desde la base de datos, cada uno lleva a `/reservar?servicio=…`; galería
  asimétrica con visor ampliado (teclado, flechas, Escape, deslizar con el dedo); opiniones de
  ejemplo marcadas; dirección, teléfono pulsable, WhatsApp, «Cómo llegar» (abre la app de mapas,
  sin mapas incrustados) y horario desde la base de datos con «Abierto ahora» calculado en hora
  de Madrid (incluye festivos y próximos días cerrados); llamada final; pie completo.
- Aviso legal, privacidad y cookies (borradores con aviso visible); páginas 404 y de error con el
  mismo estilo.
- SEO local: título y descripción por página, imagen para compartir, sitemap.xml, robots.txt
  (oculta /cuenta, /admin, /entrar y /api), datos estructurados HairSalon solo con datos de la
  web (horario sacado de la base de datos), icono.

Comprobado:

- Capturas a 375, 768, 1024 y 1440 px (en docs/capturas/parte-5, también menú y visor). Sin
  scroll horizontal en ningún tamaño ni página. Ronda de mejoras tras revisarlas: tramos de
  horario que se partían en dos líneas, doble espacio en «Reservar cita», línea del pie más ancha
  que el contenido, textos legales centrados fuera de la rejilla, nombre largo en la cabecera
  de móvil, fotos de la galería más grandes de lo necesario, enlaces de contacto con área táctil
  de 23 px (ahora ≥ 24).
- Consola del navegador sin errores (las precargas de /reservar y /cuenta, que aún no existen,
  daban 404: se desactivó la precarga en esos enlaces).
- Accesibilidad: foco visible en todo, enlace «Saltar al contenido», menú y visor con `<dialog>`
  (atrapan el foco, Escape, devuelven el foco), textos alternativos en español, contraste AA,
  «menos movimiento» respetado.
- Lighthouse móvil sobre el build de producción (portada): rendimiento 93–98, accesibilidad 100,
  buenas prácticas 100, SEO 100. Escritorio: 100 en todo. Aviso legal: 98/100/100/100.
- Lint, typecheck, format, unit 62/62, e2e 24/24 (+2 que solo aplican en móvil).

## Parte 6 — 2026-12-22

Hecho:

- **Cuentas** (`src/funcionalidades/cuentas`, páginas /entrar, /registro, /recuperar,
  /cuenta/contrasena y ruta /auth/confirmar): registro con nombre, teléfono, email y contraseña;
  confirmación por email; entrar y salir; recuperar contraseña. Las llamadas van del navegador a
  Supabase Auth con un token de Cloudflare Turnstile (invisible salvo que haga falta). Los mensajes
  no dicen si un email tiene cuenta. Tras entrar solo se vuelve a rutas de la propia web.
  Plantillas de correo en español (`supabase/plantillas`).
- **Reserva en 3 pasos** (/reservar): servicio, día y hora, confirmar. Calendario con los días
  sin huecos desactivados (nueva función `dias_con_huecos`), horas en mañana y tarde, «Primer
  hueco libre», resumen siempre visible (servicio, duración, precio, día, hora). Sin sesión se
  ven los huecos y la cuenta se pide al confirmar; la elección viaja en la URL y en el navegador,
  así que sigue ahí tras entrar o tras confirmar el email. Si el hueco se ocupa, se avisa y se
  ofrecen otros sin perder servicio ni día. Doble envío bloqueado. Estados de carga, vacío y
  error. Pantalla final con «pendiente de confirmar», detalles, «Cómo llegar» y «Añadir al
  calendario» (archivo .ics y Google Calendar).
- **Mi cuenta** (/cuenta): próximas y pasadas, estado visible, cancelar con diálogo de
  confirmación (el foco va a «No, mantenerla»); con menos de 24 horas explica por qué no se puede
  y da el teléfono. Editar nombre y teléfono, cambiar contraseña, cerrar sesión.
- Pruebas en navegador contra **Supabase local** (`npm run test:e2e` → `scripts/e2e-local.sh`):
  base de datos desde cero, usuarios de prueba y correos atrapados en Mailpit.
- Textos legales: cookies y privacidad mencionan Turnstile, la reserva guardada en el navegador
  y el futuro servicio de correo. Pasos manuales en `docs/CORREO.md`.

Comprobado:

- Pruebas en navegador 47/47 (escritorio y móvil; 3 no aplican a un tamaño): reservar con sesión
  en menos de 30 s desde un servicio de la portada; reservar entrando a mitad (la elección se
  conserva); hueco ocupado por otra persona justo antes de confirmar; cancelar con confirmación;
  todo el recorrido solo con teclado; registro + confirmación con el enlace del correo;
  recuperación de contraseña con el enlace del correo y entrada con la nueva; email repetido sin
  delatarlo; mismo mensaje para email inexistente y contraseña mal; redirección externa
  rechazada; enlace caducado; /cuenta sin sesión vuelve tras entrar. La verificación de
  Turnstile se ejecuta de verdad (claves de prueba de Cloudflare).
- Integración local 79/79 (nuevas: días con huecos, «mi cita» solo para su dueña, registro con
  CAPTCHA obligatorio, email sin confirmar no entra). Unit 83/83. Lint, typecheck y formato OK.
- Capturas a 375 y 1440 px de los 11 pasos (docs/capturas/parte-6), consola sin errores.
  Corregido tras revisarlas: aviso de «menos de 24 horas» apretado en una línea en escritorio,
  indicador de pasos partido en dos líneas en móvil.
- Corregido por las pruebas: el diálogo de cancelar no ponía el foco en la opción segura (React no
  escribe `autofocus`); Next.js avisaba de leer la hora mientras prepara la página
  (`connection()` en el cliente con sesión y en `ahoraMs()`).

Corregido tras probarlo el usuario: al salir y volver a entrar sin recargar, el botón se
quedaba en «Entrando…». Causa: con Cache Components, Next.js guarda ocultas las páginas ya
visitadas con su estado. Ahora entrar y salir recargan la web entera (tampoco quedan en memoria
datos de la cuenta anterior) y los formularios se reinician al ocultarse tras un envío
(`src/compartido/navegacion.ts`). Nuevas pruebas que navegan con clics sin recargar (fallaban
antes del arreglo). Pruebas en navegador 51/51.

Migración `dias_con_huecos` subida al proyecto de desarrollo (con permiso del usuario);
integración contra el proyecto remoto 72/72 (+7 que solo corren en local).

## Parte 7 — 2026-12-22

Hecho (panel en /admin, `src/funcionalidades/panel` y `src/app/admin`):

- **Hoy** (lo primero al entrar): fecha, cuántas citas hay hoy y cuántas por confirmar; la
  próxima cita en una tarjeta oscura con la hora grande y el teléfono como botón; las
  solicitudes por confirmar agrupadas por día con «Confirmar» y «Cancelar»; la agenda del día
  en una regla con la marca «Ahora, HH:MM».
- **Citas**: vista de día (con anterior / siguiente / hoy), de semana (7 columnas en ordenador,
  lista en móvil; tocar un día abre su vista) y lista con filtros por fechas, estado y búsqueda
  por nombre o teléfono. Cada cita: clienta, teléfono pulsable, servicio, duración, precio, hora
  y estado (texto + punto, nunca solo color). Confirmar y «Completada» en un toque; cancelar y
  «No vino» piden confirmación (el foco va a la opción segura).
- **Servicios**: crear, editar (precio en euros, se guarda en céntimos), ordenar con flechas,
  mostrar u ocultar en la web con un interruptor. La web pública se actualiza al momento.
- **Horario**: franjas por día (añadir, editar, quitar) y cierres de días enteros o de unas
  horas, con motivo interno. Si un cierre pisa citas, avisa con la lista y sus teléfonos y deja
  elegir «Bloquear igualmente» o «Cambiar fechas». **Nunca cancela citas solas.**
- **Acceso**: `exigirPanel()` en el layout (antes de pintar nada del panel) y en cada página.
  Sin sesión → /entrar y vuelta al panel; con cuenta de cliente → la página 404 normal, sin
  pistas de que exista un panel. La base de datos vuelve a comprobarlo (RLS y funciones).
- En /cuenta, la administradora ve un acceso «Abrir el panel».
- Diseño: misma identidad que la web, pero el rojo sigue reservado al «Reservar» público; el
  panel usa botones grafito (`oscuro`) y rojo de error solo para acciones destructivas
  (`peligro`). Nuevo color «aviso» (ámbar oscuro) para «Por confirmar». En móvil, barra inferior
  con 4 pestañas grandes; en ordenador, barra superior. Esqueletos de carga, estados vacíos y
  pantalla de error con «Reintentar» en todas las vistas. Al volver a la pestaña, los datos se
  refrescan solos.

Comprobado:

- Pruebas en navegador 61/61 (escritorio y móvil; 10 nuevas del panel): visitante en /admin →
  redirige a entrar sin recibir nada del panel; cliente en las 4 rutas del panel → 404 y el HTML
  no lleva textos del panel, nombres ni teléfonos de otras personas; confirmar y cancelar una
  cita; crear un servicio y desactivarlo (aparece y desaparece de la portada); bloquear un día con
  una cita: avisa, la cita sigue «Por confirmar» y el día deja de ofrecerse en /reservar.
- Integración local 82/82 (nuevas: citas afectadas por un cierre, solo administradora; búsqueda
  por teléfono); contra el proyecto de desarrollo 75/75 (+7 solo locales). Unit 109/109. Lint,
  typecheck y formato OK.
- Capturas a 375 y 1440 px (docs/capturas/parte-7): Hoy, día, diálogo de cancelar, semana, lista,
  lista vacía, día vacío, servicios con errores de formulario, horario, aviso de cierre y cliente
  en /admin. Consola sin errores. Corregido tras revisarlas: en ordenador las tarjetas de la
  columna estrecha de «Hoy» montaban los botones encima del nombre (ahora la tarjeta se adapta a
  su propio ancho); la tarjeta «Próxima cita» repetía los botones de la lista de debajo.
- Corregido por las pruebas: dos pruebas usaban el mismo día y se pisaban; ahora cada una tiene
  su día fijo (contado desde el principio).

## Parte 8 — 2026-12-28

Hecho: revisión completa con ataques reales en local; 7 fallos corregidos (1 alto, 4 medios, 2
bajos), con prueba cada uno. Informe, excepciones y riesgos aceptados en docs/SEGURIDAD.md.

- Migración `20261228170000_revision_seguridad.sql` aplicada en local y en el proyecto de desarrollo
  (desde el SQL Editor, con permiso del usuario, y apuntada en el registro de migraciones).
- Panel de desarrollo: contraseña mínima 10 y `http://localhost:3000/**` como dirección de vuelta.
  CAPTCHA activado por el usuario con la clave de prueba y comprobado.
- Pruebas: integración local 89/89, remota 80 (+9 solo locales), navegador 73, unitarias 114.
- La sesión de `./scripts/supabase.sh` ha caducado: hace falta `login` antes de volver a usarla.
- Prueba inestable arreglada: `elegirDia` ya no cuenta el día de hoy, que por la tarde se quedaba
  sin huecos a mitad de las pruebas.

## Decisiones

- Turnstile (decisión del usuario, 2026-12-28): se mantiene la clave de **prueba** también al
  publicar, porque es un proyecto de prueba. Hoy la web no arranca con ella fuera de localhost
  (src/config/entorno.ts): en la Parte 9, permitirlo solo con una variable explícita, sin quitar la
  comprobación. Con clientes reales, poner las claves reales (docs/CORREO.md, paso 3).

- CSP con `'unsafe-inline'` en scripts: la alternativa estricta es incompatible con las páginas
  preparadas de antemano (Cache Components). Explicado en docs/SEGURIDAD.md.
- El límite de 10 reservas al día no cuenta las que cancela el salón (`cancelada_por_cliente`).

- Panel: `exigirPanel()` en layout y páginas; un cliente recibe 404 (no «sin permiso») para no
  delatar el panel. Botones del panel sin rojo de marca. Los cierres nunca cancelan citas.
- Pruebas en navegador: `preparar-local.sh` crea 18 usuarios e2e (13–18 son del panel).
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
  movimiento»); Motion solo donde CSS no llega: deslizar fotos con el dedo en el visor, que se
  carga aparte al abrirlo para no pesar en la portada.
- Rojo solo en el botón principal de reservar (el usuario quitó las notas a rotulador; el rojo
  se conserva como color de acción, fácil de cambiar en un token).
- «Abierto ahora» se calcula en el navegador con la hora real: la página sigue siendo estática
  y cacheable, y el estado no se queda viejo.
- Sin mapas de terceros: «Cómo llegar» abre la ruta en la app de mapas del móvil. Así no hay
  cookies de terceros ni banner.
- Enlaces a /reservar y /cuenta sin precarga: son páginas con sesión.
- Lighthouse se ejecuta con la copia instalada en otro proyecto del usuario (no se añadió como
  dependencia).
- Laboratorio con CSS Modules por dirección (se borra en la Parte 5); el sistema definitivo irá en
  tokens de Tailwind.
- Proyecto con fines educativos: no se tienen en cuenta planes de pago ni uso comercial
  (Vercel Hobby y Supabase gratuito valen).
- No se usa el correo de serie de Supabase. En local, Supabase en Docker con «confirmar email» y
  verificación antibots activados; los correos se quedan en Mailpit. Proyecto remoto de
  desarrollo sin confirmación hasta tener SMTP propio; producción con SMTP propio (docs/CORREO.md).
- Pruebas en navegador contra Supabase local (no contra el proyecto remoto): permiten probar los
  correos de verdad y no dejan citas de prueba en el proyecto remoto.
- Claves de prueba de Turnstile en desarrollo; la web no arranca con ellas si la dirección no es
  localhost.
- La reserva a medias se guarda en la URL y en el almacenamiento del navegador (24 h): sobrevive
  al viaje al correo de confirmación, que vuelve sin parámetros (`emailRedirectTo` sin query para
  que Supabase la acepte en la lista de direcciones permitidas).
- Calendario: una sola consulta por mes (`dias_con_huecos`, `security invoker`, máximo 63 días)
  en vez de una por día.
- Hora actual en el servidor siempre tras `connection()` (Cache Components).
- Páginas guardadas ocultas (Cache Components): entrar y salir hacen una carga completa; los
  formularios se reinician al ocultarse solo tras un envío correcto (si sales a medias, lo
  escrito se conserva); el asistente de reserva empieza de cero en cada visita nueva y conserva
  el paso con Atrás/Adelante (`bfcacheId`).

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
- Correos a clientes reales: necesitan dominio y SMTP propio (docs/CORREO.md) antes de publicar.
- Pruebas de permisos contra el proyecto remoto dejan datos; propuesta: además, Supabase local con Docker.

## Rediseño · Fase 1 — 2026-12-28

Encargo: `docs/referencia-diseno/PROMPT.md` (4 fases, dos paradas). Rama `rediseno`, un commit por
fase, sin push. La maqueta aprobada está en esa carpeta, fuera de ESLint y Prettier.

Hecho: tokens nuevos (Anybody para titulares con la utilidad `titular`, corte de 34 px por cada
100, márgenes para pantallas anchas), logotipo SVG (cabecera, menú, pie, panel, icono de pestaña e
imagen para compartir), cabecera integrada en el hero y compacta al bajar, hero y servicios. El hero
es solo CSS (`src/app/estilos/heroe.css`) y se calcula a partir del tamaño del titular. Los
servicios (`src/app/estilos/servicios.css`) son un acordeón accesible con dos composiciones; la foto
se elige por palabras de la categoría (`foto-categoria.ts`) y, si no hay, sale el símbolo.

Decisiones: las categorías se cambian con clic, no al pasar el ratón (camino de la lista se cruzan
otras); categorías inactivas más oscuras que en la maqueta (3,4:1); sombra bajo el menú y bajo el
final del titular para cumplir AA sobre la foto; los precios son los de la base de datos.

Comprobado: lint, typecheck, format y build OK; unitarias 116/116; e2e completas 73 pasan, 3
omitidas, 0 fallos, sin modificar ninguna; después se añadieron 2 pruebas de portada y se pasó ese
archivo (16 pasan, 2 omitidas). Sin desbordes de 320 a 2560 px. Contraste sobre foto ≥ 5:1. Probado
sin JavaScript, con «menos movimiento», 7 categorías, 8 servicios y categoría sin foto.
Lighthouse móvil: rendimiento 90–91, resto 100, CLS 0. **LCP 3,5–3,7 s estimado (objetivo 2,5 s)**;
con la red limitada de verdad, 2,5 s y rendimiento 97. Volver a medir en la Fase 4.

Capturas: `docs/capturas/rediseno/antes` y `docs/capturas/rediseno/fase-1`.

## Rediseño · Fases 2, 3 y 4 — 2026-12-28

El usuario pidió hacerlas seguidas. El panel queda fuera: el encargo cambió ese mismo día y tiene el
suyo en `docs/referencia-panel/PROMPT.md`, sin empezar (esa carpeta y el cambio de
`docs/referencia-diseno/PROMPT.md` son del usuario y están sin guardar en Git).

Hecho en la web pública: galería oscura tras el hero (`estilos/galeria.css`; el color entra con el
corte al pasar el ratón o al centrarse en móvil; la miniatura crece hasta el visor con View
Transitions), opiniones con una cita que se entinta al bajar, «Abierto ahora» como titular con el
horario agrupado, cierre con foto partida (`FotoPartida`), pie con el logotipo de lado a lado, legales,
404 y error (`estilos/secciones.css`).

Hecho en reserva y cuenta (`estilos/reserva.css`): días en una tira continua (semana y mes con
botones), horas grandes y un solo resumen que es columna inclinada desde 1280 px y barra inferior en el
resto. Al elegir la hora no se cambia de pantalla: el resumen ofrece confirmar. Telón de transición que
no espera ni retrasa la navegación. Cita solicitada con el día real, «Mi cuenta» con la próxima cita en
grande. Rojo solo en reservar y confirmar; lo demás usa `oscuro` o `claro`.

Fallo encontrado y corregido: al ir de la portada a otra página la cabecera se quedaba transparente
(Next.js conserva oculta la página anterior y el CSS miraba si había hero). Tiene prueba nueva.

Comprobado: lint, typecheck y build OK; unitarias 117/117; e2e 79 pasan, 3 omitidas (las de un solo
tamaño), 0 fallos, sin modificar ninguna existente. Las de integración no se han pasado: no cambia nada
de servidor ni de base de datos. Portada sin desbordes de 320 a 1920 px. Lighthouse móvil de la portada:
rendimiento 90–91, resto 100, CLS 0, **LCP simulado 3,5–3,7 s (objetivo 2,5 s, no se alcanza)**; con
la red limitada de verdad, LCP 2,0 s y rendimiento 98. Reserva: rendimiento 84 (LCP 2,8 s, 460 ms de
bloqueo), resto 100, CLS 0.

Capturas: `docs/capturas/rediseno/despues` y las comparativas `docs/capturas/rediseno/comparativa-*.jpg`.

## Panel nuevo · Parte 1: el calendario — 2026-12-28

Encargo literal: `docs/referencia-panel/PROMPT.md` (4 partes, con parada en cada una; sustituye al
panel de la Parte 7). La carpeta de referencia está en el repositorio y fuera de ESLint y Prettier.

Hecho: `/admin` es el calendario (día, semana y mes; la vista y la fecha van en la dirección).
Desaparecen «Hoy», «Citas» y el menú de cuatro pestañas; `/admin/citas` redirige. «Servicios» y
«Horario» siguen igual, dentro del botón «Ajustes». Columna con la próxima cita, las citas por
confirmar de cualquier fecha y el buscador. Sin librería de calendario ni cambios en la base de datos.

Decisiones:

- Las posiciones salen de `panel/logica/rejilla.ts` en minutos de reloj local; las horas con citas de
  menos de 30 minutos se estiran para que se lean y se puedan pulsar.
- Las canceladas se ocultan; con «Ver canceladas» van a la derecha y no tapan a las activas.
- Pulsar una cita abre en la columna la tarjeta de antes con todas sus acciones. **Provisional** hasta
  la ficha de la Parte 2. También es provisional que en móvil la semana se desplace de lado.
- «Por confirmar» incluye las de los últimos 30 días que pasaron sin contestar.
- La búsqueda mira lo que viene y 3 meses atrás, ampliable con «Buscar más atrás».
- A petición del usuario: la administradora entra directa al calendario y `/cuenta` la lleva allí. Su
  nombre, teléfono y contraseña se cambian en Ajustes → «Mi nombre y teléfono» (`/admin/datos`).
- «Apuntar cita» no se muestra hasta la Parte 3.
- El calendario se refresca solo cada minuto y al volver a la pestaña, si hay conexión.

Fallo corregido: al pasar de una cita a otra, la ficha reutilizaba la confirmación de «Cancelar» que
estuviera abierta. Ahora cada cita tiene la suya (`key` en `tarjeta-cita.tsx`), con prueba.

Comprobado: lint, formato, typecheck y build OK; unitarias 144/144; integración local 91/91; e2e
85 pasan, 3 omitidas (las de un solo tamaño), 0 fallos. Capturas a 768, 1024, 1440 y 1920 px en `docs/capturas/panel/parte-1`, sin desbordes.
Sin comprobar: Safari, Firefox, un móvil físico y un lector de pantalla real.

Conocido (mitigado en la Parte 2, ver abajo): si dos sesiones cambian servicios casi a la vez, la portada puede servir la
lista anterior (10 de 385 cambios en una prueba forzada; con una sola administradora, 0 de 238). Viene
de la caché de Next.js y ya estaba antes. No está comprobado cuánto dura si nadie cambia nada más.
Puede hacer fallar alguna vez la prueba «crear un servicio y desactivarlo», que corre en dos tamaños
a la vez con la misma cuenta.

## Panel nuevo · Partes 2, 3 y 4 — 2026-12-28

El usuario pidió hacerlas seguidas y parar antes de la Parte 9. Rama `panel-nuevo`, un commit por parte,
unida a `main` y subida a GitHub el mismo día.

**Parte 2.** Ficha en columna, cajón (tableta) u hoja desde abajo (móvil); el cambio de estado se ve al
momento y se deshace si el servidor falla (`panel/ui/cambios.tsx`); móvil con el día por horas, tira de
días y barra inferior; Ajustes con el estilo nuevo. Los títulos del panel solo los recibe la
administradora. La portada rehace servicios y horario cada 5 minutos (`CADA_POCO`): acota la lista
anterior que podía quedar con dos sesiones a la vez. **No se ha comprobado con una prueba propia.**

**Parte 3.** `apuntar_cita` y migración `20261228200000_citas_por_telefono.sql`, aplicada en
local y, con permiso del usuario, en el proyecto de desarrollo (2026-12-28, desde el editor SQL y
anotada en el historial). Panel comprobado contra ese proyecto, sin errores. El día y la hora van en la dirección (`apuntar=1&hora=`); el nombre y el teléfono, nunca.
La consulta de días libres pasa de unos 170 a 192 ms en el peor caso (62 días, en local).

**Parte 4.** Recorrido de una mañana en 1440 y 375 px: confirmar tres, apuntar, buscar, cancelar y
cerrar una tarde. Corregido: botón de Ajustes fuera de la pantalla en móvil; «Apuntar cita» en un día sin
huecos ofrece ir al siguiente día abierto; los cierres van antes que el horario semanal; el aviso «No
cabe» queda junto a «Guardar cita». Borradas 13 piezas sin uso.

Comprobado al final: lint, formato, tipos y build OK; unitarias 155/155; integración local 112/112;
navegador 93 pasan, 3 omitidas (las de un solo tamaño), 0 fallos. Capturas a 375, 768, 1440 y 1920 px en
`docs/capturas/panel/`, sin desbordes. Sin comprobar: Safari, Firefox, un móvil físico y un lector de
pantalla real.

## Parte 9 — en curso (2026-12-28)

Hecho: `docs/DESPLIEGUE.md`, `README.md`, `docs/GUIA-PELUQUERA.md`, funciones de Vercel en Dublín
(`vercel.json`) y modo demostración (`NEXT_PUBLIC_DEMO=si`), con pruebas. Se propone publicar como
demostración: no hay datos reales, dominio ni correo, y el plan Hobby no admite uso comercial.

Pendiente: que el usuario confirme la forma de publicar; crear el Supabase de producción; importar en
Vercel; comprobar en la dirección real (también `Secure` y HSTS) y limpiar los datos de prueba.

### Publicación (2026-12-28)

- Demostración aprobada por el usuario. Dirección prevista: `remolino-peluqueria.vercel.app`.
- Supabase de producción creado: `peluqueria-produccion` (`atwlhbelgppftnocmtbu`, Irlanda). Migraciones y
  seed aplicados por SQL Editor, historial anotado, permisos con la misma huella que la BD local. Sin
  usuarios ni citas. Contraseña mínima 10.
- La contraseña de la base de datos no se guardó: si hace falta, se cambia en Database → Settings.
- **Confirm email** desactivado con permiso del usuario. CAPTCHA sin activar en este proyecto: la clave de
  prueba no frenaría a nadie. Direcciones de Auth puestas.
- Vercel: proyecto `peluqueria-futuria1` (cuenta del curso, Hobby), unido a este repositorio: cada push a
  `main` publica. Cinco variables, solo en Production. Vercel creó una copia del repositorio,
  `peluqueria-futuria1`, que no se usa; el usuario puede borrarla.
- Falta: cuenta de la peluquera, comprobaciones en la dirección real y limpiar los datos de prueba.

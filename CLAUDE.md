# Peluquería: web pública + reservas + panel

Web de una peluquería con reserva de citas (una sola agenda) y panel para la administradora.
Next.js (App Router) + TypeScript estricto + Tailwind + Motion + Supabase (Postgres y Auth) + Zod,
pruebas con Vitest y Playwright, despliegue en Vercel. Zona horaria del negocio: Europe/Madrid.

## Al empezar cada sesión

1. Lee `docs/PROGRESO.md` (dónde vamos y decisiones) y `docs/ENCARGO.md` (encargo literal).
   Lee también `AGENTS.md`: la documentación de esta versión de Next.js está en `node_modules/next/dist/docs/`.
2. Trabaja solo en la parte en curso. **Al terminar una parte, PARA** y espera a que el usuario
   escriba «seguimos». No adelantes trabajo de la siguiente.
3. Parada con formato fijo: qué he hecho · qué he comprobado y resultado · cómo lo revisas (URL y
   pasos) · qué tienes que hacer a mano · qué queda pendiente o dudoso. Actualiza PROGRESO.md.
4. Commit al cerrar cada parte, mensaje en español. Nunca push ni despliegue sin permiso.

## Comunicación

- Español, sin jerga. El usuario no es programador experto: pasos manuales exactos.
- Nunca pedir contraseñas ni claves en el chat: indicar el archivo o panel donde ponerlas.
- Dato que falte → ejemplo marcado `EJEMPLO` en el código y apuntado en `docs/PENDIENTE.md`.
- Antes de usar APIs de Next.js, Supabase, Tailwind o Vercel, consultar su documentación oficial actual.
- Proyecto educativo: sin planes de pago. **No usar el correo de serie de Supabase.**
- Dependencias nuevas: solo las del encargo; cualquier otra, explicarla en una frase antes.

## Comandos

```
npm run dev         # servidor local (falla con mensaje claro si falta una variable de .env.local)
npm run build       # build de producción
npm run lint        # ESLint
npm run typecheck   # next typegen + tsc
npm test            # Vitest: lógica (proyecto «unidad»)
npm run test:integracion        # permisos + servidor contra Supabase de desarrollo (.env.test.local)
npm run test:integracion:local  # lo mismo contra Supabase local en Docker, desde cero
npm run db:tipos    # regenera src/compartido/supabase/tipos.ts desde la BD local
npm run test:e2e    # Playwright sobre el build contra Supabase local, desde cero (escritorio y móvil)
npm run format      # Prettier (format:check para solo comprobar)
```

## Estructura

```
src/app/                 rutas (finas: componen funcionalidades)
  (publico)/             web pública con cabecera y pie: portada y textos legales
  admin/                 panel: page.tsx es el calendario (vista, día, cita o formulario abiertos van
                         en la dirección); (ajustes)/ servicios, horario y datos
src/funcionalidades/     citas/ servicios/ horario/ cuentas/ panel/ web/ (piezas de la web pública)
  <f>/ui/                componentes de interfaz
  <f>/logica/            reglas de negocio puras y esquemas Zod
  <f>/datos.ts           operaciones `xxxCon(db, entrada)`, solo servidor: validan, comprueban
                         permisos y devuelven Resultado. Probadas con clientes reales
  <f>/acciones.ts        Server Actions finas: crean el cliente con sesión y llaman a datos.ts
  <f>/publico.ts         lecturas públicas cacheadas (`use cache` + etiqueta de src/compartido/cache.ts)
src/compartido/          clientes Supabase (supabase/), resultado, mensajes, sesión, validación,
                         rutas.ts (rutas internas), ui/ (botón, campo, aviso, iconos), fotos/
src/app/globals.css      tokens del sistema visual (@theme de Tailwind): usar siempre sus nombres
src/app/estilos/         CSS con geometría propia: heroe.css (hero y cabecera), servicios.css,
                         galeria.css, secciones.css (resto de portada, pie, 404), reserva.css y
                         panel.css (calendario de la administradora)
src/app/fuentes.ts       Anybody (titulares, clase `titular`) y Schibsted Grotesk (textos)
src/proxy.ts             refresca la sesión y redirige /cuenta y /admin a /entrar (no protege)
src/config/negocio.ts    único sitio con nombre, dirección, contacto y redes
src/config/cabeceras.ts  CSP y demás cabeceras: un servicio externo nuevo se permite aquí
src/config/entorno.ts    validación de variables de entorno (Zod)
supabase/migrations/     migraciones SQL versionadas · supabase/seed.sql datos iniciales
tests/                   permisos/ y servidor/ (Vitest contra Supabase) · soporte/ · e2e/ (Playwright)
scripts/                 preparar-local.sh (BD local desde cero + usuarios), pruebas-locales.sh,
                         e2e-local.sh, supabase.sh
docs/                    ENCARGO, PROGRESO, PENDIENTE, PERMISOS, SEGURIDAD, CORREO (pasos manuales de cuentas),
                         DESPLIEGUE (publicar, volver atrás, copias), GUIA-PELUQUERA
```

## Convenciones

- Nombres del dominio en español (citas, servicios, cierres). Funciones cortas, sin código muerto.
- Comentarios en español solo para el porqué: reglas de negocio, seguridad, decisiones raras.
- Precios en céntimos (enteros). Fechas en `timestamptz`; cálculos de día y hora en Europe/Madrid.
- Resultado único (`src/compartido/resultado.ts`): `{ ok: true, datos } | { ok: false, codigo,
mensaje, campos? }`. Textos en `src/compartido/mensajes.ts`; detalle técnico solo en registros
  (`registrarError`) y sin datos personales. Admin: `exigirAdministradora` antes de tocar datos.
- Límites de reserva (2 h antelación, 60 días vista, 3 citas activas, 10 reservas al día, 24 h para cancelar) en un
  único sitio de la base de datos.

## Seguridad: base de datos (Parte 2)

- La clave publicable es pública: **las reglas viven en PostgreSQL**; la web las repite solo para dar mensajes.
- RLS en todas las tablas, una política por operación y rol. GRANT explícitos y mínimos.
- Rol de administradora solo en `private.administradoras` (esquema no expuesto). Nunca en
  `perfiles` ni en `user_metadata`.
- Citas: sin INSERT/UPDATE/DELETE directos. Solo vía funciones `huecos_disponibles`,
  `reservar_cita`, `cancelar_mi_cita`, `cambiar_estado_cita` y `apuntar_cita` (administradora:
  citas por teléfono, sin cuenta, con `contacto_nombre` y `contacto_telefono`). El cliente sale de `auth.uid()`;
  precio, duración y fin se calculan en el servidor.
- Una cita puede no tener cliente: en consultas de administración, nunca `perfiles!inner` a secas.
- Restricción de exclusión: dos citas pendiente/confirmada no se solapan. Límite de 3 citas
  resistente a peticiones simultáneas.
- SECURITY DEFINER: `search_path = ''`, nombres con esquema, comprobación de permisos dentro,
  `REVOKE EXECUTE ... FROM PUBLIC` antes de conceder.
- La app **no usa** la clave secreta (`sb_secret_...`/service_role). Si parece necesaria: parar y explicar.
- Pruebas de permisos solo contra el proyecto de desarrollo (o Supabase local).
- Supabase local usa puertos 586xx (API 58621, BD 58622, Studio 58623, Mailpit 58624): el
  usuario tiene otros proyectos Supabase en los puertos por defecto. No pararlos.
- CLI contra el proyecto remoto: siempre `./scripts/supabase.sh …` (sesión propia en
  ~/.config/supabase-peluqueria; la CLI global del usuario es de otra cuenta). Proyecto de
  desarrollo enlazado: zsnkdquwumuswvsxwoao. Cambios remotos solo con permiso del usuario.
- Tabla de permisos en `docs/PERMISOS.md`: mantenerla al día si cambia una política.

## Seguridad: servidor (Parte 3)

- Clientes con `@supabase/ssr`; `proxy.ts` solo refresca sesión y redirige por comodidad, **no protege**.
- Sesión con `getClaims()` o `getUser()`, **nunca `getSession()`** en servidor.
- Comprobar permisos dentro de cada página privada, Server Action y Route Handler.
- Validar toda entrada con Zod en el servidor (mismos esquemas en formularios).
- Devolver solo los campos que la pantalla necesita. Nada con datos de usuario en caché compartida.
- Redirecciones tras login: solo rutas internas (`rutaInterna` en src/compartido/rutas.ts).
  Mensajes de auth que no revelen si un email existe.
- Registro, entrada y recuperación van del navegador a Supabase Auth con token de Turnstile.
  Claves de prueba de Turnstile solo en local; las pruebas usan Supabase local y Mailpit.
- Rojo (`primario`) solo para reservar y confirmar la cita; el resto, `oscuro`, `secundario` o `claro`.
- No usar `:root:has(...)` para saber en qué página se está: Next.js deja ocultas las anteriores.
- Hora actual en servidor: `await ahoraMs()` (src/compartido/reloj.ts), nunca `Date.now()` suelto.
- `NEXT_PUBLIC_DEMO=si` marca la web publicada como demostración (aviso visible, sin buscadores,
  admite la clave de prueba de Turnstile). Nunca con clientes reales.
- `.env.local` nunca en Git; `.env.example` sin valores reales.

# Revisión de seguridad (Parte 8) — 2026-12-28

Ataques hechos contra la web en local (build de producción) y Supabase local en Docker. En el
proyecto de desarrollo remoto, las pruebas de permisos y una sola llamada del fallo 1 ya corregido.

## Fallos encontrados

| #   | Fallo                                                                                                                                                   | Gravedad | Corrección                                                                                                  | Prueba que lo vigila                           |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| 1   | `dias_con_huecos` con fechas infinitas entraba en un bucle: cualquier visitante ocupaba la base de datos 3 s con cada llamada y podía tumbar la reserva | Alta     | Migración `20261228170000`: rango siempre real y de 62 días como mucho                                      | `tests/permisos/abuso.test.ts`                 |
| 2   | Redirección abierta: `/entrar?siguiente=/.//otra-web.com` llevaba a otra web tras iniciar sesión (útil para robar contraseñas)                          | Media    | `rutaInterna` comprueba también la ruta ya normalizada                                                      | `rutas.test.ts`, `tests/e2e/seguridad.spec.ts` |
| 3   | Reservar y cancelar en bucle sin límite (60 veces en 0,4 s): llena la tabla y permite acaparar                                                          | Media    | Migración: máximo 10 reservas por cliente en 24 h (`max_reservas_dia`). No cuentan las que cancela el salón | `abuso.test.ts`                                |
| 4   | Sin cabeceras de seguridad: la web se podía meter en un marco ajeno y no había freno a scripts de otros sitios                                          | Media    | `src/config/cabeceras.ts`                                                                                   | `cabeceras.test.ts`, `seguridad.spec.ts`       |
| 5   | Tras reservar, un cliente podía vaciar su nombre y teléfono, o usar un nombre invisible: el salón no podía llamarle                                     | Media    | Migración: el contacto se cambia pero no se vacía; sin caracteres invisibles                                | `abuso.test.ts`, `validacion.test.ts`          |
| 6   | Cookies de sesión sin la marca `Secure`                                                                                                                 | Baja     | `src/compartido/supabase/cookies.ts`: `Secure` cuando la web usa https                                      | `cookies.test.ts`                              |
| 7   | Se aceptaban contraseñas como `12345678`                                                                                                                | Baja     | Mínimo 10 caracteres; el formulario rechaza además las de solo cifras o un carácter repetido                | `abuso.test.ts`                                |

**Estado:** corregidos en el código, en local y en el proyecto de desarrollo remoto (migración
aplicada y contraseña mínima en 10; antes estaba en 6). Producción aún no existe y nacerá con todo
aplicado.

## Qué se comprobó

| Punto                     | Cómo                                                                   | Resultado                                                                                               |
| ------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Datos de otras personas   | API directa como cliente A sobre perfil y citas de B, cambiando ids    | Bien: vacío o denegado                                                                                  |
| Hacerse administradora    | `user_metadata` manipulado, tabla privada, funciones de administración | Bien: denegado                                                                                          |
| Acciones del panel        | Las 11 Server Actions, por POST directo con sesión de clienta          | Bien: `sin_permiso` en todas                                                                            |
| Escritura directa         | INSERT/UPDATE en citas, cambiar precio o id, borrar perfil             | Bien: denegado                                                                                          |
| RLS y GRANT               | Inventario de las 7 tablas y 13 funciones en la base de datos local    | Bien: RLS en todas, permisos mínimos                                                                    |
| SECURITY DEFINER          | Lectura de cada función                                                | Bien: `search_path` vacío, permiso comprobado dentro, sin EXECUTE a PUBLIC                              |
| Security Advisor          | Panel del proyecto de desarrollo, tras la migración                    | Bien: 0 errores. Los 9 avisos y 2 sugerencias son los justificados en docs/PERMISOS.md                  |
| Inyección SQL             | Textos con SQL en nombres e ids                                        | Bien: se tratan como texto o se rechazan                                                                |
| XSS                       | `<script>` en el nombre; búsqueda de HTML sin escapar en el código     | Bien: React lo escapa. El único HTML directo (datos para buscadores) escapa `<`                         |
| Valores extremos          | Fechas infinitas o remotas, textos largos, campos de más               | Fallos 1 y 5; el resto se rechaza                                                                       |
| Redirecciones             | Direcciones con puntos, barras y codificación                          | Fallo 2                                                                                                 |
| CSRF                      | Acción con sesión válida y origen de otra web                          | Bien: rechazada; cookies `SameSite=Lax`                                                                 |
| Caché                     | Cabeceras de las páginas con sesión                                    | Bien: `no-store`. La caché compartida usa un cliente sin sesión                                         |
| Token falsificado         | Token sin firma (`alg: none`)                                          | Bien: 401                                                                                               |
| Cierre de sesión          | Reutilizar los tokens tras salir                                       | El de renovación deja de valer. El de acceso, si alguien lo copió antes, dura hasta 1 h (riesgo 2)      |
| Fuerza bruta y registros  | Entrar, registrarse y recuperar sin CAPTCHA                            | Bien en local: rechazado. En remoto, entrar sin CAPTCHA también se rechaza. No se hizo un ataque masivo |
| Secretos                  | Código, todo el historial de Git y archivos que recibe el navegador    | Bien: solo la clave publicable. Ningún `.env` real en Git                                               |
| Dependencias              | `npm audit`                                                            | 0 vulnerabilidades                                                                                      |
| Registros                 | Lectura de `registrarError`                                            | Bien: operación y código, sin datos personales                                                          |
| Borrado de cuenta         | Borrar un usuario en local                                             | Bien: desaparecen perfil, citas y sesiones                                                              |
| `Secure` y HSTS con https | Solo con pruebas unitarias                                             | **No comprobado en una web https real**: se comprueba tras desplegar (Parte 9)                          |

## Cabeceras y excepciones de la CSP

Solo se permite cargar cosas de la propia web, conectar con nuestro Supabase y usar Turnstile
(`challenges.cloudflare.com`). Nadie puede meter la web en un marco. Excepciones:

- **`script-src 'unsafe-inline'`**. Next.js incrusta scripts en las páginas preparadas de antemano. La
  alternativa estricta (un código por visita) obliga a generar cada página en cada visita; la guía de
  Next.js la declara incompatible con el modo que usa esta web. Consecuencia: si apareciera un fallo de
  XSS, la CSP no lo pararía del todo, aunque sí limita a dónde se podrían enviar datos.
- **`style-src-attr 'unsafe-inline'`**. Lo usan las fotos de `next/image`. No permite ejecutar código.
- **`'unsafe-eval'`** y estilos en línea: solo en desarrollo.

HSTS se envía solo con https (dos años, sin incluir subdominios por si el dominio tiene otros usos).

## Riesgos bajos aceptados

1. Con la confirmación de email activa, Supabase puede responder «ya registrado» a quien llame a su API
   directamente. La web no lo muestra y cada intento exige pasar el CAPTCHA.
2. Un token de acceso robado vale hasta 1 h tras cerrar sesión: es como funciona Supabase.
3. Las cookies de sesión no son `HttpOnly`: el navegador las necesita para hablar con Supabase Auth.
4. Con la sesión abierta se puede cambiar la contraseña sin escribir la anterior. No dejar el panel
   abierto en un ordenador compartido.
5. `/api/dias` y `/api/huecos` son públicas y no tienen límite por IP. Cada llamada está acotada; si
   hubiera abuso, se añadiría una regla en el cortafuegos de Vercel.
6. Una persona con varios emails puede tener varias cuentas. Lo frenan el CAPTCHA, la confirmación
   del email y que el salón puede cancelar.

## Privacidad: petición de borrado de cuenta

Solo se guardan nombre, teléfono, email y citas. Si una clienta pide el borrado:

1. Comprueba que la petición llega desde el email de su cuenta.
2. Supabase → **Authentication → Users** → busca el email → menú de los tres puntos → **Delete user**.
3. Se borran su perfil y **todas** sus citas, también las futuras (el hueco queda libre), y no se puede
   deshacer. Si hay obligación de conservar algún dato, anótalo antes.
4. Contéstale en el plazo legal (un mes como norma general).

### Quien reservó por teléfono

No tiene cuenta: su nombre y teléfono están solo en sus citas. Para borrarlos sin perder la cita,
en Supabase → **SQL Editor**, con su teléfono en lugar del de ejemplo:

```sql
update public.citas set contacto_nombre = 'Borrado', contacto_telefono = '000000000'
where contacto_telefono = '600000000';
```

## Citas por teléfono — 2026-12-28

Migración `20261228200000_citas_por_telefono.sql`. Revisado y probado en Supabase local
(`tests/permisos/telefono.test.ts` y `tests/servidor/telefono.test.ts`):

- `apuntar_cita` comprueba dentro que llama la administradora, tiene `search_path` vacío y solo
  `EXECUTE` para usuarios con sesión. Un visitante recibe «denegado» y una clienta, `sin_permiso`.
- Sigue sin haber `INSERT`, `UPDATE` ni `DELETE` directos en `citas`, tampoco para la administradora.
- La política de lectura no cambia. Estas citas no tienen cliente, así que ninguna clienta las ve
  ni las cancela, aunque sepa su identificador.
- Web y teléfono a la vez en el mismo hueco: entra una (repetido 5 veces).
- El nombre y el teléfono no van en la dirección de la página ni en los registros de errores.

## Pendiente a mano

**En producción (Parte 9)**: contraseña mínima 10 y CAPTCHA activado. Por decisión del
usuario se mantiene la clave de prueba mientras sea un proyecto de prueba: **no frena a los robots**, así
que habría que cambiarla antes de tener clientes reales.

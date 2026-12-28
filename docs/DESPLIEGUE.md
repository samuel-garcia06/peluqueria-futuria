# Publicar la web

Hay dos formas. **Ahora toca la A.**

|                      | A. Demostración                                     | B. Peluquería de verdad                      |
| -------------------- | --------------------------------------------------- | -------------------------------------------- |
| Para qué             | Enseñar el proyecto                                 | Clientes reales                              |
| Dirección            | `algo.vercel.app`                                   | Dominio propio                               |
| Contenido de ejemplo | Se queda; un aviso dice que la peluquería no existe | Hay que sustituirlo todo (docs/PENDIENTE.md) |
| Google               | No aparece                                          | Aparece                                      |
| Antibots (Turnstile) | Clave de prueba: **no frena a los robots**          | Clave real                                   |
| Correos              | No se envían; al registrarse se entra directamente  | SMTP propio (docs/CORREO.md, paso 4)         |
| Contraseña olvidada  | No funciona (no hay correo)                         | Funciona                                     |
| Plan de Vercel       | Hobby, gratis: solo uso personal o no comercial     | Pro (de pago): Hobby no admite uso comercial |

Nunca pegues claves ni contraseñas en el chat.

## A. Demostración

### 1. Supabase de producción, separado del de desarrollo

El plan gratuito permite dos proyectos activos por persona.

1. [supabase.com/dashboard](https://supabase.com/dashboard) → **New project**.
2. Nombre: `peluqueria-produccion`. Región: **West EU (Ireland)**, la misma que el de desarrollo.
3. **Database password → Generate a password**. Guárdala en tu gestor de contraseñas.
4. **Create new project** y espera a que termine.

### 2. Tablas y datos

Las migraciones crean las tablas, los permisos y los festivos. `supabase/seed.sql` pone los servicios y
el horario; no crea usuarios ni citas. En la terminal, dentro del proyecto:

```bash
./scripts/supabase.sh login                                     # se abre el navegador
./scripts/supabase.sh db push --remote=REFERENCIA --dry-run     # solo enseña lo que haría
./scripts/supabase.sh db push --remote=REFERENCIA
```

`REFERENCIA` es el código que sale en la dirección del proyecto nuevo (`/project/REFERENCIA`). Después,
**SQL Editor** → pega el contenido de `supabase/seed.sql` → **Run**, una sola vez.

### 3. Ajustes de cuentas (proyecto nuevo → Authentication)

1. **Sign In / Providers → Email**: **Confirm email** desactivado (no hay correo) y **Minimum password
   length** en `10`.
2. **Attack Protection**: en la demostración, sin activar (la clave de prueba no frena a nadie). Con clientes
   reales, CAPTCHA **Turnstile** con las claves reales.
3. **URL Configuration**: Site URL `https://NOMBRE.vercel.app` y en Redirect URLs `https://NOMBRE.vercel.app/**`.

### 4. Vercel

1. [vercel.com/new](https://vercel.com/new) → conecta GitHub → **Import** en `peluqueria-futuria`.
   No pegues la dirección del repositorio en la casilla: Vercel haría una copia y publicaría desde ella.
2. Nombre del proyecto: decide la dirección (`NOMBRE.vercel.app`).
3. **Environment Variables**:

| Variable                               | Production                               | Preview y Development                   |
| -------------------------------------- | ---------------------------------------- | --------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | la del proyecto nuevo                    | la del proyecto de desarrollo           |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | la `sb_publishable_…` del proyecto nuevo | la `sb_publishable_…` del de desarrollo |
| `NEXT_PUBLIC_SITE_URL`                 | `https://NOMBRE.vercel.app`              | `http://localhost:3000`                 |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`       | `1x00000000000000000000AA`               | `1x00000000000000000000AA`              |
| `NEXT_PUBLIC_DEMO`                     | `si`                                     | `si`                                    |

Son todas públicas. La clave secreta de Supabase (`sb_secret_…`) **no se pone en ningún sitio**.

4. **Deploy**. Las funciones se ejecutan en Dublín (`vercel.json`), junto a la base de datos.
5. Si cambias una variable, hay que volver a desplegar: **Deployments → ⋮ → Redeploy**.

### 5. Cuenta de la peluquera

1. Regístrate en la web publicada con el email de la peluquera.
2. Supabase (proyecto nuevo) → **SQL Editor**, con su email:

```sql
insert into private.administradoras (usuario_id)
select id from auth.users where email = 'EMAIL-DE-LA-PELUQUERA';
```

3. Cierra sesión y vuelve a entrar: se abre el calendario.

### 6. Comprobar en la dirección real

Portada · registro · reserva · confirmarla en el panel · cancelarla · apuntar una por teléfono ·
`/admin` con una clienta da «no encontrada» · cabeceras de seguridad · cookies con `Secure`. Al acabar,
borrar los datos de prueba, viendo antes la lista.

## B. Para una peluquería de verdad

Lo mismo, y además: repasar docs/PENDIENTE.md entero (nombre, dirección, teléfono, fotos, opiniones,
precios y textos legales revisados por un profesional), dominio propio, SMTP y **Confirm email** activado,
claves reales de Turnstile, repositorio privado, plan Pro de Vercel y **quitar `NEXT_PUBLIC_DEMO`**. Sin
esa variable la web se niega a publicarse con la clave antibots de prueba.

## Si algo sale mal: volver a la versión anterior

1. Vercel → tu proyecto → tarjeta **Production Deployment** → **Instant Rollback** → **Continue** →
   **Confirm Rollback**. Con el plan gratuito solo se puede volver a la versión **inmediatamente anterior**.
2. Eso cambia la web, **no la base de datos** ni las variables. Las migraciones se corrigen con otra
   migración, nunca borrando a mano.
3. Tras volver atrás, los siguientes cambios no se publican solos hasta deshacerlo (botón **Manage**).

## Copias de seguridad

El plan gratuito de Supabase **no incluye copias**. Haz una antes de cada cambio de base de datos y,
con citas de verdad, cada semana:

```bash
mkdir -p ~/copias-peluqueria
./scripts/supabase.sh db dump --remote=REFERENCIA -f ~/copias-peluqueria/estructura.sql
./scripts/supabase.sh db dump --remote=REFERENCIA --data-only -f ~/copias-peluqueria/datos.sql
```

Llevan datos personales: guárdalas fuera del proyecto y no las subas a GitHub.

## Mantenimiento

- **Cada semana**: entrar en la web. Supabase puede pausar un proyecto gratuito con poca actividad durante
  7 días; se reactiva desde su panel.
- **Cada mes**: `npm audit` y `npm outdated`; actualizar y pasar las pruebas antes de publicar.
- **Cada otoño**: añadir los festivos del año siguiente (docs/PENDIENTE.md).

Fuentes: [regiones](https://vercel.com/docs/functions/configuring-functions/region) ·
[volver atrás](https://vercel.com/docs/instant-rollback) ·
[variables](https://vercel.com/docs/environment-variables) ·
[condiciones de Vercel](https://vercel.com/legal/terms) ·
[copias de Supabase](https://supabase.com/docs/guides/platform/backups) ·
[Supabase en producción](https://supabase.com/docs/guides/deployment/going-into-prod)

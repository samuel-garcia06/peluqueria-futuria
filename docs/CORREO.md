# Cuentas: correo, verificación antibots y direcciones

Qué hay que configurar a mano para que el registro, la confirmación del email y la recuperación
de contraseña funcionen. **Nunca pegues claves en el chat**: cada paso dice dónde ponerlas.

## Cómo está ahora

| Dónde                         | Confirmar email | Verificación antibots (Turnstile)   | Correos                                |
| ----------------------------- | --------------- | ----------------------------------- | -------------------------------------- |
| Supabase local (Docker)       | Activado        | Activada con la clave de **prueba** | No salen: se ven en Mailpit (`:58624`) |
| Proyecto de desarrollo remoto | Desactivado     | Activada con la clave de **prueba** | Ninguno (no se usa el correo de serie) |
| Producción (Parte 9)          | Activado        | Clave **real** (paso 3)             | SMTP propio (paso 4)                   |

Las pruebas automáticas (`npm run test:e2e` y `npm run test:integracion:local`) usan Supabase
local: registran cuentas, abren el enlace del correo en Mailpit y cambian contraseñas sin
enviar nada a internet.

Las claves de prueba de Turnstile son públicas y las publica Cloudflare: la de la web
(`1x00000000000000000000AA`) aprueba siempre, y la secreta de prueba
(`1x0000000000000000000000000000000AA`) acepta siempre. **Nunca en producción**: la web se niega a
arrancar si ve una clave de prueba con una dirección que no es `localhost`.

## 1. Direcciones permitidas (proyecto de desarrollo)

Supabase solo redirige a direcciones de esta lista después de confirmar un email o de pedir
otra contraseña.

1. Entra en [supabase.com/dashboard](https://supabase.com/dashboard) y abre el proyecto de
   desarrollo (`zsnkdquwumuswvsxwoao`).
2. Menú izquierdo: **Authentication → URL Configuration**.
3. **Site URL**: `http://localhost:3000`. Pulsa **Save**.
4. **Redirect URLs** → **Add URL**: `http://localhost:3000/**`. Guarda.

## 2. Verificación antibots en el proyecto de desarrollo

Así el proyecto remoto también exige la verificación, como hará producción. Con la clave
secreta de prueba, la web en `localhost` y las pruebas automáticas siguen funcionando.

1. Mismo proyecto: **Authentication → Bot and Abuse Protection** (en algunas versiones del
   panel se llama **Attack Protection**).
2. Activa **Enable CAPTCHA protection**.
3. **Choose CAPTCHA Provider**: **Turnstile by Cloudflare**.
4. **Captcha secret**: `1x0000000000000000000000000000000AA` (la de prueba; no es secreta).
5. **Save**.

En `.env.local` ya está puesta la clave de prueba de la web
(`NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA`). No hace falta tocar nada más.

## 3. Claves reales de Turnstile (para producción, Parte 9)

1. Entra en [dash.cloudflare.com](https://dash.cloudflare.com) (la cuenta gratuita sirve).
2. Menú izquierdo: **Turnstile** → **Add widget**.
3. Nombre: el de la peluquería. **Hostname**: el dominio de la web (por ejemplo
   `remolinopeluqueria.es`, sin `https://`). Modo: **Managed**. Crea el widget.
4. Cloudflare te da dos claves:
   - **Site Key**: va en Vercel → tu proyecto → Settings → Environment Variables, con el nombre
     `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (es pública, la ve el navegador).
   - **Secret Key**: va **solo** en el proyecto de Supabase de producción → Authentication →
     Bot and Abuse Protection → Captcha secret. No la pongas en Vercel ni en ningún archivo.

## 4. Correo propio (SMTP) para clientes reales

El correo de serie de Supabase no se usa: solo envía a los miembros del equipo del proyecto y
con un límite muy bajo. Para que lleguen los correos de confirmación y de cambio de contraseña
hace falta un servicio de envío con un dominio propio.

1. **Dominio.** Hace falta uno (el mismo de la web vale, por ejemplo `remolinopeluqueria.es`).
2. **Servicio de envío.** Por ejemplo Resend o Brevo, que tienen plan gratuito. Crea la cuenta,
   añade tu dominio y copia en tu proveedor de dominio los registros DNS (SPF, DKIM) que te
   indique, hasta que el servicio marque el dominio como verificado. Sin este paso los correos
   acaban en spam.
3. En el servicio de envío, crea unas credenciales SMTP. Te dará servidor, puerto, usuario y
   contraseña.
4. En Supabase (producción): **Authentication → Emails → SMTP Settings** → activa **Enable
   Custom SMTP** y rellena:
   - Sender email: `citas@tu-dominio` · Sender name: el nombre de la peluquería.
   - Host, Port, Username y Password: los del paso 3 (la contraseña se escribe ahí, nunca en
     el chat ni en el proyecto).
5. **Authentication → Rate Limits**: revisa «Rate limit for sending emails» (con SMTP propio
   empieza en 30 por hora; súbelo si hace falta).
6. **Plantillas.** En **Authentication → Emails → Templates**:
   - **Confirm signup**: asunto «Confirma tu cuenta»; en el cuerpo pega todo el contenido de
     `supabase/plantillas/confirmar-cuenta.html`.
   - **Reset password**: asunto «Cambia tu contraseña»; pega
     `supabase/plantillas/recuperar-contrasena.html`.
   - En las dos, cambia «Remolino Peluquería» (EJEMPLO) por el nombre real.
7. **Authentication → Sign In / Providers → Email**: activa **Confirm email** y pon
   **Minimum password length** en `10`.
8. **Authentication → URL Configuration**: Site URL = la dirección de la web
   (`https://tu-dominio`) y en Redirect URLs añade `https://tu-dominio/**`.

Prueba final: crea una cuenta con tu correo, comprueba que llega el email, que el botón te lleva
a «Mi cuenta» y que «¿Has olvidado tu contraseña?» también funciona.

## Mientras no haya SMTP en el proyecto de desarrollo remoto

- «Confirm email» sigue desactivado: al registrarte en `localhost:3000` entras directamente.
- No uses «¿Has olvidado tu contraseña?» contra el proyecto remoto: tiraría del correo de serie.
  La recuperación se prueba en Supabase local (`npm run test:e2e`).

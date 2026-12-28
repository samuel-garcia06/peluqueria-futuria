import { z } from "zod";

// Un valor vacío en .env ("CLAVE=") cuenta como ausente: si es obligatoria se avisa de que
// falta, y si es opcional se acepta.
const vacioComoAusente = <T extends z.ZodType>(esquema: T) =>
  z.preprocess(
    (valor) => (typeof valor === "string" && valor.trim() === "" ? undefined : valor),
    esquema,
  );

const texto = (mensaje: string) => vacioComoAusente(z.string({ error: mensaje }).trim());

const esLocal = (url: URL) => ["localhost", "127.0.0.1"].includes(url.hostname);

const urlSegura = (nombre: string) =>
  texto("falta").pipe(
    z.url({ error: "no es una URL válida (debe empezar por https://)" }).refine(
      (valor) => {
        // Zod sigue con este paso aunque la URL sea inválida; ese error ya está avisado arriba.
        if (!URL.canParse(valor)) return true;
        const url = new URL(valor);
        // http solo se admite en local (Supabase con Docker y el servidor de desarrollo).
        return url.protocol === "https:" || (url.protocol === "http:" && esLocal(url));
      },
      { error: `${nombre} debe usar https:// (http:// solo en localhost)` },
    ),
  );

const clavePublicable = texto("falta").superRefine((valor, ctx) => {
  // Error grave y frecuente: pegar la clave secreta, que daría acceso total a la base de datos.
  if (valor.startsWith("sb_secret_")) {
    ctx.addIssue({
      code: "custom",
      message:
        "¡has pegado la clave SECRETA! Bórrala de aquí ahora y usa la publicable (sb_publishable_...)",
    });
  } else if (valor.startsWith("eyJ")) {
    ctx.addIssue({
      code: "custom",
      message: "es la clave antigua «anon»; usa la nueva publicable (sb_publishable_...)",
    });
  } else if (!valor.startsWith("sb_publishable_")) {
    ctx.addIssue({ code: "custom", message: "debe empezar por sb_publishable_" });
  }
});

// Claves de prueba oficiales de Cloudflare Turnstile (1x…, 2x…, 3x… seguidas de ceros).
export const esClavePruebaTurnstile = (clave: string) => /^[123]x0{20}[A-F]{2}$/.test(clave);

export const esquemaEntorno = z
  .object({
    NEXT_PUBLIC_SUPABASE_URL: urlSegura("NEXT_PUBLIC_SUPABASE_URL"),
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: clavePublicable,
    NEXT_PUBLIC_SITE_URL: urlSegura("NEXT_PUBLIC_SITE_URL"),
    // Clave pública del CAPTCHA (Cloudflare Turnstile). En tu ordenador vale la de prueba.
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: texto(
      "falta (en tu ordenador usa la de prueba: 1x00000000000000000000AA)",
    ),
    // «si» = web de demostración: admite la clave de prueba, avisa a quien entra y no sale en
    // los buscadores. Para una peluquería de verdad, no ponerla.
    NEXT_PUBLIC_DEMO: vacioComoAusente(
      z.literal("si", { error: 'solo admite "si" (o no ponerla)' }).optional(),
    ),
  })
  .superRefine((valores, ctx) => {
    // Una clave de prueba deja pasar a cualquiera: nunca en una web con clientes reales.
    if (valores.NEXT_PUBLIC_DEMO) return;
    if (!URL.canParse(valores.NEXT_PUBLIC_SITE_URL)) return;
    const local = esLocal(new URL(valores.NEXT_PUBLIC_SITE_URL));
    if (!local && esClavePruebaTurnstile(valores.NEXT_PUBLIC_TURNSTILE_SITE_KEY)) {
      ctx.addIssue({
        code: "custom",
        path: ["NEXT_PUBLIC_TURNSTILE_SITE_KEY"],
        message: "es una clave de PRUEBA: en la web publicada usa la clave real de Cloudflare",
      });
    }
  });

export type Entorno = z.infer<typeof esquemaEntorno>;

export class ErrorEntorno extends Error {
  override name = "ErrorEntorno";
}

export function validarEntorno(fuente: Record<string, string | undefined>): Entorno {
  const resultado = esquemaEntorno.safeParse(fuente);
  if (resultado.success) return resultado.data;

  const lineas = resultado.error.issues.map(
    (fallo) => `  - ${fallo.path.join(".")}: ${fallo.message}`,
  );
  throw new ErrorEntorno(
    [
      "Faltan variables de entorno o no son válidas:",
      ...lineas,
      "Revísalas en el archivo .env.local (tienes un modelo en .env.example).",
    ].join("\n"),
  );
}

// Next.js solo incrusta las variables NEXT_PUBLIC_ en el código del navegador cuando se
// escriben literalmente como process.env.NOMBRE; por eso no se pasa process.env entero.
export const entorno = (): Entorno =>
  validarEntorno({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
    NEXT_PUBLIC_DEMO: process.env.NEXT_PUBLIC_DEMO,
  });

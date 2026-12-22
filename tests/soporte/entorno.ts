import { existsSync } from "node:fs";
import { z } from "zod";

// Las credenciales de los usuarios de prueba viven en un archivo ignorado por Git:
// .env.test.local para el proyecto de desarrollo, o el que indique PRUEBAS_ENV
// (scripts/pruebas-locales.sh usa .env.pruebas-local para Supabase en Docker).
const archivo = process.env.PRUEBAS_ENV ?? ".env.test.local";
if (!existsSync(archivo)) {
  throw new Error(
    `No existe ${archivo}. Crea las credenciales de prueba siguiendo docs/PROGRESO.md (Parte 2).`,
  );
}
process.loadEnvFile(archivo);

const credencial = (prefijo: string) => ({
  email: process.env[`${prefijo}_EMAIL`],
  password: process.env[`${prefijo}_PASSWORD`],
});

const esquema = z.object({
  url: z.url(),
  clave: z.string().startsWith("sb_publishable_", "Usa la clave publicable, nunca la secreta"),
  clienteA: z.object({ email: z.email(), password: z.string().min(1) }),
  clienteB: z.object({ email: z.email(), password: z.string().min(1) }),
  administradora: z.object({ email: z.email(), password: z.string().min(1) }),
  // Buzón de Mailpit (solo Supabase local): ahí llegan los correos de confirmación.
  correo: z.url().optional(),
});

export const entorno = esquema.parse({
  url: process.env.PRUEBAS_SUPABASE_URL,
  clave: process.env.PRUEBAS_SUPABASE_PUBLISHABLE_KEY,
  clienteA: credencial("PRUEBAS_CLIENTE_A"),
  clienteB: credencial("PRUEBAS_CLIENTE_B"),
  administradora: credencial("PRUEBAS_ADMINISTRADORA"),
  correo: process.env.PRUEBAS_CORREO_URL || undefined,
});

// Algunas pruebas (registro con metadatos manipulados) crean usuarios nuevos: solo se
// ejecutan contra Supabase local, para no generar correos ni cuentas en el proyecto remoto.
export const esLocal = ["localhost", "127.0.0.1"].includes(new URL(entorno.url).hostname);

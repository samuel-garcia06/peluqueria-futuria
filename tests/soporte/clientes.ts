import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { entorno } from "./entorno";

type Credencial = { email: string; password: string };
export type Sesion = { db: SupabaseClient; id: string };

// Solo la clave publicable: las pruebas ven la base de datos igual que un atacante.
export const crearVisitante = (): SupabaseClient =>
  createClient(entorno.url, entorno.clave, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

// Token de prueba oficial de Cloudflare Turnstile. Lo aceptan las claves secretas de prueba
// (Supabase local y proyecto de desarrollo) y se ignora si el CAPTCHA está desactivado.
export const TOKEN_CAPTCHA_PRUEBA = "XXXX.DUMMY.TOKEN.XXXX";

export async function iniciarSesion({ email, password }: Credencial): Promise<Sesion> {
  const db = crearVisitante();
  const { data, error } = await db.auth.signInWithPassword({
    email,
    password,
    options: { captchaToken: TOKEN_CAPTCHA_PRUEBA },
  });
  if (error || !data.user) {
    throw new Error(`No se pudo iniciar sesión con ${email}: ${error?.message ?? "sin usuario"}`);
  }
  return { db, id: data.user.id };
}

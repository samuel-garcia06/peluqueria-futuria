import { createBrowserClient } from "@supabase/ssr";
import { entorno } from "@/config/entorno";
import { opcionesCookies } from "./cookies";
import type { Database } from "./tipos";

// Cliente para el navegador. Se usa para registro, inicio de sesión y recuperación de
// contraseña (Parte 6): así los límites de intentos de Supabase se aplican a la IP de cada
// persona y no a la del servidor.
export function crearClienteNavegador() {
  const { NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY } = entorno();
  return createBrowserClient<Database>(
    NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    { cookieOptions: opcionesCookies() },
  );
}

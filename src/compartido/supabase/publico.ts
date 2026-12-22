import "server-only";
import { createClient } from "@supabase/supabase-js";
import { entorno } from "@/config/entorno";
import type { Database } from "./tipos";

// Cliente SIN sesión, para datos públicos (servicios, horario, huecos). Es el único que se
// puede usar dentro de funciones con "use cache", porque no lee cookies: así nada de un
// usuario puede acabar en la caché compartida.
export function crearClientePublico() {
  const { NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY } = entorno();
  return createClient<Database>(NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

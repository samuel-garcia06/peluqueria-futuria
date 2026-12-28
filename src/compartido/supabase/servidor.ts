import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { entorno } from "@/config/entorno";
import { opcionesCookies } from "./cookies";
import type { Database } from "./tipos";

// Cliente con la sesión del usuario (cookies). Uno nuevo por petición: nunca global.
// `connection()`: lo que depende de la sesión se calcula siempre en la petición real (la
// librería mira la hora para saber si la sesión ha caducado).
export async function crearClienteServidor() {
  const [almacen] = await Promise.all([cookies(), connection()]);
  const { NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY } = entorno();
  return createServerClient<Database>(
    NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookieOptions: opcionesCookies(),
      cookies: {
        getAll: () => almacen.getAll(),
        setAll(cookiesNuevas) {
          try {
            for (const { name, value, options } of cookiesNuevas) almacen.set(name, value, options);
          } catch {
            // Los Server Components no pueden escribir cookies. No pasa nada: proxy.ts ya
            // renueva la sesión en cada petición.
          }
        },
      },
    },
  );
}

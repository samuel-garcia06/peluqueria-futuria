import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { entorno } from "@/config/entorno";
import type { Database } from "./tipos";

// Cliente con la sesión del usuario (cookies). Uno nuevo por petición: nunca global.
export async function crearClienteServidor() {
  const almacen = await cookies();
  const { NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY } = entorno();
  return createServerClient<Database>(
    NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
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

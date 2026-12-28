import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { entorno } from "@/config/entorno";
import { opcionesCookies } from "./cookies";
import type { Database } from "./tipos";

// Rutas que piden sesión. Redirigir aquí es solo comodidad: cada página y cada acción
// vuelve a comprobar la sesión y los permisos por su cuenta.
const RUTAS_PRIVADAS = ["/cuenta", "/admin"];

export async function actualizarSesion(peticion: NextRequest) {
  let respuesta = NextResponse.next({ request: peticion });
  const { NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY } = entorno();

  const supabase = createServerClient<Database>(
    NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookieOptions: opcionesCookies(),
      cookies: {
        getAll: () => peticion.cookies.getAll(),
        setAll(cookiesNuevas, cabeceras) {
          for (const { name, value } of cookiesNuevas) peticion.cookies.set(name, value);
          respuesta = NextResponse.next({ request: peticion });
          for (const { name, value, options } of cookiesNuevas)
            respuesta.cookies.set(name, value, options);
          // Cache-Control/Expires/Pragma: evitan que una caché compartida guarde la respuesta
          // con la cookie de sesión de otra persona.
          for (const [clave, valor] of Object.entries(cabeceras))
            respuesta.headers.set(clave, valor);
        },
      },
    },
  );

  // Según Supabase, no debe haber código entre crear el cliente y getClaims(): getClaims()
  // es lo que renueva la sesión; sin él los usuarios pueden perder la sesión al azar.
  const { data } = await supabase.auth.getClaims();

  const ruta = peticion.nextUrl.pathname;
  const esPrivada = RUTAS_PRIVADAS.some((base) => ruta === base || ruta.startsWith(`${base}/`));
  if (!data?.claims && esPrivada) {
    const destino = peticion.nextUrl.clone();
    destino.pathname = "/entrar";
    destino.search = "";
    destino.searchParams.set("siguiente", ruta);
    const redireccion = NextResponse.redirect(destino);
    // Conservar las cookies y cabeceras de caché que haya fijado Supabase.
    for (const cookie of respuesta.cookies.getAll()) redireccion.cookies.set(cookie);
    for (const cabecera of ["cache-control", "expires", "pragma"]) {
      const valor = respuesta.headers.get(cabecera);
      if (valor) redireccion.headers.set(cabecera, valor);
    }
    return redireccion;
  }

  return respuesta;
}

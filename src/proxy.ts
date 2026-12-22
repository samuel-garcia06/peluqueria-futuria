import type { NextRequest } from "next/server";
import { actualizarSesion } from "@/compartido/supabase/proxy";

// Renueva la sesión de Supabase en cada petición. NO es una barrera de seguridad.
export async function proxy(peticion: NextRequest) {
  return actualizarSesion(peticion);
}

export const config = {
  matcher: [
    // Todo salvo archivos estáticos e imágenes.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|txt|xml)$).*)",
  ],
};

import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { RUTAS, rutaDeVuelta } from "@/compartido/rutas";
import { crearClienteServidor } from "@/compartido/supabase/servidor";

// Destino de los enlaces de los correos (confirmar cuenta y cambiar contraseña). Verifica el
// código en el servidor y deja la sesión en cookies. Patrón de la guía de Supabase para SSR:
// funciona aunque el enlace se abra en otro navegador o dispositivo.
export async function GET(peticion: NextRequest) {
  const { searchParams, origin } = peticion.nextUrl;
  const codigo = searchParams.get("token_hash");
  const tipo = searchParams.get("type");

  if (codigo && (tipo === "email" || tipo === "recovery")) {
    const { error } = await (
      await crearClienteServidor()
    ).auth.verifyOtp({
      type: tipo,
      token_hash: codigo,
    });
    if (!error) {
      redirect(
        tipo === "recovery" ? RUTAS.contrasena : rutaDeVuelta(searchParams.get("next"), origin),
      );
    }
  }
  redirect(`${RUTAS.entrar}?aviso=enlace`);
}

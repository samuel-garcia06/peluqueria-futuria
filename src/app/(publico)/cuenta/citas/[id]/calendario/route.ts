import type { NextRequest } from "next/server";
import { entorno } from "@/config/entorno";
import { crearClienteServidor } from "@/compartido/supabase/servidor";
import { obtenerMiCitaCon } from "@/funcionalidades/citas/datos";
import { eventoDeCita } from "@/funcionalidades/citas/evento";
import { crearIcs } from "@/funcionalidades/citas/logica/calendario";

// GET /cuenta/citas/<id>/calendario → archivo .ics de una cita propia. Pide sesión y la base
// de datos (RLS) solo deja leer las citas de quien llama.
export async function GET(
  _peticion: NextRequest,
  { params }: RouteContext<"/cuenta/citas/[id]/calendario">,
) {
  const { id } = await params;
  const resultado = await obtenerMiCitaCon(await crearClienteServidor(), { citaId: id });
  if (!resultado.ok) {
    const estado = resultado.codigo === "sin_sesion" ? 401 : 404;
    return new Response(resultado.mensaje, {
      status: estado,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }
  const dominio = new URL(entorno().NEXT_PUBLIC_SITE_URL).hostname;
  return new Response(crearIcs(eventoDeCita(resultado.datos), dominio), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="cita-peluqueria.ics"',
      "Cache-Control": "private, no-store",
    },
  });
}

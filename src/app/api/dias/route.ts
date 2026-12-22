import { NextResponse, type NextRequest } from "next/server";
import { crearClientePublico } from "@/compartido/supabase/publico";
import { consultarDiasConHuecosCon } from "@/funcionalidades/citas/datos";

// GET /api/dias?servicio=3&desde=2027-01-01&hasta=2027-01-31 → días con algún hueco libre.
// La usa el calendario de reserva para desactivar los días completos. Datos públicos.
export async function GET(peticion: NextRequest) {
  const parametros = peticion.nextUrl.searchParams;
  const resultado = await consultarDiasConHuecosCon(crearClientePublico(), {
    servicioId: parametros.get("servicio"),
    desde: parametros.get("desde"),
    hasta: parametros.get("hasta"),
  });
  return NextResponse.json(resultado, {
    status: resultado.ok ? 200 : 400,
    headers: { "Cache-Control": "no-store" },
  });
}

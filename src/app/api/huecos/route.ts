import { NextResponse, type NextRequest } from "next/server";
import { crearClientePublico } from "@/compartido/supabase/publico";
import { consultarHuecosCon } from "@/funcionalidades/citas/datos";

// GET /api/huecos?servicio=3&fecha=2027-01-12 → horas libres de ese día.
// Ruta propia porque el calendario de reserva la consulta cada vez que se elige un día, y
// para lecturas Next.js recomienda rutas antes que Server Actions. Datos públicos: sin sesión.
export async function GET(peticion: NextRequest) {
  const parametros = peticion.nextUrl.searchParams;
  const resultado = await consultarHuecosCon(crearClientePublico(), {
    servicioId: parametros.get("servicio"),
    fecha: parametros.get("fecha"),
  });
  return NextResponse.json(resultado, {
    status: resultado.ok ? 200 : 400,
    // Los huecos cambian con cada reserva: nunca desde una caché.
    headers: { "Cache-Control": "no-store" },
  });
}

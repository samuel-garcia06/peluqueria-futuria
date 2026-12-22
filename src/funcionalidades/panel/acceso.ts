import "server-only";
import { notFound, redirect } from "next/navigation";
import { exigirAdministradora } from "@/compartido/sesion";
import { RUTAS, conVuelta } from "@/compartido/rutas";
import { crearClienteServidor } from "@/compartido/supabase/servidor";

// Puerta del panel. Va en el layout (antes de pintar nada, ni la navegación) y otra vez en
// cada página: Next.js puede pedir una página sin volver a pasar por su layout. Sin sesión
// lleva a entrar; con sesión de clienta responde como si /admin no existiera. La base de
// datos vuelve a comprobarlo en cada consulta.
export async function exigirPanel() {
  const db = await crearClienteServidor();
  const permiso = await exigirAdministradora(db);
  if (!permiso.ok) {
    if (permiso.codigo === "sin_sesion") redirect(conVuelta(RUTAS.entrar, RUTAS.panel));
    notFound();
  }
  return db;
}

import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { CADA_POCO, ETIQUETAS } from "@/compartido/cache";
import { crearClientePublico } from "@/compartido/supabase/publico";
import { listarServiciosActivosCon, type ServicioPublico } from "./datos";

// Lecturas públicas cacheadas. Usan el cliente sin sesión: nada de un usuario puede entrar
// en esta caché, que comparten todos los visitantes.

export async function serviciosPublicos(): Promise<ServicioPublico[]> {
  "use cache";
  cacheTag(ETIQUETAS.servicios);
  cacheLife(CADA_POCO);
  const resultado = await listarServiciosActivosCon(crearClientePublico());
  // Lanzar en vez de devolver vacío: un error no se guarda en caché y la página muestra
  // su pantalla de error en lugar de "no hay servicios".
  if (!resultado.ok) throw new Error(`No se pudieron cargar los servicios (${resultado.codigo})`);
  return resultado.datos;
}

export async function servicioPublico(id: number): Promise<ServicioPublico | null> {
  const servicios = await serviciosPublicos();
  return servicios.find((servicio) => servicio.id === id) ?? null;
}

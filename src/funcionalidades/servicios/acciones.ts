"use server";

import { updateTag } from "next/cache";
import { ETIQUETAS } from "@/compartido/cache";
import type { Resultado } from "@/compartido/resultado";
import { crearClienteServidor } from "@/compartido/supabase/servidor";
import {
  actualizarServicioCon,
  cambiarActivoServicioCon,
  crearServicioCon,
  reordenarServiciosCon,
} from "./datos";
import type { EntradaActualizacionServicio, EntradaServicio } from "./logica/esquemas";

// Tras un cambio correcto, la web pública deja de servir la lista antigua de servicios.
function refrescarServicios<T>(resultado: Resultado<T>) {
  if (resultado.ok) updateTag(ETIQUETAS.servicios);
  return resultado;
}

export async function crearServicio(entrada: EntradaServicio) {
  return refrescarServicios(await crearServicioCon(await crearClienteServidor(), entrada));
}

export async function actualizarServicio(entrada: EntradaActualizacionServicio) {
  return refrescarServicios(await actualizarServicioCon(await crearClienteServidor(), entrada));
}

export async function cambiarActivoServicio(entrada: { id: number; activo: boolean }) {
  return refrescarServicios(await cambiarActivoServicioCon(await crearClienteServidor(), entrada));
}

export async function reordenarServicios(entrada: { ids: number[] }) {
  return refrescarServicios(await reordenarServiciosCon(await crearClienteServidor(), entrada));
}
